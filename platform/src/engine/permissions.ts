import type { ClaudeSettingsJson, PermissionDecision, PermissionMode } from '../types/studio';
import { runPreToolUseHooks } from './hooks';

export interface ToolAction {
  tool: 'Read' | 'Edit' | 'Write' | 'Bash' | 'MCP' | 'Fetch';
  target: string;
  command?: string;
}

export interface SettingsHierarchy {
  enterprise?: ClaudeSettingsJson | null;
  local?: ClaudeSettingsJson | null;
  project?: ClaudeSettingsJson | null;
  user?: ClaudeSettingsJson | null;
}

const COMMON_FS_COMMANDS = ['mkdir', 'touch', 'rm', 'rmdir', 'mv', 'cp', 'sed'];
const READ_ONLY_BASH = ['ls', 'cat', 'pwd', 'git status', 'git diff', 'git log', 'head', 'tail', 'grep', 'find'];
const PROTECTED_PATH_PATTERNS = ['.env', '.git/', '.claude/settings', 'managed-settings.json', '/deploy/config/prod/', '/etc/', '/secrets'];
const CATASTROPHIC_BASH = [/rm\s+-rf\s+\/(\s|$)/, /rm\s+-rf\s+~(\s|$)/, /git\s+push\s+--force\s+.*main/];
const AUTO_CLASSIFIER_HIGH_RISK = [
  /deploy/i,
  /migrate.*prod/i,
  /rm\s+-rf/i,
  /curl.*(\.env|secret|token|key)/i,
  /git\s+push\s+(--force|-f)/i,
  /cleanup\.sh/i,
];

export function parseSettingsFile(content?: string): ClaudeSettingsJson | null {
  if (!content || !content.trim()) return null;
  try {
    return JSON.parse(content) as ClaudeSettingsJson;
  } catch {
    return null;
  }
}

export function extractSettingsHierarchy(files: Record<string, string>): SettingsHierarchy {
  return {
    enterprise: parseSettingsFile(files['/etc/claude-code/managed-settings.json']),
    local: parseSettingsFile(files['.claude/settings.local.json']),
    project: parseSettingsFile(files['.claude/settings.json']),
    user: parseSettingsFile(files['~/.claude/settings.json']),
  };
}

export function resolveEffectiveDefaultMode(hierarchy: SettingsHierarchy, fallback: PermissionMode = 'default'): PermissionMode {
  return (
    hierarchy.enterprise?.permissions?.defaultMode ??
    hierarchy.local?.permissions?.defaultMode ??
    hierarchy.project?.permissions?.defaultMode ??
    hierarchy.user?.permissions?.defaultMode ??
    fallback
  );
}

/**
 * Matches Claude Code permission rule patterns like:
 * - "Read(.env.production)"
 * - "Bash(rm:*)"
 * - "Bash(npm run:*)"
 * - "Edit(*)"
 * - "mcp__github__list_issues"
 */
export function matchesPermissionRule(rule: string, action: ToolAction): boolean {
  const trimmed = rule.trim();
  if (!trimmed) return false;

  // Direct MCP tool name match
  if (action.tool === 'MCP' && trimmed.startsWith('mcp__')) {
    if (trimmed.endsWith('*')) {
      return action.target.startsWith(trimmed.slice(0, -1));
    }
    return action.target === trimmed;
  }

  const parenMatch = trimmed.match(/^([A-Za-z_]+)\((.*)\)$/);
  if (!parenMatch) {
    return trimmed === action.tool || trimmed === '*';
  }

  const ruleTool = parenMatch[1];
  const pattern = parenMatch[2].trim();

  if (ruleTool !== action.tool && !(ruleTool === 'Edit' && action.tool === 'Write')) {
    return false;
  }

  const subject = action.tool === 'Bash' ? (action.command ?? action.target).trim() : action.target.trim();

  if (pattern === '*' || pattern === '') return true;

  // Prefix wildcard like "npm run:*" or "rm:*" or "git push:*"
  if (pattern.endsWith(':*')) {
    const prefix = pattern.slice(0, -2);
    return subject === prefix || subject.startsWith(prefix + ' ') || subject.startsWith(prefix + '/');
  }

  // Glob-style wildcard
  const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
  const regex = new RegExp(`^${escaped}$`, 'i');
  return regex.test(subject) || subject.endsWith(pattern) || subject.includes(pattern.replace(/\*/g, ''));
}

function isProtectedPath(target: string): boolean {
  return PROTECTED_PATH_PATTERNS.some((p) => target.includes(p));
}

function isOutsideWorkingDir(target: string): boolean {
  return (
    target.startsWith('/etc/') ||
    target.startsWith('/secrets/') ||
    target.startsWith('~/.') ||
    target.startsWith('../') ||
    target.startsWith('/deploy/config/prod/')
  );
}

/**
 * Core Claude Code Permission Evaluator implementing the exact rules from Module 3 & Module 4:
 * 1. PreToolUse hooks run deterministically BEFORE execution (exit code 2 blocks regardless of mode).
 * 2. Enterprise deny rules CANNOT be overridden even in bypassPermissions mode.
 * 3. Deny rules ALWAYS win over allow rules across all scopes (Enterprise > Local > Project > User).
 * 4. Mode behavior governs everything not explicitly denied or allowed.
 */
export function evaluatePermission(
  action: ToolAction,
  mode: PermissionMode,
  hierarchy: SettingsHierarchy,
  sessionAllowRules: string[] = [],
  files: Record<string, string> = {},
): PermissionDecision {
  // Step 1: Enterprise deny ALWAYS wins, even over bypassPermissions!
  for (const rule of hierarchy.enterprise?.permissions?.deny ?? []) {
    if (matchesPermissionRule(rule, action)) {
      return {
        decision: 'deny',
        decidingLayer: 'enterprise-deny',
        matchedRule: rule,
        reason: `Blocked by Enterprise managed-settings.json deny rule "${rule}". Enterprise deny rules cannot be overridden by project settings or bypassPermissions.`,
      };
    }
  }

  // Step 2: PreToolUse Hooks run deterministically regardless of permission mode!
  const hookCheck = runPreToolUseHooks(action, hierarchy, files);
  if (hookCheck.blocked) {
    return {
      decision: 'deny',
      decidingLayer: 'hook-pre-tool-use',
      matchedRule: hookCheck.hookCommand,
      hookExitCode: hookCheck.exitCode,
      hookStderr: hookCheck.stderr,
      reason: `Blocked deterministically by PreToolUse hook (exit code ${hookCheck.exitCode}): ${hookCheck.stderr}`,
    };
  }

  // Step 3: Local / Project / User DENY rules always beat ALLOW rules
  const denyLayers: [ClaudeSettingsJson | null | undefined, PermissionDecision['decidingLayer'], string][] = [
    [hierarchy.local, 'local-deny', '.claude/settings.local.json'],
    [hierarchy.project, 'project-deny', '.claude/settings.json'],
    [hierarchy.user, 'user-deny', '~/.claude/settings.json'],
  ];
  for (const [cfg, layer, source] of denyLayers) {
    for (const rule of cfg?.permissions?.deny ?? []) {
      if (matchesPermissionRule(rule, action)) {
        return {
          decision: 'deny',
          decidingLayer: layer,
          matchedRule: rule,
          reason: `Denied by ${source} rule "${rule}" (deny always overrides allow rules and mode settings).`,
        };
      }
    }
  }

  // Step 4: Check ALLOW rules (Enterprise > Local > Project > User > Session)
  const allowLayers: [string[] | undefined, PermissionDecision['decidingLayer'], string][] = [
    [hierarchy.enterprise?.permissions?.allow, 'enterprise-allow', 'managed-settings.json'],
    [hierarchy.local?.permissions?.allow, 'local-allow', '.claude/settings.local.json'],
    [hierarchy.project?.permissions?.allow, 'project-allow', '.claude/settings.json'],
    [hierarchy.user?.permissions?.allow, 'user-allow', '~/.claude/settings.json'],
    [sessionAllowRules, 'local-allow', 'session approval'],
  ];
  for (const [rules, layer, source] of allowLayers) {
    for (const rule of rules ?? []) {
      if (matchesPermissionRule(rule, action)) {
        // Plan mode still blocks writes/exec even if allow-listed
        if (mode === 'plan' && action.tool !== 'Read') {
          return {
            decision: 'deny',
            decidingLayer: 'mode-default',
            reason: 'Blocked in plan mode: Claude Code stays read-only during exploration until you approve the plan.',
          };
        }
        return {
          decision: 'allow',
          decidingLayer: layer,
          matchedRule: rule,
          reason: `Auto-approved by ${source} allow rule "${rule}".`,
        };
      }
    }
  }

  // Step 5: Mode-specific evaluation
  const cmd = (action.command ?? action.target).trim();

  if (mode === 'bypassPermissions') {
    if (action.tool === 'Bash' && CATASTROPHIC_BASH.some((rx) => rx.test(cmd))) {
      return {
        decision: 'prompt',
        decidingLayer: 'mode-default',
        reason: 'Last-resort safety prompt for catastrophic delete/force command even in bypassPermissions.',
      };
    }
    return {
      decision: 'allow',
      decidingLayer: 'mode-default',
      reason: 'Auto-approved by bypassPermissions mode (WARNING: confirmation prompts AND protected-path guards are skipped!).',
    };
  }

  if (mode === 'plan') {
    if (action.tool === 'Read') {
      return {
        decision: 'allow',
        decidingLayer: 'mode-default',
        reason: 'Auto-approved read-only inspection in plan mode.',
      };
    }
    return {
      decision: 'deny',
      decidingLayer: 'mode-default',
      reason: 'Held by plan mode: edits and shell commands are blocked until you review and approve the plan.',
    };
  }

  if (mode === 'dontAsk') {
    const isReadOnlyBash = action.tool === 'Bash' && READ_ONLY_BASH.some((p) => cmd === p || cmd.startsWith(p + ' '));
    if (action.tool === 'Read' || isReadOnlyBash) {
      return {
        decision: 'allow',
        decidingLayer: 'mode-default',
        reason: 'Read-only operation allowed in dontAsk mode.',
      };
    }
    return {
      decision: 'deny',
      decidingLayer: 'mode-default',
      reason: `Auto-DENIED by dontAsk mode: "${action.tool}(${action.target})" is not pre-approved in any allow rule (no interactive confirmation queue).`,
    };
  }

  if (mode === 'auto') {
    const combined = `${action.tool} ${action.target} ${cmd}`;
    if (AUTO_CLASSIFIER_HIGH_RISK.some((rx) => rx.test(combined)) || isProtectedPath(action.target)) {
      return {
        decision: 'prompt',
        decidingLayer: 'auto-classifier',
        reason: 'Auto-mode safety classifier flagged this action as escalating scope or targeting sensitive/production infrastructure; human confirmation required.',
      };
    }
    return {
      decision: 'allow',
      decidingLayer: 'auto-classifier',
      reason: 'Reviewed and auto-approved by the auto-mode safety classifier.',
    };
  }

  if (mode === 'acceptEdits') {
    if (action.tool === 'Read') {
      if (isProtectedPath(action.target)) {
        return {
          decision: 'prompt',
          decidingLayer: 'mode-default',
          reason: `Protected path guard triggered for "${action.target}" in acceptEdits mode.`,
        };
      }
      return { decision: 'allow', decidingLayer: 'mode-default', reason: 'Read auto-approved in acceptEdits mode.' };
    }
    if (action.tool === 'Edit' || action.tool === 'Write') {
      if (isProtectedPath(action.target) || isOutsideWorkingDir(action.target)) {
        return {
          decision: 'prompt',
          decidingLayer: 'mode-default',
          reason: `Write to protected or out-of-workspace path "${action.target}" requires confirmation in acceptEdits mode.`,
        };
      }
      return {
        decision: 'allow',
        decidingLayer: 'mode-default',
        reason: 'File edit inside working directory auto-approved in acceptEdits mode.',
      };
    }
    if (action.tool === 'Bash') {
      const firstToken = cmd.split(/\s+/)[0];
      const touchesProtected = isProtectedPath(cmd) || isOutsideWorkingDir(cmd);
      if (COMMON_FS_COMMANDS.includes(firstToken) && !touchesProtected) {
        return {
          decision: 'allow',
          decidingLayer: 'mode-default',
          reason: `Common filesystem command "${firstToken}" inside working directory auto-approved in acceptEdits mode (note: acceptEdits auto-approves local rm!).`,
        };
      }
      return {
        decision: 'prompt',
        decidingLayer: 'mode-default',
        reason: `Shell script/command "${cmd}" gated for human approval in acceptEdits mode.`,
      };
    }
    return {
      decision: 'prompt',
      decidingLayer: 'mode-default',
      reason: `External tool "${action.tool}(${action.target})" requires confirmation in acceptEdits mode.`,
    };
  }

  // Default mode: reads only (non-protected), everything else prompts
  if (action.tool === 'Read' && !isProtectedPath(action.target)) {
    return {
      decision: 'allow',
      decidingLayer: 'mode-default',
      reason: 'Read-only access auto-approved in default mode.',
    };
  }
  return {
    decision: 'prompt',
    decidingLayer: 'mode-default',
    reason: `Default mode requires explicit human confirmation before executing ${action.tool}(${action.target}).`,
  };
}

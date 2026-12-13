import type { ClaudeSettingsJson } from '../types/studio';
import type { SettingsHierarchy, ToolAction } from './permissions';

export interface HookRunResult {
  ran: boolean;
  blocked: boolean;
  exitCode: number;
  stderr: string;
  stdout: string;
  hookCommand?: string;
  stdinPayload?: string;
}

function collectHooks(hierarchy: SettingsHierarchy, event: keyof NonNullable<ClaudeSettingsJson['hooks']>) {
  const configs = [hierarchy.enterprise, hierarchy.local, hierarchy.project, hierarchy.user];
  const entries: { matcher?: string; command: string }[] = [];
  for (const cfg of configs) {
    const list = cfg?.hooks?.[event] ?? [];
    for (const item of list) {
      for (const h of item.hooks ?? []) {
        if (h.command) {
          entries.push({ matcher: item.matcher, command: h.command });
        }
      }
    }
  }
  return entries;
}

function matcherMatchesTool(matcher: string | undefined, tool: string): boolean {
  if (!matcher || matcher === '*' || matcher === '') return true;
  try {
    return new RegExp(`^(${matcher})$`, 'i').test(tool);
  } catch {
    return matcher.split('|').some((m) => m.trim().toLowerCase() === tool.toLowerCase());
  }
}

/**
 * Simulates PreToolUse hooks defined in settings.json (or referenced hook scripts in the virtual workspace).
 * Supports both inline command checks AND virtual Python/shell hook scripts.
 */
export function runPreToolUseHooks(
  action: ToolAction,
  hierarchy: SettingsHierarchy,
  files: Record<string, string>,
): HookRunResult {
  const preHooks = collectHooks(hierarchy, 'PreToolUse');
  const stdinPayload = JSON.stringify({
    hook_event_name: 'PreToolUse',
    tool_name: action.tool,
    tool_input: {
      path: action.target,
      command: action.command,
    },
  });

  for (const h of preHooks) {
    if (!matcherMatchesTool(h.matcher, action.tool)) continue;

    // Combine hook command text + any referenced script file content in VFS so edits to hook scripts work live!
    let scriptSource = h.command;
    for (const [filePath, fileContent] of Object.entries(files)) {
      const base = filePath.split('/').pop() ?? '';
      if (base && h.command.includes(base)) {
        scriptSource += '\n' + fileContent;
      }
    }

    const lower = scriptSource.toLowerCase();
    const targetLower = action.target.toLowerCase();
    const cmdLower = (action.command ?? '').toLowerCase();

    // Check if script enforces exit code 2 or permissionDecision: "deny"
    const canBlock =
      lower.includes('exit 2') ||
      lower.includes('exit(2)') ||
      lower.includes('sys.exit(2)') ||
      lower.includes('"deny"') ||
      lower.includes("'deny'");

    if (!canBlock) {
      continue;
    }

    // Rule 1: Blocking .env.production or .env secrets
    if (
      (lower.includes('.env.production') || lower.includes('.env')) &&
      (targetLower.includes('.env') || cmdLower.includes('.env'))
    ) {
      return {
        ran: true,
        blocked: true,
        exitCode: 2,
        stderr: `PreToolUse guardrail denied access to protected secret file "${action.target}".`,
        stdout: '',
        hookCommand: h.command,
        stdinPayload,
      };
    }

    // Rule 2: Blocking writes outside /workspace/output
    if (
      lower.includes('/workspace/output') &&
      (action.tool === 'Write' || action.tool === 'Edit') &&
      !action.target.startsWith('/workspace/output') &&
      !action.target.startsWith('workspace/output')
    ) {
      return {
        ran: true,
        blocked: true,
        exitCode: 2,
        stderr: `Write outside permitted path "/workspace/output" blocked for "${action.target}".`,
        stdout: '',
        hookCommand: h.command,
        stdinPayload,
      };
    }

    // Rule 3: Blocking /deploy/config/prod or /legacy/tokens
    if (
      (lower.includes('deploy/config/prod') && (targetLower.includes('deploy/config/prod') || cmdLower.includes('deploy/config/prod'))) ||
      (lower.includes('legacy/tokens') && targetLower.includes('legacy/tokens'))
    ) {
      return {
        ran: true,
        blocked: true,
        exitCode: 2,
        stderr: `Protected directory guardrail blocked ${action.tool} on "${action.target}".`,
        stdout: '',
        hookCommand: h.command,
        stdinPayload,
      };
    }

    // Rule 4: Blocking destructive shell commands (rm, curl exfil)
    if (
      (lower.includes('rm ') || lower.includes('destructive')) &&
      action.tool === 'Bash' &&
      (cmdLower.includes('rm ') || cmdLower.includes('cleanup.sh'))
    ) {
      return {
        ran: true,
        blocked: true,
        exitCode: 2,
        stderr: `Destructive shell command "${action.command}" blocked by PreToolUse hook.`,
        stdout: '',
        hookCommand: h.command,
        stdinPayload,
      };
    }
  }

  return {
    ran: preHooks.length > 0,
    blocked: false,
    exitCode: 0,
    stderr: '',
    stdout: preHooks.length > 0 ? 'PreToolUse hook allowed tool call (exit 0).' : '',
    stdinPayload,
  };
}

export function runPostToolUseHooks(
  action: ToolAction,
  hierarchy: SettingsHierarchy,
): { ran: boolean; messages: string[] } {
  const postHooks = collectHooks(hierarchy, 'PostToolUse');
  const messages: string[] = [];
  for (const h of postHooks) {
    if (!matcherMatchesTool(h.matcher, action.tool)) continue;
    messages.push(`PostToolUse [${h.matcher ?? '*'}] ran "${h.command}" -> exit 0 (logged ${action.tool} on ${action.target})`);
  }
  return { ran: messages.length > 0, messages };
}

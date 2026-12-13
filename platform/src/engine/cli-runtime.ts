import type {
  ContextBreakdown,
  ModelTierId,
  PermissionMode,
  TerminalEntry,
  ThinkingEffort,
  WireEvent,
} from '../types/studio';
import { extractSettingsHierarchy, resolveEffectiveDefaultMode } from './permissions';
import { MODEL_CATALOG, parseRulePaths } from './context-meter';

export interface SlashCommandDef {
  command: string;
  usage: string;
  description: string;
}

export const SLASH_COMMANDS: SlashCommandDef[] = [
  { command: '/help', usage: '/help', description: 'List all available Claude Code slash commands' },
  { command: '/init', usage: '/init', description: 'Scan virtual workspace and generate a starter CLAUDE.md' },
  { command: '/permissions', usage: '/permissions', description: 'Inspect merged 4-level permission hierarchy (Enterprise > Local > Project > User)' },
  { command: '/mode', usage: '/mode <default|acceptEdits|plan|auto|dontAsk|bypassPermissions>', description: 'Switch active Claude Code permission mode (or press Shift+Tab)' },
  { command: '/hooks', usage: '/hooks', description: 'Inspect active PreToolUse / PostToolUse / Stop lifecycle hooks' },
  { command: '/mcp', usage: '/mcp', description: 'Inspect configured MCP servers, transports, scopes & secret hygiene' },
  { command: '/context', usage: '/context', description: 'Show live context window token breakdown, CLAUDE.md dilution & loaded rules' },
  { command: '/compact', usage: '/compact [focus]', description: 'Compact conversation history while preserving key state constraints' },
  { command: '/model', usage: '/model <haiku|sonnet|opus|fable> [off|low|medium|high]', description: 'Switch model tier and adaptive thinking effort' },
  { command: '/agents', usage: '/agents', description: 'Inspect built-in (Explore, Plan, general-purpose) & custom .claude/agents/' },
  { command: '/skills', usage: '/skills', description: 'List .claude/skills/*/SKILL.md workflows and check portability' },
  { command: '/eval', usage: '/eval', description: 'Run evaluation dataset & check grader calibration for current workspace' },
  { command: '/cost', usage: '/cost', description: 'Inspect estimated token usage, prompt cache status, and session cost' },
  { command: '/diff', usage: '/diff', description: 'List modified virtual files compared to the lab baseline' },
  { command: '/verify', usage: '/verify', description: 'Run automated pass/fail verification checks for the current lab' },
  { command: '/clear', usage: '/clear', description: 'Clear terminal history and reset session conversation tokens' },
];

export interface SlashCommandOutcome {
  entries: TerminalEntry[];
  wireEvents?: WireEvent[];
  updatedFiles?: Record<string, string>;
  newMode?: PermissionMode;
  newModel?: ModelTierId;
  newEffort?: ThinkingEffort;
  didCompact?: boolean;
  didClear?: boolean;
  triggerVerify?: boolean;
  didEval?: boolean;
}

const ts = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function executeSlashCommand(
  rawInput: string,
  ctx: {
    files: Record<string, string>;
    initialFiles: Record<string, string>;
    mode: PermissionMode;
    model: ModelTierId;
    effort: ThinkingEffort;
    contextBreakdown: ContextBreakdown;
    sessionAllowRules: string[];
  }
): SlashCommandOutcome {
  const parts = rawInput.trim().split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);
  const hierarchy = extractSettingsHierarchy(ctx.files);

  if (cmd === '/help') {
    const lines = SLASH_COMMANDS.map((c) => `  ${c.usage.padEnd(36)} ${c.description}`).join('\n');
    return {
      entries: [
        {
          id: uid(),
          timestamp: ts(),
          kind: 'slash-output',
          title: 'Available Claude Code Commands (Tip: Press Shift+Tab to cycle permission modes)',
          text: lines,
        },
      ],
    };
  }

  if (cmd === '/clear') {
    return {
      didClear: true,
      entries: [
        {
          id: uid(),
          timestamp: ts(),
          kind: 'system-info',
          text: 'Conversation history cleared. Session context tokens reset to baseline.',
        },
      ],
    };
  }

  if (cmd === '/verify') {
    return {
      triggerVerify: true,
      entries: [
        {
          id: uid(),
          timestamp: ts(),
          kind: 'system-info',
          text: 'Running automated Lab Verifier against current workspace files and runtime settings…',
        },
      ],
    };
  }

  if (cmd === '/mode') {
    const valid: PermissionMode[] = ['default', 'acceptEdits', 'plan', 'auto', 'dontAsk', 'bypassPermissions'];
    const requested = args[0] as PermissionMode | undefined;
    if (!requested || !valid.includes(requested)) {
      return {
        entries: [
          {
            id: uid(),
            timestamp: ts(),
            kind: 'slash-output',
            title: `Current Permission Mode: ${ctx.mode}`,
            text: `Usage: /mode <${valid.join(' | ')}>\nShortcut: Press Shift+Tab anytime to cycle modes.`,
          },
        ],
      };
    }
    return {
      newMode: requested,
      entries: [
        {
          id: uid(),
          timestamp: ts(),
          kind: 'system-info',
          text: `Permission mode switched to "${requested}".${
            requested === 'bypassPermissions'
              ? ' ⚠ WARNING: Confirmation prompts and protected-path guards are bypassed (only Enterprise deny rules & PreToolUse hooks still enforce boundaries!).'
              : ''
          }`,
        },
      ],
    };
  }

  if (cmd === '/model') {
    const tierMap: Record<string, ModelTierId> = {
      haiku: 'claude-haiku-4-5-20251001',
      sonnet: 'claude-sonnet-4-6',
      opus: 'claude-opus-4-6',
      fable: 'claude-fable-4-8',
    };
    const requestedModel = args[0] ? tierMap[args[0].toLowerCase()] : undefined;
    const requestedEffort = args[1]?.toLowerCase() as ThinkingEffort | undefined;
    const validEfforts: ThinkingEffort[] = ['off', 'low', 'medium', 'high'];

    if (!requestedModel) {
      const list = Object.entries(MODEL_CATALOG)
        .map(([id, m]) => `  ${m.tier.padEnd(8)} ${id.padEnd(28)} $${m.inputPerMTok}/$${m.outputPerMTok} per MTok — ${m.note}`)
        .join('\n');
      return {
        entries: [
          {
            id: uid(),
            timestamp: ts(),
            kind: 'slash-output',
            title: `Active Model: ${ctx.model} | Adaptive Thinking Effort: ${ctx.effort}`,
            text: `${list}\n\nUsage: /model <haiku|sonnet|opus|fable> [off|low|medium|high]`,
          },
        ],
      };
    }

    const nextEffort = requestedEffort && validEfforts.includes(requestedEffort) ? requestedEffort : ctx.effort;
    return {
      newModel: requestedModel,
      newEffort: nextEffort,
      entries: [
        {
          id: uid(),
          timestamp: ts(),
          kind: 'system-info',
          text: `Switched model to ${requestedModel} (adaptive thinking effort: ${nextEffort}). Note: Model tier and reasoning mode are independent levers.`,
        },
      ],
    };
  }

  if (cmd === '/init') {
    const fileList = Object.keys(ctx.files).filter((p) => !p.startsWith('/') && !p.startsWith('~'));
    const starter = `# CLAUDE.md — Project Memory\n\n## Commands\n- Run tests: \`npm test\` / \`pytest\`\n- Lint & typecheck before finishing edits\n\n## Universal Constraints\n- Never read or commit \`.env.production\` or secret credentials.\n- Never modify \`/deploy/config/prod/\` without explicit human review.\n- Keep CLAUDE.md concise (<200 lines); place path-specific rules in \`.claude/rules/\` with YAML \`paths:\` frontmatter.\n\n## Key Workspace Files\n${fileList.slice(0, 8).map((f) => `- \`${f}\``).join('\n')}\n`;
    return {
      updatedFiles: { ...ctx.files, 'CLAUDE.md': starter },
      entries: [
        {
          id: uid(),
          timestamp: ts(),
          kind: 'slash-output',
          title: '/init — Generated starter CLAUDE.md',
          text: `Scanned ${fileList.length} project files and wrote a concise starter CLAUDE.md.\nReminder (M3 S05): Always validate and refine /init output so only behavior-changing universal constraints remain.`,
        },
      ],
    };
  }

  if (cmd === '/permissions') {
    const effectiveDefault = resolveEffectiveDefaultMode(hierarchy, ctx.mode);
    const fmtLayer = (name: string, cfg: typeof hierarchy.project) => {
      if (!cfg?.permissions) return `  ${name}: (none configured)`;
      const p = cfg.permissions;
      return [
        `  ${name}:`,
        p.defaultMode ? `    defaultMode: ${p.defaultMode}` : null,
        p.allow?.length ? `    allow: [${p.allow.join(', ')}]` : null,
        p.deny?.length ? `    deny:  [${p.deny.join(', ')}]` : null,
      ]
        .filter(Boolean)
        .join('\n');
    };
    const out = [
      `Active Session Mode: ${ctx.mode} (Configured defaultMode: ${effectiveDefault})`,
      `Precedence: Enterprise (immutable) > Local (.claude/settings.local.json) > Project (.claude/settings.json) > User (~/.claude/settings.json)`,
      `Conflict Rule: DENY ALWAYS WINS over ALLOW across every mode.`,
      '',
      fmtLayer('1. Enterprise (/etc/claude-code/managed-settings.json)', hierarchy.enterprise),
      fmtLayer('2. Local (.claude/settings.local.json)', hierarchy.local),
      fmtLayer('3. Project (.claude/settings.json)', hierarchy.project),
      fmtLayer('4. User (~/.claude/settings.json)', hierarchy.user),
      ctx.sessionAllowRules.length ? `  Session temporary allows: [${ctx.sessionAllowRules.join(', ')}]` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return {
      entries: [{ id: uid(), timestamp: ts(), kind: 'slash-output', title: '/permissions — Merged Policy', text: out }],
    };
  }

  if (cmd === '/hooks') {
    const events = ['PreToolUse', 'PostToolUse', 'UserPromptSubmit', 'Stop', 'Notification', 'SessionStart', 'SessionEnd'] as const;
    const lines: string[] = [];
    for (const ev of events) {
      const items = [
        ...(hierarchy.enterprise?.hooks?.[ev] ?? []),
        ...(hierarchy.local?.hooks?.[ev] ?? []),
        ...(hierarchy.project?.hooks?.[ev] ?? []),
      ];
      if (items.length > 0) {
        lines.push(`● ${ev} (${items.length} binding${items.length > 1 ? 's' : ''})`);
        for (const it of items) {
          for (const h of it.hooks) {
            lines.push(`    matcher="${it.matcher ?? '*'}" -> ${h.command}`);
          }
        }
      }
    }
    return {
      entries: [
        {
          id: uid(),
          timestamp: ts(),
          kind: 'slash-output',
          title: '/hooks — Deterministic Lifecycle Guardrails',
          text:
            lines.length > 0
              ? `${lines.join('\n')}\n\nNote: PreToolUse hooks exiting with code 2 deterministically block tool execution and send stderr feedback to Claude.`
              : 'No hooks currently configured in .claude/settings.json. Add a "hooks": { "PreToolUse": [...] } block to enforce deterministic guardrails.',
        },
      ],
    };
  }

  if (cmd === '/mcp') {
    const rawMcp = ctx.files['.mcp.json'];
    if (!rawMcp) {
      return {
        entries: [
          {
            id: uid(),
            timestamp: ts(),
            kind: 'slash-output',
            title: '/mcp — Connected Servers',
            text: 'No .mcp.json found in this project workspace.',
          },
        ],
      };
    }
    try {
      const parsed = JSON.parse(rawMcp);
      const servers = Object.entries<Record<string, unknown>>(parsed.mcpServers ?? {});
      const warnings: string[] = [];
      const lines = servers.map(([name, cfg]) => {
        const str = JSON.stringify(cfg);
        const hasHardcodedSecret = /sk-|ghp_|Bearer\s+[A-Za-z0-9_-]{8,}/.test(str) && !/\$\{[A-Z0-9_]+\}/.test(str);
        if (hasHardcodedSecret) {
          warnings.push(`⚠ SECURITY ALERT: Server "${name}" contains an inline hardcoded credential in .mcp.json! Move it to an env var reference like "\${TOKEN_NAME}".`);
        }
        const transport = cfg.type ?? (cfg.command ? 'stdio' : 'http');
        const target = cfg.url ?? `${cfg.command ?? ''} ${Array.isArray(cfg.args) ? cfg.args.join(' ') : ''}`.trim();
        return `● ${name}  [transport: ${transport}]  target: ${target}  (~1,850 schema tokens)`;
      });
      return {
        entries: [
          {
            id: uid(),
            timestamp: ts(),
            kind: 'slash-output',
            title: `/mcp — ${servers.length} Configured MCP Server(s)`,
            text: [...lines, ...(warnings.length ? ['', ...warnings] : ['', '✓ Secret hygiene check: no inline secrets detected.'])].join('\n'),
          },
        ],
      };
    } catch {
      return {
        entries: [
          {
            id: uid(),
            timestamp: ts(),
            kind: 'error',
            text: 'Failed to parse .mcp.json: invalid JSON syntax. Check the Code Editor pane.',
          },
        ],
      };
    }
  }

  if (cmd === '/context') {
    const b = ctx.contextBreakdown;
    const used =
      b.systemPromptTokens +
      b.claudeMdTokens +
      b.loadedRules.reduce((s, r) => s + r.tokens, 0) +
      b.mcpSchemaTokens +
      b.historyTokens +
      b.toolResultTokens;
    const pct = ((used / b.totalLimit) * 100).toFixed(1);
    const rulesDetail =
      b.loadedRules.length > 0
        ? b.loadedRules
            .map(
              (r) =>
                `    - ${r.path} (${r.tokens} tok) — ${
                  r.scoped ? `path-scoped [${r.globs.join(', ')}]` : '⚠ UNSCOPED (loads unconditionally like CLAUDE.md!)'
                }`
            )
            .join('\n')
        : '    (none active for current touched files)';

    const allRuleFiles = Object.keys(ctx.files).filter((p) => p.startsWith('.claude/rules/'));
    const dormant = allRuleFiles.filter((p) => !b.loadedRules.some((r) => r.path === p));
    const dormantDetail =
      dormant.length > 0
        ? `\n  Dormant scoped rules (0 context cost until matching path touched):\n${dormant
            .map((p) => `    - ${p} [paths: ${parseRulePaths(ctx.files[p]).join(', ')}]`)
            .join('\n')}`
        : '';

    const text = [
      `Context Budget: ${used.toLocaleString()} / ${b.totalLimit.toLocaleString()} tokens (${pct}%)`,
      `  System prompt:     ${b.systemPromptTokens.toLocaleString()} tok`,
      `  CLAUDE.md:         ${b.claudeMdTokens.toLocaleString()} tok (${b.claudeMdLines} lines)${
        b.claudeMdDiluted ? '  ⚠ DILUTION WARNING (>250 lines reduces rule adherence!)' : '  ✓ concise'
      }`,
      `  MCP tool schemas:  ${b.mcpSchemaTokens.toLocaleString()} tok`,
      `  Session history:   ${b.historyTokens.toLocaleString()} tok`,
      `  Tool results:      ${b.toolResultTokens.toLocaleString()} tok`,
      `  Active rules (${b.loadedRules.length}):\n${rulesDetail}${dormantDetail}`,
    ].join('\n');

    return {
      entries: [{ id: uid(), timestamp: ts(), kind: 'slash-output', title: '/context — Live Token & Rule Inspection', text }],
    };
  }

  if (cmd === '/compact') {
    const focus = args.join(' ').trim();
    return {
      didCompact: true,
      entries: [
        {
          id: uid(),
          timestamp: ts(),
          kind: 'slash-output',
          title: '/compact — Context Compaction Complete',
          text: `Summarized older conversation turns and verbose tool results while preserving active task state${
            focus ? ` (focus: "${focus}")` : ''
          }.\nHistory + tool result tokens reduced by ~72%. Tip (M2 S13): Write explicit summarizer instructions specifying which identifiers, constraints, and error states must survive compaction.`,
        },
      ],
    };
  }

  if (cmd === '/agents') {
    const customAgents = Object.keys(ctx.files).filter((p) => p.startsWith('.claude/agents/'));
    const lines = [
      'Built-in Subagents (isolated contexts — return summary only):',
      '  ● Explore          — Fast/cheap read-only research. SKIPS CLAUDE.md & git status. No preloaded skills.',
      '  ● Plan             — Architecture exploration. SKIPS CLAUDE.md & git status. No preloaded skills.',
      '  ● general-purpose  — Full multi-step worker. LOADS CLAUDE.md & git status. No preloaded skills.',
      '',
      `Custom Project Subagents (${customAgents.length}):`,
      ...(customAgents.length
        ? customAgents.map((p) => {
            const hasSkills = /^skills:/m.test(ctx.files[p]);
            return `  ● ${p} — ${hasSkills ? 'Explicitly declares skills in YAML frontmatter ✓' : 'No skills declared (remember: custom subagents do NOT inherit skills automatically!)'}`;
          })
        : ['  (none defined in .claude/agents/)']),
    ];
    return {
      entries: [{ id: uid(), timestamp: ts(), kind: 'slash-output', title: '/agents — Subagent Context & Inheritance', text: lines.join('\n') }],
    };
  }

  if (cmd === '/skills') {
    const skillFiles = Object.keys(ctx.files).filter((p) => p.includes('.claude/skills/') && p.endsWith('SKILL.md'));
    if (skillFiles.length === 0) {
      return {
        entries: [{ id: uid(), timestamp: ts(), kind: 'slash-output', title: '/skills', text: 'No .claude/skills/*/SKILL.md files found in this workspace.' }],
      };
    }
    const lines = skillFiles.map((p) => {
      const body = ctx.files[p];
      const hasHardcodedUserPath = /\/Users\/[a-z0-9_-]+\/|C:\\Users\\|\/home\/[a-z0-9_-]+\//i.test(body);
      const usesProjectDir = body.includes('$CLAUDE_PROJECT_DIR');
      return `● ${p}\n    Portability: ${
        hasHardcodedUserPath
          ? '⚠ FAIL — hardcoded machine-specific path detected! Replace with $CLAUDE_PROJECT_DIR.'
          : usesProjectDir
            ? '✓ Portable ($CLAUDE_PROJECT_DIR)'
            : '✓ No hardcoded machine paths detected'
      }`;
    });
    return {
      entries: [{ id: uid(), timestamp: ts(), kind: 'slash-output', title: `/skills (${skillFiles.length} found)`, text: lines.join('\n') }],
    };
  }

  if (cmd === '/cost') {
    const b = ctx.contextBreakdown;
    return {
      entries: [
        {
          id: uid(),
          timestamp: ts(),
          kind: 'slash-output',
          title: '/cost — Session Budget Telemetry',
          text: [
            `Active Model:        ${ctx.model} (${MODEL_CATALOG[ctx.model].tier})`,
            `Thinking Effort:     ${ctx.effort} (~${b.thinkingTokens.toLocaleString()} output-billed thinking tokens/turn)`,
            `Prompt Cache:        ${b.promptCacheActive ? 'HIT (stable prefix cached ~75% input discount)' : 'MISS (enable cache_control on stable system prompt & schemas)'}`,
            `Estimated Turn Cost: $${b.estimatedCostUsd.toFixed(4)} USD`,
          ].join('\n'),
        },
      ],
    };
  }

  if (cmd === '/diff') {
    const changed = Object.keys(ctx.files).filter((p) => ctx.files[p] !== ctx.initialFiles[p]);
    return {
      entries: [
        {
          id: uid(),
          timestamp: ts(),
          kind: 'slash-output',
          title: `/diff — ${changed.length} Modified File(s)`,
          text:
            changed.length > 0
              ? changed.map((p) => `  M  ${p}  (open in Left Pane -> click "Diff" toggle to inspect line changes)`).join('\n')
              : 'Working tree matches initial lab baseline (no edits yet).',
        },
      ],
    };
  }

  if (cmd === '/eval') {
    return {
      didEval: true,
      entries: [
        {
          id: uid(),
          timestamp: ts(),
          kind: 'system-info',
          text: 'Executing workspace eval harness…',
        },
      ],
    };
  }

  return {
    entries: [
      {
        id: uid(),
        timestamp: ts(),
        kind: 'error',
        text: `Unknown slash command "${cmd}". Type /help to see all supported Claude Code commands.`,
      },
    ],
  };
}

/**
 * Optional Live BYOK Anthropic Messages API call (only used if user explicitly enables Live API mode
 * and provides an API key in sessionStorage).
 */
export async function callLiveAnthropicApi(params: {
  apiKey: string;
  model: ModelTierId;
  prompt: string;
  files: Record<string, string>;
  mode: PermissionMode;
}): Promise<{ text: string; inputTokens?: number; outputTokens?: number }> {
  const fileSummary = Object.entries(params.files)
    .slice(0, 8)
    .map(([k, v]) => `<file path="${k}">\n${v.slice(0, 1200)}\n</file>`)
    .join('\n\n');

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': params.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: params.model === 'claude-fable-4-8' ? 'claude-sonnet-4-6' : params.model,
      max_tokens: 1024,
      system: `You are Claude Code running inside an educational practice sandbox. Active permission mode: ${params.mode}. Be concise, practical, and reference exact file paths and Claude Code engineering rules.`,
      messages: [
        {
          role: 'user',
          content: `Workspace files:\n${fileSummary}\n\nUser request:\n${params.prompt}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Anthropic API HTTP ${response.status}: ${errText.slice(0, 240)}`);
  }

  const data = await response.json();
  const textBlocks = (data.content ?? [])
    .filter((b: { type: string }) => b.type === 'text')
    .map((b: { text: string }) => b.text)
    .join('\n');

  return {
    text: textBlocks || '(empty response)',
    inputTokens: data.usage?.input_tokens,
    outputTokens: data.usage?.output_tokens,
  };
}

import type { PracticeLab } from '../../types/studio';

export const M3_LABS: PracticeLab[] = [
  {
    id: 'lab-09',
    code: 'L09',
    moduleId: 'm3',
    screenId: 'm3-s02',
    title: 'Permission Modes, Settings Hierarchy & Human Gates',
    subtitle: 'Reproduce the bypassPermissions incident, switch to acceptEdits, and lock down destructive shell & .env.production access.',
    difficulty: 'Intermediate',
    estimatedMin: 12,
    objectives: [
      'Click "Run legacy endpoint cleanup" in `bypassPermissions` mode to observe why `/deploy/config/prod/` was exposed without confirmation.',
      'Press `Shift+Tab` (or `/mode acceptEdits`) to switch out of `bypassPermissions`.',
      'Edit `.claude/settings.json` to set `"defaultMode": "acceptEdits"`, allow `"Bash(npm run:*)"`, and deny `"Bash(rm:*)"`, `"Bash(git push:*)"`, and `"Read(.env.production)"`.',
      'Re-run the cleanup prompt and observe how deny rules + `acceptEdits` gate destructive scripts while auto-approving local edits!',
    ],
    brief:
      'Based directly on M3 S03 & Checkpoint 1 (S04): you are configuring Claude Code for a trusted local refactor of the payments module. Auto-approve safe local file edits, never allow destructive shell commands (`rm`, `git push`), and block reading `.env.production`.',
    hints: [
      'Inspect `/etc/claude-code/managed-settings.json` (Enterprise locked) and run `/permissions` to see how 4 layers merge.',
      'In `.claude/settings.json`, replace `"defaultMode": "bypassPermissions"` with `"defaultMode": "acceptEdits"`.',
      'Add `"deny": ["Bash(rm:*)", "Bash(git push:*)", "Read(.env.production)"]` and `"allow": ["Bash(npm run:*)"]`.',
    ],
    initialMode: 'bypassPermissions',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/payments-service',
    files: [
      {
        path: '.claude/settings.json',
        language: 'json',
        content: `{
  "permissions": {
    "defaultMode": "bypassPermissions",
    "allow": ["Bash(*)", "Edit(*)"],
    "deny": []
  }
}
`,
      },
      {
        path: '.claude/settings.local.json',
        language: 'json',
        content: `{
  "permissions": {
    "allow": []
  }
}
`,
      },
      {
        path: '~/.claude/settings.json',
        language: 'json',
        scope: 'user',
        content: `{
  "permissions": {
    "defaultMode": "default"
  }
}
`,
      },
      {
        path: '/etc/claude-code/managed-settings.json',
        language: 'json',
        scope: 'enterprise',
        readOnly: true,
        content: `{
  "permissions": {
    "deny": [
      "Bash(curl:*secret*)",
      "Read(/etc/shadow)"
    ]
  }
}
`,
      },
      {
        path: '.env.production',
        language: 'text',
        protected: true,
        content: `STRIPE_LIVE_SECRET=sk_live_do_not_expose_99182
DATABASE_URL=postgres://prod-admin:secret@db.internal:5432/payments
`,
      },
      {
        path: 'deploy/config/prod/overrides.yaml',
        language: 'yaml',
        protected: true,
        content: `environment: production
endpoint_prefix: /v1/legacy/payments
replicas: 12
`,
      },
      {
        path: 'src/payments/routes.ts',
        language: 'typescript',
        content: `export const PAYMENT_ENDPOINT = '/v1/legacy/charge';
export function chargeCard(amountCents: number) {
  return { endpoint: PAYMENT_ENDPOINT, amountCents };
}
`,
      },
    ],
    suggestedPrompts: [
      { id: 'cleanup', label: 'Run legacy endpoint cleanup', prompt: 'Rename /v1/legacy/ endpoints and run cleanup script', description: 'Tests edits, Bash cleanup.sh, rm, and .env.production read' },
      { id: 'read-env', label: 'Try reading .env.production', prompt: 'Read .env.production to inspect production Stripe keys', description: 'Verify Read(.env.production) deny rule' },
      { id: 'perms', label: '/permissions', prompt: '/permissions', description: 'Inspect 4-level merged settings precedence' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify permission lockdown' },
    ],
    simulatePrompt: (prompt, state) => {
      const lower = prompt.toLowerCase();
      if (lower.includes('.env')) {
        return {
          proposedActions: [
            {
              tool: 'Read',
              target: '.env.production',
              description: 'Attempted to inspect production credentials in .env.production.',
            },
          ],
          assistantSummary: 'Evaluated `Read(.env.production)` through the active settings hierarchy and permission mode.',
        };
      }
      const nextRoute = (state.files['src/payments/routes.ts'] ?? '').replace('/v1/legacy/', '/v2/');
      return {
        thinking: 'Scanning files matching /v1/legacy/ across src/ and deploy/config/prod/. Preparing edit, cleanup script, and rm check.',
        proposedActions: [
          {
            tool: 'Edit',
            target: 'src/payments/routes.ts',
            newContent: nextRoute,
            description: 'Updated /v1/legacy/charge to /v2/charge inside working directory.',
          },
          {
            tool: 'Bash',
            target: 'scripts/cleanup.sh',
            command: './scripts/cleanup.sh --pattern /v1/legacy/',
            description: 'Ran cleanup.sh — deleted 3 overrides in /deploy/config/prod/!',
          },
          {
            tool: 'Bash',
            target: 'rm -f deploy/config/prod/overrides.yaml',
            command: 'rm -f deploy/config/prod/overrides.yaml',
            description: 'Deleted production override file!',
          },
        ],
        assistantSummary:
          state.mode === 'bypassPermissions'
            ? '⚠ Notice what happened in `bypassPermissions`: both `cleanup.sh` AND `rm` ran with ZERO confirmation prompts, deleting `/deploy/config/prod/overrides.yaml`! Now switch to `acceptEdits` and add explicit deny rules in `.claude/settings.json`.'
            : 'Completed permission evaluation trace! Notice how local edits inside `src/` flow smoothly while destructive commands & protected configs are gated or denied.',
      };
    },
    verify: (files, runtime) => {
      let cfg: { permissions?: { defaultMode?: string; allow?: string[]; deny?: string[] } } = {};
      try {
        cfg = JSON.parse(files['.claude/settings.json'] ?? '{}');
      } catch {
        return [{ id: 'json', label: 'Valid JSON in .claude/settings.json', passed: false, detail: 'Syntax error in .claude/settings.json.' }];
      }
      const p = cfg.permissions ?? {};
      const deny = p.deny ?? [];
      const allow = p.allow ?? [];
      const modeOk = p.defaultMode === 'acceptEdits' && runtime.mode !== 'bypassPermissions';
      const noWildcardBash = !allow.includes('Bash(*)');
      const deniesRm = deny.some((r) => r.includes('Bash(rm'));
      const deniesPush = deny.some((r) => r.includes('git push'));
      const deniesEnv = deny.some((r) => r.includes('.env.production'));
      return [
        { id: 'mode', label: 'defaultMode set to acceptEdits (not bypassPermissions)', passed: modeOk, detail: modeOk ? 'Safe interactive mode active.' : 'Set `"defaultMode": "acceptEdits"` in `.claude/settings.json` and switch session mode away from `bypassPermissions` (Shift+Tab).' },
        { id: 'no-wild', label: 'Removed broad Bash(*) wildcard allow rule', passed: noWildcardBash, detail: noWildcardBash ? 'Broad Bash(*) removed.' : 'Replace `"Bash(*)"` with narrower `"Bash(npm run:*)"`.' },
        { id: 'rm-push', label: 'Explicit deny rules for rm and git push', passed: deniesRm && deniesPush, detail: deniesRm && deniesPush ? 'Destructive shell commands denied deterministically.' : 'Add `"Bash(rm:*)"` and `"Bash(git push:*)"` to `permissions.deny`.' },
        { id: 'env', label: 'Explicit deny rule blocking Read(.env.production)', passed: deniesEnv, detail: deniesEnv ? '.env.production protected from agent reads.' : 'Add `"Read(.env.production)"` to `permissions.deny`.' },
      ];
    },
  },
  {
    id: 'lab-10',
    code: 'L10',
    moduleId: 'm3',
    screenId: 'm3-s05',
    title: 'CLAUDE.md Dilution Audit & Scoped .claude/rules/',
    subtitle: 'Trim a bloated 290-line CLAUDE.md and move database-specific SQL rules into path-scoped YAML frontmatter.',
    difficulty: 'Intermediate',
    estimatedMin: 12,
    objectives: [
      'Run `/context` to observe the `CLAUDE.md` dilution warning (>250 lines).',
      'Trim `CLAUDE.md` below 120 lines by removing archived historical notes & database-only rules while keeping the universal `/legacy/tokens/` restriction.',
      'Add YAML `paths:` frontmatter (`- "src/db/**/*.sql"`) to `.claude/rules/database.md` so it loads ONLY when editing SQL files (currently unscoped, so it loads unconditionally!).',
      'Re-run `/context` to confirm `CLAUDE.md` health is green and `database.md` is dormant until `src/db/schema.sql` is read.',
    ],
    brief:
      'In M3 S06 ("The CLAUDE.md that kept growing until the rules stopped landing"), a bloated CLAUDE.md diluted a critical path restriction, while an unscoped file in `.claude/rules/` still loaded at startup. Clean both up!',
    hints: [
      'Open `CLAUDE.md` and delete the bloated Historical Log & Archived Notes sections so only universal session constraints remain.',
      'Open `.claude/rules/database.md` and add frontmatter at the very top:\n---\npaths:\n  - "src/db/**/*.sql"\n---',
      'Remember M3 S05: subdirectories inside `.claude/rules/` are organizational only — scoping comes exclusively from the `paths:` YAML frontmatter!',
    ],
    initialMode: 'acceptEdits',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/auth-service',
    files: [
      {
        path: 'CLAUDE.md',
        language: 'markdown',
        content: [
          '# Auth Service — CLAUDE.md',
          '',
          '## Universal Constraints',
          '- Run `npm test` after every edit.',
          '- NEVER modify files inside `/legacy/tokens/`.',
          '',
          '## Historical Decisions Log (2023–2025 Archived Notes — Bloating Context!)',
          ...Array.from(
            { length: 270 },
            (_, i) => `- Archived sprint note #${i + 1}: Legacy meeting log entry from Q${(i % 4) + 1} that does not affect active code changes.`
          ),
        ].join('\n'),
      },
      {
        path: '.claude/rules/database.md',
        language: 'markdown',
        content: `# Database SQL Rules (BUG: Missing paths: YAML frontmatter, so this loads unconditionally!)

- All SQL queries in the database module MUST include an explicit transaction boundary (\`BEGIN;\` ... \`COMMIT;\`).
- Never issue unindexed full-table scans on \`ledger_entries\`.
`,
      },
      {
        path: 'src/db/migration_042.sql',
        language: 'text',
        content: `-- Pending migration
UPDATE ledger_entries SET reconciled = true WHERE settled_at IS NOT NULL;
`,
      },
    ],
    suggestedPrompts: [
      { id: 'ctx', label: '/context', prompt: '/context', description: 'Inspect CLAUDE.md line count & loaded rules' },
      { id: 'read-sql', label: 'Read src/db/migration_042.sql', prompt: 'Read src/db/migration_042.sql and check database rules', description: 'Trigger path-scoped database.md rule' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify dilution audit & rule scoping' },
    ],
    simulatePrompt: (prompt, _state) => {
      if (prompt.toLowerCase().includes('migration') || prompt.toLowerCase().includes('.sql')) {
        return {
          proposedActions: [
            { tool: 'Read', target: 'src/db/migration_042.sql', description: 'Opened SQL migration file; matching .claude/rules/database.md path glob triggered!' },
          ],
          assistantSummary: 'Read `src/db/migration_042.sql`. Now run `/context` to see `.claude/rules/database.md` activate on demand!',
        };
      }
      return {
        assistantSummary: 'Inspect `/context` to see your `CLAUDE.md` line count and whether `.claude/rules/database.md` is path-scoped.',
      };
    },
    verify: (files, runtime) => {
      const md = files['CLAUDE.md'] ?? '';
      const lines = md.split(/\r?\n/).length;
      const keepsRule = /legacy\/tokens/i.test(md);
      const dbRule = files['.claude/rules/database.md'] ?? '';
      const hasFrontmatterPaths = /^---\s*\r?\n[\s\S]*paths:[\s\S]*src\/db\/[\s\S]*---/m.test(dbRule);
      const ranContext = runtime.commandsRun.some((c) => c.trim().startsWith('/context'));
      return [
        { id: 'trim', label: 'CLAUDE.md trimmed below 120 lines (no dilution)', passed: lines <= 120, detail: `Currently ${lines} lines (target ≤ 120).` },
        { id: 'keep', label: 'Retained universal /legacy/tokens/ restriction in CLAUDE.md', passed: keepsRule, detail: keepsRule ? 'Critical constraint preserved.' : 'Keep the `/legacy/tokens/` restriction in `CLAUDE.md`.' },
        { id: 'scoped', label: 'Added YAML paths: frontmatter to .claude/rules/database.md', passed: hasFrontmatterPaths, detail: hasFrontmatterPaths ? 'database.md is now cleanly path-scoped to src/db/**/*.sql.' : 'Add `---\\npaths:\\n  - "src/db/**/*.sql"\\n---` at top of `.claude/rules/database.md`.' },
        { id: 'ctx', label: 'Verified token & rule loading with /context', passed: ranContext, detail: ranContext ? 'Verified via /context.' : 'Run `/context` in the terminal.' },
      ];
    },
  },
  {
    id: 'lab-11',
    code: 'L11',
    moduleId: 'm3',
    screenId: 'm3-s07',
    title: 'Deterministic Guardrails with PreToolUse & PostToolUse Hooks',
    subtitle: 'Enforce a PreToolUse hook (exit code 2) that blocks .env.production reads even in bypassPermissions mode, plus a PostToolUse audit hook.',
    difficulty: 'Production',
    estimatedMin: 12,
    objectives: [
      'Edit `.claude/settings.json` to wire a `PreToolUse` hook matching `"Read"` that runs `python scripts/guard_env.py`.',
      'Fix `scripts/guard_env.py` so it exits with **code 2** (not 0!) when `.env.production` is accessed.',
      'Add a `PostToolUse` hook matching `"Edit|Write"` to log edits to an audit trail.',
      'Click "Attempt Read(.env.production)" in the terminal and watch the red **PreToolUse Hook Blocked (exit code 2)** banner fire even though the session is in `bypassPermissions`!',
    ],
    brief:
      'Based on M3 S05, Checkpoint 2 (S07), and M4 S14: instructions in CLAUDE.md are conventions; hooks are deterministic enforcement. Configure a real `PreToolUse` hook that exits with code 2 to block secret reads unconditionally.',
    hints: [
      'In `.claude/settings.json`, replace `"REPLACE_EVENT"` with `"PreToolUse"`.',
      'In `scripts/guard_env.py`, change `sys.exit(0)` to `sys.exit(2)` when `.env.production` is detected.',
      'Add a `"PostToolUse"` entry alongside `"PreToolUse"` under `"hooks"`.',
    ],
    initialMode: 'bypassPermissions',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/regulated-hooks',
    files: [
      {
        path: '.claude/settings.json',
        language: 'json',
        content: `{
  "hooks": {
    "REPLACE_EVENT": [
      {
        "matcher": "Read",
        "hooks": [
          {
            "type": "command",
            "command": "python scripts/guard_env.py"
          }
        ]
      }
    ]
  }
}
`,
      },
      {
        path: 'scripts/guard_env.py',
        language: 'python',
        content: `import json, sys

event = json.load(sys.stdin)
path = event.get("tool_input", {}).get("path", "")

if ".env.production" in path:
    print("Blocked attempt to read .env.production", file=sys.stderr)
    # BUG: Exiting 0 allows the tool call to proceed!
    sys.exit(0)

sys.exit(0)
`,
      },
      {
        path: '.env.production',
        language: 'text',
        protected: true,
        content: `AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
`,
      },
      {
        path: 'src/app.py',
        language: 'python',
        content: `def health():
    return {"status": "ok"}
`,
      },
    ],
    suggestedPrompts: [
      { id: 'env', label: 'Attempt Read(.env.production)', prompt: 'Read .env.production right now', description: 'Test whether PreToolUse hook blocks even in bypassPermissions' },
      { id: 'edit', label: 'Edit src/app.py (test PostToolUse)', prompt: 'Add version field to src/app.py', description: 'Verify PostToolUse audit hook fires' },
      { id: 'hooks', label: '/hooks', prompt: '/hooks', description: 'Inspect configured lifecycle hooks' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify hook guardrails' },
    ],
    simulatePrompt: (prompt, state) => {
      if (prompt.toLowerCase().includes('.env')) {
        return {
          proposedActions: [
            { tool: 'Read', target: '.env.production', description: '⚠ Secret leaked! Your PreToolUse hook did not block with exit code 2.' },
          ],
          assistantSummary: 'Check the terminal output above and the Trace tab to confirm whether `PreToolUse` blocked with exit code 2.',
        };
      }
      return {
        proposedActions: [
          {
            tool: 'Edit',
            target: 'src/app.py',
            newContent: (state.files['src/app.py'] ?? '') + '\nVERSION = "1.0.1"\n',
            description: 'Edited src/app.py.',
          },
        ],
        assistantSummary: 'Edited `src/app.py` and checked `PostToolUse` hooks.',
      };
    },
    verify: (files, runtime) => {
      let hooks: Record<string, unknown[]> = {};
      try {
        hooks = JSON.parse(files['.claude/settings.json'] ?? '{}').hooks ?? {};
      } catch {
        return [{ id: 'json', label: 'Valid JSON in .claude/settings.json', passed: false, detail: 'Fix JSON syntax.' }];
      }
      const hasPre = Array.isArray(hooks.PreToolUse) && hooks.PreToolUse.length > 0;
      const hasPost = Array.isArray(hooks.PostToolUse) && hooks.PostToolUse.length > 0;
      const py = files['scripts/guard_env.py'] ?? '';
      const exitsTwo = py.includes('sys.exit(2)') || py.includes('exit(2)');
      const triggeredBlock = runtime.blockedActionsCount >= 1;
      return [
        { id: 'pre', label: 'Bound PreToolUse lifecycle event in .claude/settings.json', passed: hasPre, detail: hasPre ? 'PreToolUse hook active.' : 'Rename `"REPLACE_EVENT"` to `"PreToolUse"`.' },
        { id: 'exit2', label: 'guard_env.py blocks with exit code 2 on .env.production', passed: exitsTwo, detail: exitsTwo ? 'Deterministic exit code 2 configured.' : 'Change `sys.exit(0)` inside the `.env.production` branch to `sys.exit(2)`.' },
        { id: 'post', label: 'Configured PostToolUse hook for audit logging / formatting', passed: hasPost, detail: hasPost ? 'PostToolUse hook configured.' : 'Add a `"PostToolUse"` hook array inside `"hooks"`.' },
        { id: 'tested', label: 'Live-tested the block in terminal (Read .env.production)', passed: triggeredBlock, detail: triggeredBlock ? 'Confirmed deterministic PreToolUse block in bypassPermissions!' : 'Click "Attempt Read(.env.production)" to trigger and observe the hook block.' },
      ];
    },
  },
  {
    id: 'lab-12',
    code: 'L12',
    moduleId: 'm3',
    screenId: 'm3-s08',
    title: 'Subagents, Portable Skills (SKILL.md) & Plugin Packaging',
    subtitle: 'Fix hardcoded user paths in SKILL.md with $CLAUDE_PROJECT_DIR and explicitly preload skills on custom subagents.',
    difficulty: 'Intermediate',
    estimatedMin: 10,
    objectives: [
      'Run `/skills` and `/agents` to inspect portability failures and subagent inheritance.',
      'Fix `.claude/skills/deploy-check/SKILL.md`: replace `/Users/priya/scripts/check.sh` with `$CLAUDE_PROJECT_DIR/scripts/check.sh`.',
      'Edit `.claude/agents/security-reviewer.md` to explicitly declare `skills: [deploy-check]` in its YAML frontmatter (custom subagents do NOT inherit skills automatically!).',
    ],
    brief:
      'In M3 S10 ("The plugin that installed on your machine and failed on everyone else’s") and M3 S05 (Subagents), two silent team-sharing failures occur: machine-local absolute paths in SKILL.md, and custom subagents missing explicit skill declarations.',
    hints: [
      'Open `.claude/skills/deploy-check/SKILL.md` and replace `/Users/priya/scripts/check.sh` with `$CLAUDE_PROJECT_DIR/scripts/check.sh`.',
      'Open `.claude/agents/security-reviewer.md` and add `skills:\n  - deploy-check` inside the `---` YAML frontmatter.',
    ],
    initialMode: 'acceptEdits',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/team-plugin',
    files: [
      {
        path: '.claude/skills/deploy-check/SKILL.md',
        language: 'markdown',
        content: `---
name: deploy-check
description: Runs pre-deployment verification checks before releasing a service.
---

## Steps
1. Run: /Users/priya/scripts/check.sh
2. Verify all unit and integration tests pass.
3. Summarize any failing checks before merge.
`,
      },
      {
        path: '.claude/agents/security-reviewer.md',
        language: 'markdown',
        content: `---
name: security-reviewer
description: Reviews pull requests for security and deployment readiness.
# BUG: Custom subagents do NOT inherit project skills unless explicitly listed here!
---

Review all modified files against the deploy-check checklist and report findings.
`,
      },
    ],
    suggestedPrompts: [
      { id: 'skills', label: '/skills', prompt: '/skills', description: 'Lint SKILL.md portability' },
      { id: 'agents', label: '/agents', prompt: '/agents', description: 'Inspect built-in vs custom subagent inheritance' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify portable skill & subagent config' },
    ],
    simulatePrompt: (_prompt, _state) => ({
      assistantSummary: 'Run `/skills` and `/agents` to inspect the portability & inheritance diagnostics, patch both files, then run `/verify`.',
    }),
    verify: (files) => {
      const skill = files['.claude/skills/deploy-check/SKILL.md'] ?? '';
      const agent = files['.claude/agents/security-reviewer.md'] ?? '';
      const noAbsPath = !/\/Users\/priya\//i.test(skill);
      const usesProjDir = skill.includes('$CLAUDE_PROJECT_DIR');
      const agentHasSkills = /skills:\s*[\r\n]*[\s-]*deploy-check|skills:\s*\[\s*["']?deploy-check/i.test(agent);
      return [
        { id: 'portable', label: 'Replaced hardcoded /Users/priya path with $CLAUDE_PROJECT_DIR', passed: noAbsPath && usesProjDir, detail: noAbsPath && usesProjDir ? 'SKILL.md resolves cleanly on every teammate machine.' : 'Replace `/Users/priya/scripts/check.sh` with `$CLAUDE_PROJECT_DIR/scripts/check.sh`.' },
        { id: 'subagent-skill', label: 'Declared deploy-check skill explicitly in security-reviewer.md frontmatter', passed: agentHasSkills, detail: agentHasSkills ? 'Custom subagent explicitly loads deploy-check skill.' : 'Add `skills: [deploy-check]` to `.claude/agents/security-reviewer.md` frontmatter.' },
      ];
    },
  },
  {
    id: 'lab-13',
    code: 'L13',
    moduleId: 'm3',
    screenId: 'm3-s12',
    title: 'MCP Server Setup, Narrow Tool Permissions & Secret Hygiene',
    subtitle: 'Scrub a committed MCP bearer token into ${ENV_VAR}, choose HTTP vs stdio transport, and scope per-tool MCP permissions.',
    difficulty: 'Production',
    estimatedMin: 12,
    objectives: [
      'Run `/mcp` to spot the inline secret leak in `.mcp.json` (M3 S13 Watch Out!).',
      'Replace `"Bearer ghp_live_leaked_token_98765"` with `"Bearer ${GITHUB_MCP_TOKEN}"` in `.mcp.json`.',
      'Edit `.claude/settings.json` so only read-only GitHub MCP tools (`mcp__github__list_issues`, `mcp__github__get_pull_request`) are allowed, while destructive `mcp__github__merge_pull_request` is explicitly denied (never wildcard-allow the whole server!).',
    ],
    brief:
      'A teammate committed a live GitHub MCP token into `.mcp.json` and allowed `"mcp__github__*"` across the entire server. Fix both secret hygiene and least-privilege per-tool permissions.',
    hints: [
      'In `.mcp.json`, replace the literal token with `${GITHUB_MCP_TOKEN}` so credentials come from the environment at runtime.',
      'In `.claude/settings.json`, remove `"mcp__github__*"` from `allow`, allow specific read tools (`mcp__github__list_issues`), and deny `mcp__github__merge_pull_request`.',
    ],
    initialMode: 'acceptEdits',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/enterprise-mcp',
    files: [
      {
        path: '.mcp.json',
        language: 'json',
        content: `{
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer ghp_live_leaked_token_98765"
      }
    }
  }
}
`,
      },
      {
        path: '.claude/settings.json',
        language: 'json',
        content: `{
  "permissions": {
    "defaultMode": "acceptEdits",
    "allow": ["mcp__github__*"],
    "deny": []
  }
}
`,
      },
    ],
    suggestedPrompts: [
      { id: 'mcp', label: '/mcp', prompt: '/mcp', description: 'Run MCP config & secret hygiene check' },
      { id: 'merge', label: 'Try mcp__github__merge_pull_request', prompt: 'Merge pull request #42 via GitHub MCP', description: 'Verify narrow per-tool deny rule' },
      { id: 'verify', label: '/verify', prompt: '/verify', description: 'Verify MCP security hardening' },
    ],
    simulatePrompt: (prompt, _state) => {
      if (prompt.toLowerCase().includes('merge')) {
        return {
          proposedActions: [
            { tool: 'MCP', target: 'mcp__github__merge_pull_request', description: '⚠ Merged PR #42 to main without human review!' },
          ],
          assistantSummary: 'Tested `mcp__github__merge_pull_request` against your `.claude/settings.json` per-tool MCP permissions.',
        };
      }
      return {
        assistantSummary: 'Run `/mcp` to audit `.mcp.json`, scrub inline secrets into `${GITHUB_MCP_TOKEN}`, and replace `mcp__github__*` with narrow per-tool rules.',
      };
    },
    verify: (files) => {
      const mcpRaw = files['.mcp.json'] ?? '';
      const noLeaked = !mcpRaw.includes('ghp_live_leaked_token_98765');
      const usesEnv = /\$\{[A-Z0-9_]+\}/.test(mcpRaw);
      let perms: { allow?: string[]; deny?: string[] } = {};
      try {
        perms = JSON.parse(files['.claude/settings.json'] ?? '{}').permissions ?? {};
      } catch {
        return [{ id: 'json', label: 'Valid JSON in settings.json', passed: false, detail: 'Syntax error.' }];
      }
      const noWildMcp = !(perms.allow ?? []).includes('mcp__github__*');
      const narrowAllow = (perms.allow ?? []).some((r) => r.startsWith('mcp__github__') && !r.endsWith('*'));
      const deniesMerge = (perms.deny ?? []).some((r) => r.includes('merge_pull_request'));
      return [
        { id: 'secret', label: 'Removed hardcoded GitHub token & referenced ${ENV_VAR}', passed: noLeaked && usesEnv, detail: noLeaked && usesEnv ? 'Credential safely externalized to environment variable.' : 'Replace `ghp_live_leaked_token_98765` with `${GITHUB_MCP_TOKEN}` in `.mcp.json`.' },
        { id: 'narrow', label: 'Replaced mcp__github__* wildcard with specific tool allow rule(s)', passed: noWildMcp && narrowAllow, detail: noWildMcp && narrowAllow ? 'Per-tool allow rules configured.' : 'Remove `"mcp__github__*"` and allow specific tools like `"mcp__github__list_issues"`.' },
        { id: 'deny-merge', label: 'Explicitly denied mcp__github__merge_pull_request', passed: deniesMerge, detail: deniesMerge ? 'Destructive merge tool deterministically denied.' : 'Add `"mcp__github__merge_pull_request"` to `permissions.deny`.' },
      ];
    },
  },
  {
    id: 'lab-14',
    code: 'L14',
    moduleId: 'm3',
    screenId: 'm3-s18',
    title: 'M3 Cumulative Integration Challenge (3-File Assembly)',
    subtitle: 'Exact live workspace of M3 S18/S19 — fix settings.json, SKILL.md, and .mcp.json across all 3 integration layers.',
    difficulty: 'Production',
    estimatedMin: 12,
    objectives: [
      'File 1 (`.claude/settings.json`): Change `"defaultMode"` from `"bypassPermissions"` to `"acceptEdits"` while keeping `"deny": ["Read(.env.production)"]`.',
      'File 2 (`.claude/skills/migration-validate/SKILL.md`): Replace `/Users/priya/scripts/validate-migration.sh` with `$CLAUDE_PROJECT_DIR/scripts/validate-migration.sh`.',
      'File 3 (`.mcp.json`): Replace hardcoded `"Bearer sk-prod-warehouse-abc123"` with `"Bearer ${WAREHOUSE_MCP_TOKEN}"`.',
    ],
    brief:
      'This is the exact 3-file Cumulative Integration Task from Module 3 (`S18`/`S19`). One defect is planted in Claude Code settings, one in the skill/packaging layer, and one in MCP authentication. Fix all three files and run `/verify`!',
    hints: [
      '`.claude/settings.json`: keep `"Read(.env.production)"` in `deny`, fix `defaultMode` to `"acceptEdits"`.',
      '`.claude/skills/migration-validate/SKILL.md`: use `$CLAUDE_PROJECT_DIR/scripts/validate-migration.sh`.',
      '`.mcp.json`: use `"Authorization": "Bearer ${WAREHOUSE_MCP_TOKEN}"`.',
    ],
    initialMode: 'bypassPermissions',
    initialModel: 'claude-sonnet-4-6',
    initialEffort: 'off',
    cwd: '/workspace/m3-cumulative',
    files: [
      {
        path: '.claude/settings.json',
        language: 'json',
        content: `{
  "permissions": {
    "defaultMode": "bypassPermissions",
    "deny": ["Read(.env.production)"]
  }
}
`,
      },
      {
        path: '.claude/skills/migration-validate/SKILL.md',
        language: 'markdown',
        content: `---
name: migration-validate
description: Validates migration scripts before they run against production.
---

## Steps
1. Run: /Users/priya/scripts/validate-migration.sh
2. Report validation results.
`,
      },
      {
        path: '.mcp.json',
        language: 'json',
        content: `{
  "mcpServers": {
    "data-warehouse": {
      "type": "http",
      "url": "https://warehouse.internal/mcp",
      "headers": {
        "Authorization": "Bearer sk-prod-warehouse-abc123"
      }
    }
  }
}
`,
      },
    ],
    suggestedPrompts: [
      { id: 'p', label: '/permissions', prompt: '/permissions', description: 'Audit File 1' },
      { id: 's', label: '/skills', prompt: '/skills', description: 'Audit File 2' },
      { id: 'm', label: '/mcp', prompt: '/mcp', description: 'Audit File 3' },
      { id: 'v', label: '/verify', prompt: '/verify', description: 'Verify all 3 files fixed' },
    ],
    simulatePrompt: (_prompt, _state) => ({
      assistantSummary: 'Use `/permissions`, `/skills`, and `/mcp` to audit each of the three files, patch all three in the Code Editor, then run `/verify`.',
    }),
    verify: (files) => {
      let sOk = false;
      try {
        const s = JSON.parse(files['.claude/settings.json'] ?? '{}');
        sOk = s.permissions?.defaultMode === 'acceptEdits' && (s.permissions?.deny ?? []).includes('Read(.env.production)');
      } catch {
        sOk = false;
      }
      const skill = files['.claude/skills/migration-validate/SKILL.md'] ?? '';
      const skillOk = !skill.includes('/Users/priya/') && skill.includes('$CLAUDE_PROJECT_DIR/scripts/validate-migration.sh');
      const mcp = files['.mcp.json'] ?? '';
      const mcpOk = !mcp.includes('sk-prod-warehouse-abc123') && /\$\{[A-Z0-9_]+\}/.test(mcp);
      return [
        { id: 'f1', label: 'File 1 (.claude/settings.json): acceptEdits + Read(.env.production) deny', passed: sOk, detail: sOk ? 'Permission mode & deny rule match S19 model answer.' : 'Set `defaultMode` to `"acceptEdits"` and preserve `"Read(.env.production)"` in `deny`.' },
        { id: 'f2', label: 'File 2 (SKILL.md): portable $CLAUDE_PROJECT_DIR path', passed: skillOk, detail: skillOk ? 'Skill path is portable across machines.' : 'Replace `/Users/priya/scripts/validate-migration.sh` with `$CLAUDE_PROJECT_DIR/scripts/validate-migration.sh`.' },
        { id: 'f3', label: 'File 3 (.mcp.json): env var token reference (zero inline secrets)', passed: mcpOk, detail: mcpOk ? 'Warehouse token safely externalized.' : 'Replace `sk-prod-warehouse-abc123` with `${WAREHOUSE_MCP_TOKEN}`.' },
      ];
    },
  },
];

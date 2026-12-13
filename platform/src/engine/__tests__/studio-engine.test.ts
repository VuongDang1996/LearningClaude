import { describe, expect, it } from 'vitest';
import { evaluatePermission, extractSettingsHierarchy } from '../permissions';
import { computeContextBreakdown, globMatchesPath, parseRulePaths } from '../context-meter';
import { ALL_LABS } from '../../data/labs';

describe('Claude Code Permission & Hook Engine', () => {
  it('enforces Enterprise deny rules even under bypassPermissions mode', () => {
    const files = {
      '/etc/claude-code/managed-settings.json': JSON.stringify({
        permissions: { deny: ['Read(.env.production)'] },
      }),
      '.claude/settings.json': JSON.stringify({
        permissions: { defaultMode: 'bypassPermissions', allow: ['Read(*)'] },
      }),
    };
    const hierarchy = extractSettingsHierarchy(files);
    const res = evaluatePermission(
      { tool: 'Read', target: '.env.production' },
      'bypassPermissions',
      hierarchy,
      [],
      files
    );
    expect(res.decision).toBe('deny');
    expect(res.decidingLayer).toBe('enterprise-deny');
  });

  it('enforces deny-always-beats-allow across project settings', () => {
    const files = {
      '.claude/settings.json': JSON.stringify({
        permissions: {
          defaultMode: 'acceptEdits',
          allow: ['Bash(*)'],
          deny: ['Bash(rm:*)'],
        },
      }),
    };
    const hierarchy = extractSettingsHierarchy(files);
    const res = evaluatePermission(
      { tool: 'Bash', target: 'rm -rf src/tmp', command: 'rm -rf src/tmp' },
      'acceptEdits',
      hierarchy,
      [],
      files
    );
    expect(res.decision).toBe('deny');
    expect(res.decidingLayer).toBe('project-deny');
  });

  it('triggers deterministic PreToolUse exit code 2 block regardless of bypassPermissions', () => {
    const files = {
      '.claude/settings.json': JSON.stringify({
        hooks: {
          PreToolUse: [
            {
              matcher: 'Read',
              hooks: [{ type: 'command', command: 'python scripts/guard_env.py' }],
            },
          ],
        },
      }),
      'scripts/guard_env.py': 'if ".env.production" in path: sys.exit(2)',
    };
    const hierarchy = extractSettingsHierarchy(files);
    const res = evaluatePermission(
      { tool: 'Read', target: '.env.production' },
      'bypassPermissions',
      hierarchy,
      [],
      files
    );
    expect(res.decision).toBe('deny');
    expect(res.decidingLayer).toBe('hook-pre-tool-use');
    expect(res.hookExitCode).toBe(2);
  });

  it('holds edits in plan mode and auto-denies unapproved actions in dontAsk mode', () => {
    const hierarchy = extractSettingsHierarchy({});
    const planEdit = evaluatePermission({ tool: 'Edit', target: 'src/app.ts' }, 'plan', hierarchy);
    expect(planEdit.decision).toBe('deny');

    const dontAskEdit = evaluatePermission({ tool: 'Edit', target: 'src/app.ts' }, 'dontAsk', hierarchy);
    expect(dontAskEdit.decision).toBe('deny');

    const acceptEditsLocal = evaluatePermission({ tool: 'Edit', target: 'src/app.ts' }, 'acceptEdits', hierarchy);
    expect(acceptEditsLocal.decision).toBe('allow');
  });
});

describe('Context Meter, CLAUDE.md Dilution & Scoped Rules Engine', () => {
  it('parses YAML paths: frontmatter and only loads scoped rules when matching files are touched', () => {
    const ruleMd = `---\npaths:\n  - "src/db/**/*.sql"\n---\nUse explicit transactions.`;
    expect(parseRulePaths(ruleMd)).toEqual(['src/db/**/*.sql']);
    expect(globMatchesPath('src/db/**/*.sql', 'src/db/migration_01.sql')).toBe(true);
    expect(globMatchesPath('src/db/**/*.sql', 'src/api/routes.ts')).toBe(false);

    const files = {
      'CLAUDE.md': Array.from({ length: 280 }, (_, i) => `Line ${i}`).join('\n'),
      '.claude/rules/database.md': ruleMd,
    };

    const beforeTouch = computeContextBreakdown({
      files,
      activeTouchedPaths: ['src/api/routes.ts'],
      model: 'claude-sonnet-4-6',
      effort: 'off',
      historyTokens: 1000,
      toolResultTokens: 0,
    });
    expect(beforeTouch.claudeMdDiluted).toBe(true);
    expect(beforeTouch.loadedRules.length).toBe(0);

    const afterTouch = computeContextBreakdown({
      files,
      activeTouchedPaths: ['src/db/migration_01.sql'],
      model: 'claude-sonnet-4-6',
      effort: 'off',
      historyTokens: 1000,
      toolResultTokens: 0,
    });
    expect(afterTouch.loadedRules.length).toBe(1);
    expect(afterTouch.loadedRules[0].path).toBe('.claude/rules/database.md');
  });
});

describe('21 Practice Labs Integrity', () => {
  it('registers all 21 labs with unique IDs and non-empty workspaces whose baseline fails verify()', () => {
    expect(ALL_LABS.length).toBe(21);
    const ids = new Set(ALL_LABS.map((l) => l.id));
    expect(ids.size).toBe(21);

    for (const lab of ALL_LABS) {
      expect(lab.files.length).toBeGreaterThan(0);
      const fileMap: Record<string, string> = {};
      lab.files.forEach((f) => {
        fileMap[f.path] = f.content;
      });
      const baseline = lab.verify(fileMap, {
        mode: lab.initialMode,
        model: lab.initialModel,
        effort: lab.initialEffort,
        commandsRun: [],
        blockedActionsCount: 0,
        compacted: false,
        evalRan: false,
      });
      expect(baseline.length).toBeGreaterThan(0);
      // Every lab starts with at least one failing objective for the learner to solve!
      expect(baseline.some((c) => !c.passed)).toBe(true);
    }
  });
});

import type { QuizQuestion } from '../../types/quiz';

export const M3_QUIZZES: QuizQuestion[] = [
  // =========================================================================
  // CLUSTER 1: Permission Modes & Human Gates (m3-s02, m3-s03, m3-s04) — 8 Qs
  // =========================================================================
  {
    id: 'm3-native-cp1a',
    moduleId: 'm3',
    screenId: 'm3-s04',
    topicCluster: 'Permission Modes & Human Gates',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'multi-choice',
    prompt:
      'You are configuring Claude Code for a trusted local refactor of the payments module. The refactor should auto-approve file edits, must never run destructive shell commands, and must never read `.env.production`. Select the two `settings.json` pieces that assemble the correct configuration.',
    options: [
      {
        id: 'A',
        text: '{ "permissions": { "defaultMode": "default" } }',
        rationale:
          '`default` prompts before nearly every edit and command, so it does not auto-approve file edits (`acceptEdits` is the mode for trusted local edits).',
      },
      {
        id: 'B',
        text: '{ "permissions": { "defaultMode": "bypassPermissions" } }',
        rationale:
          '`bypassPermissions` strips confirmation prompts and protected-path guards and must never be used on a developer workstation against a live codebase.',
      },
      {
        id: 'C',
        text: '{ "permissions": { "allow": ["Bash(npm run:*)"], "deny": ["Bash(rm:*)", "Bash(git push:*)"] } }',
        rationale:
          'Allows safe project scripts (`npm run:*`) while deterministically blocking destructive shell commands (`rm:*` and `git push:*`) via `deny` rules.',
      },
      {
        id: 'D',
        text: '{ "permissions": { "deny": ["Read(.env.production)"] } }',
        rationale:
          'Deterministically blocks reads of `.env.production`; `deny` rules always override `allow` rules and active permission modes.',
      },
      {
        id: 'E',
        text: '{ "permissions": { "allow": ["Bash(*)", "Edit(*)"] } }',
        rationale:
          '`Bash(*)` permits arbitrary shell execution—including destructive commands—violating the requirement to forbid destructive shell commands.',
      },
    ],
    correctOptionIds: ['C', 'D'],
    explanation:
      'Layer explicit `deny` rules for destructive commands and sensitive files on top of an appropriate mode (such as `acceptEdits`). `deny` always beats `allow`, and `bypassPermissions` is reserved exclusively for isolated disposable containers or VMs.',
    relatedLabId: 'lab-09',
  },
  {
    id: 'm3-native-cp1b',
    moduleId: 'm3',
    screenId: 'm3-s04',
    topicCluster: 'Permission Modes & Human Gates',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Your settings allow Claude Code to edit files automatically during a local refactor. Mid-session, the agent proposes a change to a deployment configuration file read by several production services. Where should a human gate sit for that one action?',
    options: [
      {
        id: 'A',
        text: 'Nowhere: the settings already auto-approve edits, so let it run.',
        rationale:
          'Session-wide auto-approval is for low-stakes, reversible working-directory edits—not high-blast-radius production configs.',
      },
      {
        id: 'B',
        text: 'A human reviews and approves the change to the deployment configuration file before the write executes, because a wrong value there is hard to undo and reaches systems outside the file.',
        rationale:
          'Gate placement follows worst-case cost and reversibility: actions touching sensitive or shared production config require a human gate before execution.',
      },
      {
        id: 'C',
        text: 'Add `bypassPermissions` so the agent never pauses.',
        rationale:
          '`bypassPermissions` eliminates the very safety check and protected-path guard needed to prevent production damage.',
      },
      {
        id: 'D',
        text: 'Review the change only after the write, during the next pull request.',
        rationale:
          'Post-write review is too late for sensitive paths or actions whose side effects are costly or difficult to reverse.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Permission mode sets the session default; a human gate overrides that default whenever worst-case cost is high, reversibility is low, or a sensitive shared config is touched.',
    relatedLabId: 'lab-09',
  },
  {
    id: 'm3-s02-q1',
    moduleId: 'm3',
    screenId: 'm3-s02',
    topicCluster: 'Permission Modes & Human Gates',
    difficulty: 'foundational',
    format: 'match-pairs',
    prompt:
      'Match each operational scenario to the Claude Code permission mode whose auto-approvals, gates, and limitations fit best.',
    matchTargets: [
      'default',
      'acceptEdits',
      'plan',
      'auto',
      'dontAsk',
      'bypassPermissions',
    ],
    matchPairs: [
      {
        prompt:
          'Baseline interactive work on a brand-new or unfamiliar repo where reads run automatically and nearly every edit or shell command prompts for confirmation.',
        correctTarget: 'default',
        rationale:
          '`default` auto-approves reads only and prompts before nearly every file edit or shell command.',
      },
      {
        prompt:
          'Trusted local refactoring where file edits and common working-directory filesystem commands run smoothly, while scripts, protected paths, and out-of-directory writes still prompt.',
        correctTarget: 'acceptEdits',
        rationale:
          '`acceptEdits` auto-approves reads, working-directory edits, and common filesystem commands (`mkdir`, `touch`, `rm`, `rmdir`, `mv`, `cp`, `sed`), while still gating other shell commands and protected paths.',
      },
      {
        prompt:
          'Exploring a high-stakes legacy codebase so Claude traces logic and drafts a structured change proposal without executing any edits or shell commands until you approve.',
        correctTarget: 'plan',
        rationale:
          '`plan` holds Claude Code in the read-only explore phase, blocking all edits and shell commands until you release it.',
      },
      {
        prompt:
          'Reducing prompt friction with a separate classifier reviewing each action and blocking scope escalations, production deploys, mass deletes, credential exfiltration, or force-push to main.',
        correctTarget: 'auto',
        rationale:
          '`auto` runs a safety classifier before each action to block high-risk escalations, though it is a research preview and not a guarantee.',
      },
      {
        prompt:
          'A locked-down headless CI script where only pre-approved allow-listed tools and read-only commands may run and every other tool call is auto-denied with no confirmation queue.',
        correctTarget: 'dontAsk',
        rationale:
          '`dontAsk` auto-denies every tool not explicitly on the allow list rather than pausing for interactive approval.',
      },
      {
        prompt:
          'An ephemeral, fully isolated disposable container or VM where zero confirmation prompts are desired and no live workstation or production credentials exist.',
        correctTarget: 'bypassPermissions',
        rationale:
          '`bypassPermissions` disables normal checks and protected-path guards and is only safe inside an isolated disposable container or VM.',
      },
    ],
    explanation:
      'Permission mode is a risk decision, not a speed preference. Match the mode to codebase familiarity, reversibility, and environment isolation.',
    relatedLabId: 'lab-09',
  },
  {
    id: 'm3-s02-q2',
    moduleId: 'm3',
    screenId: 'm3-s02',
    topicCluster: 'Permission Modes & Human Gates',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'An organization sets `"deny": ["Read(.env*)"]` in Enterprise `managed-settings.json`. A developer adds `"allow": ["Read(.env.local)"]` in `.claude/settings.local.json` and launches Claude Code in `bypassPermissions` mode. What happens when Claude attempts to read `.env.local`?',
    options: [
      {
        id: 'A',
        text: 'The read succeeds because `.claude/settings.local.json` has narrower scope than enterprise settings.',
        rationale:
          'Enterprise `managed-settings.json` sits at the top of the hierarchy and cannot be overridden by local, project, or user files.',
      },
      {
        id: 'B',
        text: 'The read succeeds because `bypassPermissions` disables all `deny` rules.',
        rationale:
          '`bypassPermissions` removes interactive confirmation prompts and default protected-path guards, NOT enterprise `deny` rules.',
      },
      {
        id: 'C',
        text: 'The read is deterministically denied because a `deny` rule always wins over an `allow` rule and enterprise managed rules apply even when `bypassPermissions` is active.',
        rationale:
          'Enterprise-level `deny` rules are the most durable governance control: individual developers cannot override them and they persist across every mode.',
      },
      {
        id: 'D',
        text: 'Claude prompts the user once to resolve the conflict between `allow` and `deny`.',
        rationale:
          'Conflicts between `allow` and `deny` never fall back to a prompt; `deny` deterministically wins.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'Across all four settings scopes (User `~/.claude/settings.json`, Project `.claude/settings.json`, Local `.claude/settings.local.json`, and Enterprise `managed-settings.json`), `deny` always wins over `allow`, and enterprise `deny` rules cannot be overridden even in bypass mode.',
    relatedLabId: 'lab-09',
  },
  {
    id: 'm3-s02-q3',
    moduleId: 'm3',
    screenId: 'm3-s02',
    topicCluster: 'Permission Modes & Human Gates',
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'Why does Claude Code work through a task in the sequence `explore -> plan -> code`, and why is `dontAsk` the wrong mode for an interactive local refactor where you just want fewer confirmation prompts?',
    options: [
      {
        id: 'A',
        text: 'Exploring first reduces wrong assumptions and exposes downstream effects before edits land; `dontAsk` auto-denies every non-allow-listed tool call with no interactive confirmation queue, making it suited for locked-down CI rather than local interactive friction reduction.',
        rationale:
          'Accurately explains both the value of explore-plan-code and the key limitation of `dontAsk` from M3 S02.',
      },
      {
        id: 'B',
        text: 'Exploring first caches the entire repository in GPU memory; `dontAsk` is identical to `bypassPermissions` except it logs to stdout.',
        rationale:
          'Neither statement is true: exploration reads files into context to inform a plan, and `dontAsk` auto-denies unlisted tools rather than auto-approving them.',
      },
      {
        id: 'C',
        text: 'The sequence is only enforced when using MCP servers; `dontAsk` queues every prompt until the end of the session.',
        rationale:
          'Explore-plan-code is Claude Code’s core loop for any codebase task, and `dontAsk` has no confirmation queue—it immediately denies unlisted tools.',
      },
      {
        id: 'D',
        text: 'Planning lets Claude skip reading files before editing; `dontAsk` blocks read-only commands as well.',
        rationale:
          'Planning happens after reading files in exploration, and `dontAsk` still permits read-only commands plus explicitly allow-listed tools.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Starting in `plan` mode keeps Claude in read-only exploration until you verify the plan; `dontAsk` is built for strict unattended CI allow-lists, not interactive convenience.',
    relatedLabId: 'lab-09',
  },
  {
    id: 'm3-s02-q4',
    moduleId: 'm3',
    screenId: 'm3-s02',
    topicCluster: 'Permission Modes & Human Gates',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'An automated Claude PR-review bot reviews a pull request touching your authentication service. It flags two items: (1) a missing null check visible on line 84 of the diff, and (2) a confident claim that a downstream billing service will throw a 500 error at runtime. Following calibrated trust and human-gate principles, how should you act?',
    options: [
      {
        id: 'A',
        text: 'Auto-merge the PR once Claude’s own re-review marks both items resolved, since the auth service has unit tests.',
        rationale:
          'Never let an agent be the sole gate on code marked sensitive (such as authentication)—the agent’s review is an input to a human decision, not a replacement.',
      },
      {
        id: 'B',
        text: 'Verify the missing null check directly on line 84 (high-reliability diff-provable finding), treat the cross-service runtime claim as a hypothesis to verify against the billing service, and require human review before merging the sensitive auth change.',
        rationale:
          'Trust findings provable from the diff in front of the model (confirming the cited lines), verify claims about runtime/external systems as hypotheses, and keep a human gate on sensitive code.',
      },
      {
        id: 'C',
        text: 'Ignore both findings because LLMs are non-deterministic and cannot reliably identify bugs in diffs.',
        rationale:
          'Diff-local bugs like missing null checks or unclosed resources are high-signal findings you should verify and act on.',
      },
      {
        id: 'D',
        text: 'Immediately rewrite the billing service based on the bot’s claim without testing it, because confident model output implies it inspected production logs.',
        rationale:
          'A PR-review bot only sees the diff and provided context; claims about external runtime systems are hypotheses made without direct runtime proof.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Calibrated trust separates diff-provable findings (verify on the cited lines and act) from unverified runtime/external claims (treat as hypotheses to test), while keeping a human gate on sensitive or hard-to-reverse changes.',
    relatedLabId: 'lab-09',
  },
  {
    id: 'm3-s03-q1',
    moduleId: 'm3',
    screenId: 'm3-s03',
    topicCluster: 'Permission Modes & Human Gates',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'In the S03 postmortem, a developer switched to `bypassPermissions` while renaming `/v1/legacy/` references. Claude ran `cleanup.sh`, which matched and deleted three production override files under `/deploy/config/prod/`. Which statement accurately describes what `acceptEdits` mode would have done instead?',
    options: [
      {
        id: 'A',
        text: '`acceptEdits` would have blocked both `cleanup.sh` and any direct `rm` command inside the working directory, because `acceptEdits` never auto-approves file deletions.',
        rationale:
          'Trap! `acceptEdits` DOES auto-approve common filesystem commands—including `rm`—on paths inside the working directory.',
      },
      {
        id: 'B',
        text: '`acceptEdits` would have prompted before running `cleanup.sh`, because arbitrary shell scripts are gated; however, had Claude issued direct `rm` commands on paths inside the working directory, `acceptEdits` would have auto-approved them silently (only `default` mode prompts for those).',
        rationale:
          'Captures the exact S03 nuance: the gate in `acceptEdits` sat on the script invocation, NOT on direct `rm` commands within the working directory.',
      },
      {
        id: 'C',
        text: '`acceptEdits` would have allowed `cleanup.sh` to run without prompting because the script lived inside the repository.',
        rationale:
          '`acceptEdits` only auto-approves reads, file edits, and common filesystem commands (`mkdir`, `touch`, `rm`, `rmdir`, `mv`, `cp`, `sed`)—arbitrary shell scripts still prompt.',
      },
      {
        id: 'D',
        text: '`acceptEdits` behaves identically to `bypassPermissions` whenever a glob pattern matches more than ten files.',
        rationale:
          'Match count does not change permission mode behavior; `acceptEdits` still enforces shell-script and protected-path prompts.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Know the exact boundary of `acceptEdits`: it gates arbitrary scripts like `cleanup.sh`, writes outside the working directory, and protected paths, but silently auto-approves common filesystem commands including `rm` inside the working directory. Pair it with explicit `deny` rules for sensitive directories or `Bash(rm:*)`.',
    relatedLabId: 'lab-09',
  },
  {
    id: 'm3-s03-q2',
    moduleId: 'm3',
    screenId: 'm3-s03',
    topicCluster: 'Permission Modes & Human Gates',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'Besides silencing normal confirmation prompts, what extra built-in safety layer does `bypassPermissions` strip away that other modes keep, and what is the safer way to cut down prompts on a live workstation?',
    options: [
      {
        id: 'A',
        text: '`bypassPermissions` strips the protected-path guard (leaving even repo state and Claude’s own config unprompted, with only last-resort prompts for catastrophic commands like `rm -rf /` or `rm -rf ~`); instead, set `deny` rules on sensitive paths and use classifier-gated `auto` mode or `acceptEdits`.',
        rationale:
          'Accurately states both the protected-path guard loss in `bypassPermissions` and the recommended remediation from S02/S03.',
      },
      {
        id: 'B',
        text: '`bypassPermissions` disables Enterprise `managed-settings.json` `deny` rules; use `dontAsk` mode instead for smoother interactive editing.',
        rationale:
          'Enterprise `deny` rules are never disabled by `bypassPermissions`, and `dontAsk` auto-denies unlisted tools rather than smoothing interactive work.',
      },
      {
        id: 'C',
        text: '`bypassPermissions` turns off Git tracking; switch to `plan` mode so edits execute faster without prompts.',
        rationale:
          '`plan` mode forbids all file edits and shell commands, and `bypassPermissions` does not disable Git tracking.',
      },
      {
        id: 'D',
        text: '`bypassPermissions` removes nothing beyond standard confirmation dialogs, so adding a reminder in `CLAUDE.md` makes it safe on a live workstation.',
        rationale:
          '`bypassPermissions` also removes the protected-path guard, and a probabilistic `CLAUDE.md` reminder cannot substitute for deterministic permission boundaries.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Unlike other modes, `bypassPermissions` skips the protected-path guard—exposing repo metadata and Claude’s own config files. Use `deny` rules on sensitive paths before lowering friction, and prefer `acceptEdits` or classifier-gated `auto` over a full bypass.',
    relatedLabId: 'lab-09',
  },

  // =========================================================================
  // CLUSTER 2: Durable Project Context (m3-s05, m3-s06, m3-s07) — 9 Qs
  // =========================================================================
  {
    id: 'm3-native-cp2',
    moduleId: 'm3',
    screenId: 'm3-s07',
    topicCluster: 'Durable Project Context',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'fill-blank-code',
    prompt:
      'Complete this `.claude/settings.json` hook configuration so that Claude Code deterministically intercepts and blocks any `Read` tool call targeting `.env.production` before it executes.',
    codeSnippet: {
      language: 'json',
      filename: '.claude/settings.json',
      code: `{
  "hooks": {
    "___BLANK_1___": [
      {
        "matcher": "Read",
        "hooks": [
          {
            "type": "command",
            "command": "___BLANK_2___"
          }
        ]
      }
    ]
  }
}`,
    },
    codeBlanks: [
      {
        id: 'event',
        label: 'Blank 1: Lifecycle event that runs before the tool call executes',
        options: ['PreToolUse', 'PostToolUse', 'UserPromptSubmit', 'SessionStart'],
        correctOption: 'PreToolUse',
        rationale:
          'Only `PreToolUse` runs before a tool executes and can block it; `PostToolUse` fires too late, `UserPromptSubmit` runs before model processing, and `SessionStart` fires once on session startup.',
      },
      {
        id: 'command',
        label: 'Blank 2: Command behavior that blocks reads of .env.production',
        options: [
          'Read stdin, check path, exit 2 & write reason to stderr if .env.production',
          'Log the tool call to an audit file and exit 0',
          'Print a warning to stdout and exit 0 unconditionally',
        ],
        correctOption: 'Read stdin, check path, exit 2 & write reason to stderr if .env.production',
        rationale:
          'A `PreToolUse` hook reads the JSON tool call from stdin and exits with code 2 (writing the block reason to stderr as feedback to Claude) to deterministically prevent execution. Exit code 0 allows the tool call to proceed.',
      },
    ],
    explanation:
      'A `PreToolUse` hook exiting with code 2 and writing feedback to stderr enforces access controls deterministically at the configuration layer across every session and permission mode.',
    relatedLabId: 'lab-11',
  },
  {
    id: 'm3-s05-q1',
    moduleId: 'm3',
    screenId: 'm3-s05',
    topicCluster: 'Durable Project Context',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'A team puts SQL transaction rules in `.claude/rules/database/transactions.md` with no YAML frontmatter, expecting the `database/` folder name to scope those rules only to database files. What actually happens when Claude Code starts a session working on CSS files?',
    codeSnippet: {
      language: 'markdown',
      filename: '.claude/rules/database/transactions.md',
      code: `# Database Transaction Rules
All SQL in the database module must include an explicit transaction boundary.`,
    },
    options: [
      {
        id: 'A',
        text: 'The file is ignored until Claude opens a file inside a directory named `database/`.',
        rationale:
          'Subdirectories under `.claude/rules/` are organizational only and do NOT perform automatic path scoping.',
      },
      {
        id: 'B',
        text: 'The file loads unconditionally at session launch with the same priority and persistent context cost as `CLAUDE.md`, because path scoping comes solely from a `paths:` glob in YAML frontmatter.',
        rationale:
          'Without a YAML `paths:` frontmatter field (e.g., `paths: ["src/db/**/*.sql"]`), any file in `.claude/rules/` loads unconditionally at launch.',
      },
      {
        id: 'C',
        text: 'Claude Code throws a YAML parse error and refuses to start the session.',
        rationale:
          'YAML frontmatter is optional in `.claude/rules/`; omitting it simply makes the rule unscoped.',
      },
      {
        id: 'D',
        text: 'The file only loads when a user explicitly invokes `/database:transactions`.',
        rationale:
          'Rules files are not slash commands; they load automatically either at launch (unscoped) or on matching file reads (`paths:` scoped).',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Directory nesting inside `.claude/rules/` is purely organizational. Add YAML frontmatter with `paths:` globs (such as `paths: ["src/db/**/*.sql"]`) so narrow rules enter context only when Claude touches matching files.',
    relatedLabId: 'lab-10',
  },
  {
    id: 'm3-s05-q2',
    moduleId: 'm3',
    screenId: 'm3-s05',
    topicCluster: 'Durable Project Context',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'You delegate an architecture research task to the built-in `Explore` subagent. It returns a recommendation that ignores a mandatory framework constraint written in your root `CLAUDE.md` and misses uncommitted changes visible in `git status`. Why did this happen, and how do you fix it?',
    options: [
      {
        id: 'A',
        text: 'Built-in `Explore` and `Plan` subagents intentionally skip `CLAUDE.md` and `git status` for speed and low cost, whereas the `general-purpose` subagent loads both; delegate to `general-purpose` or a custom subagent that explicitly loads the needed rules.',
        rationale:
          'Directly reflects the built-in subagent startup split taught in M3 S05.',
      },
      {
        id: 'B',
        text: 'No subagent in Claude Code can read `CLAUDE.md`; you must run all exploration in the main conversation.',
        rationale:
          'The `general-purpose` built-in subagent DOES load `CLAUDE.md` and `git status`, and custom subagents can explicitly load required rules.',
      },
      {
        id: 'C',
        text: 'Subagents inherit the main session’s entire conversation history, so `CLAUDE.md` was truncated by your chat length.',
        rationale:
          'Subagents run in an isolated clean-slate context and do NOT inherit the main conversation history.',
      },
      {
        id: 'D',
        text: 'You forgot to run `/init` before invoking `Explore`; running `/init` injects `CLAUDE.md` into `Explore` and `Plan`.',
        rationale:
          '`/init` generates a starter `CLAUDE.md` file; it does not change what `Explore` and `Plan` load at startup.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      '`Explore` and `Plan` optimize for speed by skipping `CLAUDE.md` and `git status`. Whenever delegated work must follow project constraints, dispatch the `general-purpose` subagent or a custom subagent configured with those rules.',
    relatedLabId: 'lab-10',
  },
  {
    id: 'm3-s05-q3',
    moduleId: 'm3',
    screenId: 'm3-s05',
    topicCluster: 'Durable Project Context',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'Your main Claude Code session relies on `.claude/skills/migration-audit/SKILL.md`. You define a custom subagent in `.claude/agents/schema-reviewer.md` and also try delegating to a built-in subagent, expecting both to use `migration-audit` automatically. Neither uses the skill. Why?',
    options: [
      {
        id: 'A',
        text: 'Skills only work in the Messages API, not in Claude Code subagents.',
        rationale:
          'Custom subagents in Claude Code can use skills when explicitly declared in their configuration.',
      },
      {
        id: 'B',
        text: 'Neither built-in nor custom subagents automatically inherit skills: built-in subagents have no preloaded skills, and a custom subagent in `.claude/agents/` must explicitly list required skills in its frontmatter.',
        rationale:
          'Subagents start clean in every runtime; skills must be explicitly listed in a custom subagent’s frontmatter (and if a built-in agent needs skill-backed behavior, create a custom subagent listing those skills).',
      },
      {
        id: 'C',
        text: 'Skills must be copied into `CLAUDE.md` for any subagent to discover them.',
        rationale:
          'Duplicating skills into `CLAUDE.md` bloats every session and still won’t load in `Explore`/`Plan`; use custom subagent skill frontmatter instead.',
      },
      {
        id: 'D',
        text: 'Custom subagents only inherit skills when Claude Code runs in `acceptEdits` mode.',
        rationale:
          'Permission modes govern tool approval, not skill inheritance in subagents.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Subagents never inherit parent skills automatically. List required skills explicitly in the custom subagent’s `.claude/agents/` frontmatter, and author a custom subagent whenever a built-in agent needs skill-backed workflows.',
    relatedLabId: 'lab-10',
  },
  {
    id: 'm3-s05-q4',
    moduleId: 'm3',
    screenId: 'm3-s05',
    topicCluster: 'Durable Project Context',
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Match each engineering automation or guardrail requirement to the correct Claude Code hook lifecycle event.',
    matchTargets: [
      'PreToolUse',
      'PostToolUse',
      'UserPromptSubmit',
      'Stop',
      'Notification',
      'SessionStart',
      'SessionEnd',
    ],
    matchPairs: [
      {
        prompt:
          'Block edits to `/deploy/config/prod/` deterministically regardless of permission mode by exiting with code 2.',
        correctTarget: 'PreToolUse',
        rationale:
          '`PreToolUse` runs before a tool call executes and is the hook point that can block execution with exit code 2.',
      },
      {
        prompt:
          'Run Prettier after every file edit and append every executed tool call and its parameters to a compliance audit log.',
        correctTarget: 'PostToolUse',
        rationale:
          '`PostToolUse` runs after a tool completes—ideal for deterministic formatters, tests, and audit logging.',
      },
      {
        prompt:
          'Validate a developer’s request or inject live ticket metadata before the model begins processing the prompt.',
        correctTarget: 'UserPromptSubmit',
        rationale:
          '`UserPromptSubmit` runs when a prompt is submitted, prior to model processing.',
      },
      {
        prompt:
          'Forward a Slack alert whenever Claude Code is waiting for tool permission or has been idle for 60 seconds.',
        correctTarget: 'Notification',
        rationale:
          '`Notification` fires when Claude needs tool permission or has been idle for 60 seconds.',
      },
      {
        prompt:
          'Verify required environment variables are populated and local dependent services are reachable before the agent starts work.',
        correctTarget: 'SessionStart',
        rationale:
          '`SessionStart` runs on session startup or resume to initialize state and validate prerequisites.',
      },
      {
        prompt:
          'Perform follow-up turn cleanup or commit a per-turn summary right when the model finishes responding.',
        correctTarget: 'Stop',
        rationale:
          '`Stop` fires when the model finishes responding at the end of a turn (whereas `SessionEnd` fires when the entire session closes).',
      },
    ],
    explanation:
      'Hooks run deterministically outside the model’s reasoning loop at fixed lifecycle points configured via `/hooks` and `settings.json`.',
    relatedLabId: 'lab-11',
  },
  {
    id: 'm3-s05-q5',
    moduleId: 'm3',
    screenId: 'm3-s05',
    topicCluster: 'Durable Project Context',
    difficulty: 'foundational',
    format: 'match-pairs',
    prompt:
      'Match each piece of project knowledge or workflow control to the durable context mechanism that makes the right tradeoff between context cost and enforcement reliability.',
    matchTargets: [
      'CLAUDE.md',
      'Path-scoped Rules file',
      'Hook',
      'Subagent',
    ],
    matchPairs: [
      {
        prompt:
          'Universal test commands, framework conventions, and repo-wide constraints that must apply from turn one of every session.',
        correctTarget: 'CLAUDE.md',
        rationale:
          '`CLAUDE.md` loads unconditionally at session start for universal project memory.',
      },
      {
        prompt:
          'Strict SQL transaction-boundary conventions that should load only when Claude touches files matching `src/db/**/*.sql`.',
        correctTarget: 'Path-scoped Rules file',
        rationale:
          'A `.claude/rules/` file with YAML `paths:` frontmatter adds zero context overhead until matching files are read.',
      },
      {
        prompt:
          'A mandatory guardrail that must run Prettier or block protected-file edits 100% of the time without relying on model compliance.',
        correctTarget: 'Hook',
        rationale:
          'Hooks execute scripts deterministically at lifecycle events with minimal context cost, independent of what the model decides.',
      },
      {
        prompt:
          'A noisy, multi-file root-cause investigation whose intermediate file reads would bloat the main session context window.',
        correctTarget: 'Subagent',
        rationale:
          'Subagents work in an isolated context and return only a concise summary back to the main session.',
      },
    ],
    explanation:
      'Forcing every concern into `CLAUDE.md` causes context bloat and rule dilution. Split universal memory (`CLAUDE.md`), path-local guidance (Rules), deterministic enforcement (Hooks), and noisy exploration (Subagents).',
    relatedLabId: 'lab-10',
  },
  {
    id: 'm3-s05-q6',
    moduleId: 'm3',
    screenId: 'm3-s05',
    topicCluster: 'Durable Project Context',
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'Which statement best captures how `/init` should be used and when durable context setup (`CLAUDE.md`, rules files, hooks) is NOT warranted?',
    options: [
      {
        id: 'A',
        text: '`/init` generates a starter `CLAUDE.md` by scanning the codebase, which you should validate and refine down to behavior-changing rules; skip durable context setup overhead for quick one-off exploratory tasks you won’t revisit.',
        rationale:
          'Accurately reflects M3 S05 guidance on refining `/init` output and avoiding unnecessary setup overhead on one-off tasks.',
      },
      {
        id: 'B',
        text: '`/init` produces an immutable compliance-ready `CLAUDE.md` that must never be edited manually, and should be run even on disposable one-off scripts.',
        rationale:
          '`/init` output is only a starter baseline that needs validation and pruning, and one-off tasks do not repay durable setup overhead.',
      },
      {
        id: 'C',
        text: '`/init` automatically converts every `CLAUDE.md` rule into a `PreToolUse` hook.',
        rationale:
          '`/init` only drafts a starter `CLAUDE.md`; hooks are configured separately in settings via `/hooks`.',
      },
      {
        id: 'D',
        text: '`/init` installs plugins from the Anthropic marketplace into `.claude/skills/`.',
        rationale:
          'Marketplace plugins are managed with `/plugin`, not `/init`.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Treat `/init` as a draft generator to refine into concise, behavior-changing rules—and reserve durable context infrastructure for repositories you return to across sessions.',
    relatedLabId: 'lab-10',
  },
  {
    id: 'm3-s06-q1',
    moduleId: 'm3',
    screenId: 'm3-s06',
    topicCluster: 'Durable Project Context',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'In the S06 postmortem, a project’s `CLAUDE.md` grew to 847 lines (including 340 lines of historical decisions and 147 lines of archived notes). Despite line 347 explicitly stating `"Do not modify files in /legacy/tokens/"`, Claude edited `/legacy/tokens/store.ts`. What caused the failure, and what is the strongest two-part architectural fix?',
    options: [
      {
        id: 'A',
        text: 'Claude Code truncates `CLAUDE.md` strictly at line 300; move the restriction to line 1 and keep all 847 lines intact.',
        rationale:
          'The failure was attention dilution across 847 lines, not a hard line-300 truncation cutoff—keeping 847 lines still bloats context and dilutes rules.',
      },
      {
        id: 'B',
        text: 'Context dilution across 847 lines reduced the effective weight of the critical rule; trim `CLAUDE.md` to concise session-critical rules (moving path rules to `.claude/rules/` and historical notes to on-demand docs) AND enforce the `/legacy/tokens/` ban deterministically with a `PreToolUse` hook.',
        rationale:
          'Addresses both root causes from S06: eliminate dilution in `CLAUDE.md` and promote non-negotiable constraints from probabilistic instructions to deterministic hooks.',
      },
      {
        id: 'C',
        text: 'Repeat `"Do not modify files in /legacy/tokens/"` in ALL CAPS ten times at the bottom of `CLAUDE.md`.',
        rationale:
          'Shouting in prose still relies on probabilistic model compliance and adds even more tokens to an overgrown file.',
      },
      {
        id: 'D',
        text: 'Switch the session to `acceptEdits` mode so `CLAUDE.md` rules get higher priority.',
        rationale:
          'Permission modes do not alter prompt attention weight on `CLAUDE.md`, and `acceptEdits` would auto-approve edits inside `/legacy/tokens/` even faster.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Every extra line in `CLAUDE.md` dilutes the weight of every other line (files past ~200–300 lines risk rule misses). Keep `CLAUDE.md` lean, offload path rules and reference history, and make any rule you cannot afford to violate a deterministic `PreToolUse` hook.',
    relatedLabId: 'lab-10',
  },
  {
    id: 'm3-s05-q7',
    moduleId: 'm3',
    screenId: 'm3-s05',
    topicCluster: 'Durable Project Context',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'An engineer configures a `PostToolUse` hook matching `Read` that inspects the file path and exits with code 2 if `.env.production` was accessed. During testing, secrets from `.env.production` still appear in Claude’s next response. Why?',
    options: [
      {
        id: 'A',
        text: 'Exit code 2 only works on `Bash` matchers, never on `Read` matchers.',
        rationale:
          'A `PreToolUse` hook matching `Read` CAN block `.env.production` reads with exit code 2.',
      },
      {
        id: 'B',
        text: '`PostToolUse` fires after the tool call has already executed, so it cannot block the read or stop the file contents from returning; blocking requires `PreToolUse`.',
        rationale:
          'By the time `PostToolUse` runs, the `Read` tool has already completed—use `PreToolUse` to prevent execution and `PostToolUse` for side effects like formatting or audit logs.',
      },
      {
        id: 'C',
        text: 'The script should have exited with code 1 instead of code 2.',
        rationale:
          'Code 2 is the blocking exit code for `PreToolUse`, and no exit code on `PostToolUse` can undo an already-completed read.',
      },
      {
        id: 'D',
        text: 'Hooks never run unless the user runs `/hooks enable` at the start of each prompt.',
        rationale:
          'Hooks configured in `settings.json` fire automatically on every matching lifecycle event.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Use `PreToolUse` (exit code 2 + stderr) to block forbidden actions before they occur; reserve `PostToolUse` for post-execution automation such as formatters, tests, and audit logging.',
    relatedLabId: 'lab-11',
  },

  // =========================================================================
  // CLUSTER 3: Packaging Workflows (m3-s08, m3-s09, m3-s10, m3-s11) — 8 Qs
  // =========================================================================
  {
    id: 'm3-native-cp3',
    moduleId: 'm3',
    screenId: 'm3-s09',
    topicCluster: 'Packaging Workflows',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Four teams want to reuse the same `review-checklist` skill across different Anthropic runtimes. Match each runtime deployment scenario to what must be configured for the skill to load and run properly.',
    matchTargets: [
      'Place SKILL.md in .claude/skills with a description matching review requests',
      'Send code-execution & skills beta headers; avoid local file/tool dependencies',
      'Explicitly configure settingSources (TS) / setting_sources (Python)',
      'Define agent API resource listing skill + managed-agents-2026-04-01 header; avoid local files',
    ],
    matchPairs: [
      {
        prompt:
          'A developer wants the skill to load when they ask for a review in the Claude Code terminal.',
        correctTarget: 'Place SKILL.md in .claude/skills with a description matching review requests',
        rationale:
          'Claude Code discovers skills from `.claude/skills/` on the local filesystem and loads them via description match or explicit `/skill-name` invocation.',
      },
      {
        prompt:
          'A service calls the Messages API and wants the skill to run as part of the request.',
        correctTarget:
          'Send code-execution & skills beta headers; avoid local file/tool dependencies',
        rationale:
          'Messages API runs skills inside Anthropic’s code execution container (requiring `code-execution` and `skills` beta headers) with no access to your local machine.',
      },
      {
        prompt:
          'A scheduled headless job uses the Agent SDK and expects the skill from the repo to load.',
        correctTarget: 'Explicitly configure settingSources (TS) / setting_sources (Python)',
        rationale:
          'In the Agent SDK, filesystem settings (`CLAUDE.md`, skills) only load when `settingSources` / `setting_sources` is explicitly configured—never rely on defaults.',
      },
      {
        prompt:
          'A product team wants the same skill to run inside a long-running agent hosted by Anthropic, reachable by an agent ID across sessions.',
        correctTarget:
          'Define agent API resource listing skill + managed-agents-2026-04-01 header; avoid local files',
        rationale:
          'Claude Managed Agents attaches skills on the agent API resource (not at session time), requires `managed-agents-2026-04-01`, and executes inside Anthropic’s managed sandbox.',
      },
    ],
    explanation:
      'A `SKILL.md` file is portable across runtimes, but loading, sandboxing, and beta headers differ sharply across Claude Code, Messages API, Agent SDK, and Claude Managed Agents.',
    relatedLabId: 'lab-12',
  },
  {
    id: 'm3-native-cp4a',
    moduleId: 'm3',
    screenId: 'm3-s11',
    topicCluster: 'Packaging Workflows',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'The `SKILL.md` below works on the author’s laptop, installs cleanly through the internal plugin marketplace, and immediately fails when any teammate runs it. Which is the single defect?',
    codeSnippet: {
      language: 'markdown',
      filename: 'skills/deploy-validate/SKILL.md',
      code: `---
name: deploy-validate
description: Validates a deployment configuration before release.
---

## Steps
1. Run the validation script: /Users/alexmorgan/projects/deploy-utils/validate.sh
2. If the script exits with a non-zero code, report the error to the developer.
3. If validation passes, confirm the deployment configuration is safe to proceed.`,
    },
    options: [
      {
        id: 'A',
        text: 'The skill name does not match the plugin name.',
        rationale:
          'A plugin can bundle multiple skills whose names differ from the plugin name (they are automatically namespaced as `/plugin-name:skill-name`).',
      },
      {
        id: 'B',
        text: 'The description is too short for the model to match.',
        rationale:
          'The description clearly identifies when the skill applies (validating deployment configs before release).',
      },
      {
        id: 'C',
        text: 'The hardcoded absolute path `/Users/alexmorgan/projects/deploy-utils/validate.sh` in step 1.',
        rationale:
          'That path exists only on the author’s machine, so execution fails on every teammate’s machine despite a clean plugin install.',
      },
      {
        id: 'D',
        text: 'Step 2 should report to the user, not the developer.',
        rationale:
          'Word choice between "developer" and "user" has no effect on execution failure.',
      },
    ],
    correctOptionIds: ['C'],
    explanation:
      'Plugin installation only copies files into place; execution resolves every path and environment variable on the target machine. Never hardcode personal absolute paths inside skills or hooks.',
    relatedLabId: 'lab-12',
  },
  {
    id: 'm3-native-cp4b',
    moduleId: 'm3',
    screenId: 'm3-s11',
    topicCluster: 'Packaging Workflows',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'In the broken `deploy-validate` `SKILL.md` above (which currently invokes `/Users/alexmorgan/projects/deploy-utils/validate.sh`), what is the correct portable fix assuming the validation script lives in the shared project repository?',
    options: [
      {
        id: 'A',
        text: 'Reference the script from the project root using `$CLAUDE_PROJECT_DIR`, so it resolves reliably no matter where each teammate cloned the repository.',
        rationale:
          '`$CLAUDE_PROJECT_DIR` anchors project-stored scripts to the repo root across every machine and working subdirectory.',
      },
      {
        id: 'B',
        text: 'Replace the path with another absolute path pointing to a shared corporate network drive.',
        rationale:
          'Mount paths still vary by OS/machine and break offline or CI environments.',
      },
      {
        id: 'C',
        text: 'Replace the path with a home-directory shortcut: `~/projects/deploy-utils/validate.sh`.',
        rationale:
          'Assumes every teammate cloned a separate `deploy-utils` repo into the exact same `~/projects/` folder layout.',
      },
      {
        id: 'D',
        text: 'Remove step 1 so the skill no longer calls an external validation script.',
        rationale:
          'Deleting the validation script eliminates the entire point of the `deploy-validate` workflow.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Use `$CLAUDE_PROJECT_DIR` for scripts stored inside the project repository and `${CLAUDE_PLUGIN_ROOT}` for scripts bundled inside the plugin itself.',
    relatedLabId: 'lab-12',
  },
  {
    id: 'm3-s08-q1',
    moduleId: 'm3',
    screenId: 'm3-s08',
    topicCluster: 'Packaging Workflows',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'A `SKILL.md` placed in `.claude/skills/` triggers reliably when developers run Claude Code interactively, yet when your headless TypeScript/Python CI job invokes the same repository via the Claude Agent SDK, the skill silently does nothing. What is the most likely cause?',
    options: [
      {
        id: 'A',
        text: 'The Agent SDK does not support skills—only the Messages API does.',
        rationale:
          'The Agent SDK runs the same agent loop and supports filesystem skills once configured to load them.',
      },
      {
        id: 'B',
        text: '`settingSources` (TypeScript) / `setting_sources` (Python) was never set explicitly in the SDK configuration, so filesystem sources (`CLAUDE.md` and `.claude/skills/`) were not loaded.',
        rationale:
          'The classic Agent SDK portability trap from M3 S08: never rely on defaults—always set `settingSources` / `setting_sources` explicitly and confirm current defaults at build time.',
      },
      {
        id: 'C',
        text: 'You must rename `SKILL.md` to `CLAUDE.md` for the Agent SDK to recognize it.',
        rationale:
          'The SDK reads the exact same `.claude/skills/` `SKILL.md` files once filesystem `settingSources` are enabled.',
      },
      {
        id: 'D',
        text: 'The Agent SDK requires the `managed-agents-2026-04-01` beta header to read local `.claude/skills/`.',
        rationale:
          '`managed-agents-2026-04-01` is for Anthropic-hosted Claude Managed Agents, not local Agent SDK runs.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'When porting a Claude Code workflow to the Agent SDK, explicitly configure `settingSources` (TS) or `setting_sources` (Python) so the SDK loads project filesystem sources instead of silently skipping them.',
    relatedLabId: 'lab-12',
  },
  {
    id: 'm3-s08-q2',
    moduleId: 'm3',
    screenId: 'm3-s08',
    topicCluster: 'Packaging Workflows',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'A regulated healthcare team wants to run a portable `SKILL.md` on Claude Managed Agents (`managed-agents-2026-04-01`), expects Zero Data Retention (ZDR) and HIPAA BAA coverage on stored sessions, and plans to attach different skills dynamically per session without updating the agent resource. Which two constraints block this design?',
    options: [
      {
        id: 'A',
        text: '(1) Managed Agents stores sessions server-side and is not currently eligible for Zero Data Retention or HIPAA BAA coverage; and (2) skills are attached when defining the agent API resource—not at session time (you must update the agent definition to change available skills).',
        rationale:
          'Matches both exact public-beta constraints documented for Claude Managed Agents in M3 S08.',
      },
      {
        id: 'B',
        text: '(1) Managed Agents only supports `stdio` local scripts; and (2) skills cannot run on Managed Agents unless `settingSources` is passed.',
        rationale:
          'Managed Agents runs inside Anthropic’s provisioned sandbox with no local filesystem discovery step (`settingSources` is for the Agent SDK).',
      },
      {
        id: 'C',
        text: '(1) Managed Agents requires `.claude/commands/` instead of `SKILL.md`; and (2) it only supports Haiku models.',
        rationale:
          'Managed Agents uses `SKILL.md` attached to the API agent resource and lets you select the model in the resource definition.',
      },
      {
        id: 'D',
        text: '(1) Managed Agents blocks all streaming responses; and (2) it forbids MCP servers.',
        rationale:
          'Managed Agents explicitly streams results back and supports naming MCP servers in the agent resource definition.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Before choosing Claude Managed Agents for regulated workloads, check both compliance eligibility (server-side session storage currently excludes ZDR and HIPAA BAA) and lifecycle semantics (skills bind to the agent definition, not individual sessions, and run in Anthropic’s sandbox without local files).',
    relatedLabId: 'lab-12',
  },
  {
    id: 'm3-s08-q3',
    moduleId: 'm3',
    screenId: 'm3-s08',
    topicCluster: 'Packaging Workflows',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Your team wants a `run-tests` procedure packaged inside a plugin named `payments` that should NEVER trigger automatically from conversation context—only when a developer invokes it explicitly. What is the recommended current Claude Code pattern, and how will teammates invoke it?',
    options: [
      {
        id: 'A',
        text: 'Place it in `.claude/commands/run-tests.md` because skills always auto-trigger, and invoke it as `/run-tests`.',
        rationale:
          '`.claude/commands/` is a legacy format; skills are now the recommended format for both automatic and explicit invocation, and plugin commands are namespaced.',
      },
      {
        id: 'B',
        text: 'Author it as a skill (`SKILL.md`) with `disable-model-invocation: true` in the frontmatter; inside plugin `payments`, it is automatically namespaced and invoked as `/payments:run-tests`.',
        rationale:
          'Skills with `disable-model-invocation: true` replace legacy commands for explicit-only entry points, and plugins automatically prefix commands with the plugin name to prevent collisions.',
      },
      {
        id: 'C',
        text: 'Put it in `CLAUDE.md` with `auto_load: false` and invoke it as `@payments/run-tests`.',
        rationale:
          '`CLAUDE.md` loads unconditionally and does not define slash commands.',
      },
      {
        id: 'D',
        text: 'Register it as a `UserPromptSubmit` hook and invoke it as `/hook:run-tests`.',
        rationale:
          'Hooks intercept lifecycle events rather than creating explicit user-invoked slash commands.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Skills are the current standard for both on-demand and explicit procedures (`disable-model-invocation: true` prevents auto-loading). Treat your plugin name as part of the public interface because renaming `payments` renames every `/payments:*` command.',
    relatedLabId: 'lab-12',
  },
  {
    id: 'm3-s08-q4',
    moduleId: 'm3',
    screenId: 'm3-s08',
    topicCluster: 'Packaging Workflows',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'An enterprise admin adds an internal GitHub repository to the managed marketplace allowlist, expecting every developer to receive the marketplace automatically without running `/plugin marketplace add`. Meanwhile, a plugin author assumes their local `.claude/settings.local.json` `deny` rule travels automatically with the plugin. What two mistakes were made?',
    options: [
      {
        id: 'A',
        text: '(1) The managed marketplace allowlist only restricts what users are allowed to add—pair it with `extraKnownMarketplaces` in managed settings to auto-register it for all users; and (2) plugins only carry components explicitly listed in the bundle, so unbundled local `deny` rules or hooks do not transfer.',
        rationale:
          'Accurately identifies both enterprise packaging traps from M3 S08.',
      },
      {
        id: 'B',
        text: '(1) Third-party GitHub marketplaces cannot be added to managed settings at all; and (2) plugins override enterprise managed settings.',
        rationale:
          'Managed settings CAN register third-party GitHub marketplaces via `extraKnownMarketplaces`, and managed scope always takes highest priority over user/project settings.',
      },
      {
        id: 'C',
        text: '(1) Developers must fork the official Anthropic marketplace; and (2) plugins automatically bundle the author’s entire `~/.claude/` directory.',
        rationale:
          'Plugins never auto-bundle local `~/.claude/` rules—omitted guardrails simply vanish on teammates’ machines.',
      },
      {
        id: 'D',
        text: '(1) Only skills—not hooks or MCP servers—can be bundled in a plugin; and (2) `extraKnownMarketplaces` disables the allowlist.',
        rationale:
          'Plugins bundle skills, hooks, subagents, and MCP servers together, and `extraKnownMarketplaces` works alongside the allowlist.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Pair the managed marketplace allowlist with `extraKnownMarketplaces` to push marketplaces organization-wide, and explicitly include any required hooks or guardrails inside the plugin bundle rather than assuming local protections carry over.',
    relatedLabId: 'lab-12',
  },
  {
    id: 'm3-s10-q1',
    moduleId: 'm3',
    screenId: 'm3-s10',
    topicCluster: 'Packaging Workflows',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'In the S10 postmortem, a second skill in a distributed plugin failed mid-run and cost three teammates two hours of debugging because it depended on an undocumented `DEPLOY_TOKEN` variable from the author’s shell profile. How should portable plugins reference scripts AND handle required environment variables?',
    options: [
      {
        id: 'A',
        text: 'Use `$CLAUDE_PROJECT_DIR` for scripts stored in the project repo and `${CLAUDE_PLUGIN_ROOT}` for scripts bundled inside the plugin itself; document every required env var, validate it at install/start time so missing values fail immediately, and test install on a clean machine.',
        rationale:
          'Captures the exact dual-variable distinction (`$CLAUDE_PROJECT_DIR` vs `${CLAUDE_PLUGIN_ROOT}`), install-time validation, and clean-machine verification from S10.',
      },
      {
        id: 'B',
        text: 'Hardcode `DEPLOY_TOKEN` inside `SKILL.md` so teammates never hit a missing-variable error, and reference all scripts with `../` relative paths.',
        rationale:
          'Hardcoding tokens leaks secrets across every clone/install, and bare `../` paths break depending on which directory a session starts in.',
      },
      {
        id: 'C',
        text: 'Always use `${CLAUDE_PLUGIN_ROOT}` for both project scripts and plugin scripts, and skip documenting environment variables for security.',
        rationale:
          '`${CLAUDE_PLUGIN_ROOT}` points to the plugin directory, not the user’s project root (`$CLAUDE_PROJECT_DIR`), and undocumented env vars cause hours of mid-run debugging.',
      },
      {
        id: 'D',
        text: 'Rely on successful marketplace installation as proof that execution paths and environment variables are valid.',
        rationale:
          'Installation only copies files into place; execution resolves paths and env vars against the target machine.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Installation proves packaging succeeded, not execution. Use `$CLAUDE_PROJECT_DIR` for repo assets, `${CLAUDE_PLUGIN_ROOT}` for plugin-bundled assets, document and validate required env vars up front, and test on a clean machine before release.',
    relatedLabId: 'lab-12',
  },

  // =========================================================================
  // CLUSTER 4: MCP Servers (m3-s12, m3-s13, m3-s14) — 9 Qs
  // =========================================================================
  {
    id: 'm3-native-cp5',
    moduleId: 'm3',
    screenId: 'm3-s14',
    topicCluster: 'MCP Servers',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Match each MCP deployment scenario to the correct combination of transport and configuration scope.',
    matchTargets: [
      'stdio + Local',
      'HTTP + Project (.mcp.json)',
      'stdio or HTTP + Local',
      'HTTP + Enterprise (managed settings)',
    ],
    matchPairs: [
      {
        prompt: 'A local SQLite query tool you use only on your development machine.',
        correctTarget: 'stdio + Local',
        rationale:
          'Runs as a personal local subprocess (`stdio`) scoped only to this machine/project (`Local` in `~/.claude.json`).',
      },
      {
        prompt:
          'A code search service hosted on your company’s infrastructure that the whole engineering team should access.',
        correctTarget: 'HTTP + Project (.mcp.json)',
        rationale:
          'Remotely hosted team servers use `HTTP` transport and travel with the repository via committed `.mcp.json` (`Project` scope).',
      },
      {
        prompt:
          'An experimental web-scraping server you are testing this week against one specific repository, not ready to share.',
        correctTarget: 'stdio or HTTP + Local',
        rationale:
          'Unshared single-project experiments stay in `Local` scope using whichever transport (`stdio` or `HTTP`) matches where the prototype runs.',
      },
      {
        prompt:
          'A security-scanning server your organization’s IT team needs deployed to every developer’s Claude Code installation.',
        correctTarget: 'HTTP + Enterprise (managed settings)',
        rationale:
          'Organization-wide centrally locked remote services use `HTTP` transport deployed via `Enterprise` managed settings.',
      },
    ],
    explanation:
      'Choose transport based on where the server runs (`stdio` local subprocess vs `HTTP` remote) before selecting scope (`Local`, `User`, `Project`, or `Enterprise`) based on who should load it.',
    relatedLabId: 'lab-13',
  },
  {
    id: 'm3-s12-q1',
    moduleId: 'm3',
    screenId: 'm3-s12',
    topicCluster: 'MCP Servers',
    difficulty: 'foundational',
    format: 'single-choice',
    prompt:
      'An MCP server can expose three primitives: **tools**, **resources**, and **prompts**. When should you reach for a **resource** (direct or templated) rather than a **tool**?',
    options: [
      {
        id: 'A',
        text: 'When you want read-only known data fetched by fixed or parameterized address and injected directly into context from the start of a turn (cheaper and more predictable than a model-initiated tool call), after verifying your MCP client supports resource injection.',
        rationale:
          'Precisely distinguishes direct/templated MCP resources from model-called tools—including the client-support caveat from M3 S12.',
      },
      {
        id: 'B',
        text: 'When the model needs to perform write mutations like creating a GitHub pull request or deleting a database record.',
        rationale:
          'Resources are strictly read-only; state-changing actions belong in MCP tools.',
      },
      {
        id: 'C',
        text: 'When you want to distribute a vetted reusable instruction template that users invoke by name for consistent output quality.',
        rationale:
          'That describes an MCP **prompt**, not a resource.',
      },
      {
        id: 'D',
        text: 'Whenever you want to bypass OAuth and embed credentials directly in `.mcp.json`.',
        rationale:
          'Resources have nothing to do with bypassing authentication or storing secrets.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'MCP separates actions (`tools`), read-only addressable context data (`resources`, direct or templated), and centrally maintained instruction templates (`prompts`). Always verify client support before relying on resources.',
    relatedLabId: 'lab-13',
  },
  {
    id: 'm3-s12-q2',
    moduleId: 'm3',
    screenId: 'm3-s12',
    topicCluster: 'MCP Servers',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'A developer commits an `npx`-launched `stdio` MCP server into `.mcp.json` thinking teammates will share one central server process over the network. A second developer suggests building a brand-new shared remote MCP server using `SSE` transport. What are the two architectural corrections?',
    options: [
      {
        id: 'A',
        text: '(1) A `stdio` entry in `.mcp.json` spawns a separate local subprocess on every teammate’s machine (requiring Node locally) rather than sharing a hosted process—shared remote servers need `HTTP`; and (2) `SSE` is a legacy transport superseded by `HTTP` and not recommended for new servers.',
        rationale:
          'Correctly explains both the `stdio`-in-`.mcp.json` subprocess reality and `HTTP` superseding legacy `SSE`.',
      },
      {
        id: 'B',
        text: '(1) `.mcp.json` rejects `stdio` entries at parse time; and (2) `SSE` is the recommended modern transport for all hosted remote MCP servers.',
        rationale:
          'Project-scoped `.mcp.json` CAN store a `stdio` launch command (every clone spawns locally), and `HTTP`—not `SSE`—is the recommended remote transport.',
      },
      {
        id: 'C',
        text: '(1) `stdio` automatically upgrades to `HTTP` once committed to Git; and (2) `SSE` is required for OAuth flows.',
        rationale:
          'Transport never auto-upgrades on commit, and standard `HTTP` transport supports OAuth.',
      },
      {
        id: 'D',
        text: '(1) `HTTP` only works in Enterprise managed settings; and (2) `stdio` is the right transport for multi-developer hosted databases.',
        rationale:
          '`HTTP` works across local, project, user, and enterprise scopes, while `stdio` only communicates with a local subprocess on the same machine.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Match transport to execution location first: `stdio` always runs locally as a subprocess on the client machine; `HTTP` is the recommended transport for remote/shared servers (superseding legacy `SSE`).',
    relatedLabId: 'lab-13',
  },
  {
    id: 'm3-s12-q3',
    moduleId: 'm3',
    screenId: 'm3-s12',
    topicCluster: 'MCP Servers',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'You connect a GitHub MCP server exposing 40 tools. You want `mcp__github__create_issue` auto-approved, destructive repo-deletion tools blocked, and 30 irrelevant tools hidden completely from the model’s context window in your API integration. How do Claude Code permission rules and the API MCP connector’s `mcp_toolset` `enabled` flag work together?',
    options: [
      {
        id: 'A',
        text: 'Permission rules (`mcp__server__tool`) govern whether an exposed tool may run (with per-tool `deny` overriding a server-wide `allow`), while `mcp_toolset`’s per-tool `enabled` flag controls whether the model sees the tool at all (reducing context cost and surface area).',
        rationale:
          'Accurately separates governance (`mcp__server__tool` allow/deny rules) from visibility/context-cost control (`mcp_toolset` `enabled` flag).',
      },
      {
        id: 'B',
        text: 'Permission rules can only target an entire MCP server, never individual tools—so only `mcp_toolset` can restrict write tools.',
        rationale:
          'Claude Code permission rules explicitly support per-tool targeting via `mcp__server__tool` syntax.',
      },
      {
        id: 'C',
        text: 'Setting `allow` on the whole GitHub server overrides a `deny` rule on `mcp__github__delete_repository`.',
        rationale:
          'A `deny` rule on an individual MCP tool always overrides a broader `allow` rule on the server.',
      },
      {
        id: 'D',
        text: 'Setting `enabled: false` on a tool in `mcp_toolset` still injects its full JSON schema into context but prompts the user before running.',
        rationale:
          '`enabled: false` prevents the model from seeing the tool at all—that is why it is a context-cost and scope control.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Combine both controls: `mcp_toolset` `enabled` flags shrink what the model sees (context cost & scope), while `mcp__server__tool` allow/deny rules govern what exposed tools can run (with per-tool `deny` beating server-wide `allow`).',
    relatedLabId: 'lab-13',
  },
  {
    id: 'm3-s12-q4',
    moduleId: 'm3',
    screenId: 'm3-s12',
    topicCluster: 'MCP Servers',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'How does Claude Code manage the context-window cost of MCP tool definitions by default when multiple servers are connected, and why should you still avoid connecting unused servers?',
    options: [
      {
        id: 'A',
        text: 'Claude Code loads every connected MCP server’s full tool schemas upfront on every turn, with no deferral mechanism.',
        rationale:
          'By default, Claude Code DEFERS MCP tool definitions rather than loading all of them upfront.',
      },
      {
        id: 'B',
        text: 'By default Claude Code defers MCP tool definitions and uses an on-demand search step to load only the tools a task calls for (an opt-in mode loads upfront when under ~10% of the context window); still, connecting unneeded servers bloats the discovery pool and raises per-request overhead.',
        rationale:
          'Captures both default deferred tool discovery, the ~10% opt-in upfront threshold, and why lean server selection still matters.',
      },
      {
        id: 'C',
        text: 'MCP tool definitions are processed outside the context window and consume zero tokens.',
        rationale:
          'Every loaded tool definition consumes context window tokens and billed input tokens.',
      },
      {
        id: 'D',
        text: 'Claude Code automatically disconnects any MCP server not called within 5 minutes.',
        rationale:
          '5 minutes is the default prompt-cache TTL, not an MCP auto-disconnect timer.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Deferred MCP tool loading (a built-in form of agentic search) keeps most unused tool schemas out of context, while an opt-in mode preloads definitions fitting within ~10% of the window. Even with deferral, connect only the servers your task needs.',
    relatedLabId: 'lab-13',
  },
  {
    id: 'm3-s12-q5',
    moduleId: 'm3',
    screenId: 'm3-s12',
    topicCluster: 'MCP Servers',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'An agentic Messages API workflow has 14,000 tokens of static tool definitions and system instructions, marks a single `cache_control: {"type": "ephemeral"}` breakpoint at the end of the system prompt, puts a per-request ISO timestamp at line 1 of the system prompt, and pauses 9 minutes between agent steps. Why are cache reads consistently 0%?',
    options: [
      {
        id: 'A',
        text: 'Two separate bugs defeat caching: (1) putting a changing timestamp before the cache breakpoint invalidates the exact-match prefix on every call (move dynamic data into messages, since processing order is `tools -> system -> messages`), and (2) the default 5-minute TTL expires during the 9-minute gap—set `ttl: "1h"` on the breakpoint.',
        rationale:
          'Correctly diagnoses both exact-prefix invalidation and the 5-minute vs `1h` TTL expiration taught in M3 S12.',
      },
      {
        id: 'B',
        text: 'Prompt caching requires enabling a global `enable_prompt_cache: true` flag on the account and only works for prompts under 1,024 tokens.',
        rationale:
          'There is no global caching toggle (you mark up to 4 explicit breakpoints), and 1,024 tokens is the MINIMUM threshold—short prompts below 1,024 tokens are NOT cached.',
      },
      {
        id: 'C',
        text: 'Messages are processed before tools and system prompts, so a system-prompt breakpoint never caches tools.',
        rationale:
          'The fixed processing order is `tools -> system prompt -> messages`, so a breakpoint at the end of the system prompt caches tools AND the system prompt.',
      },
      {
        id: 'D',
        text: 'Tool definitions cannot be cached on the Messages API—only user messages can carry `cache_control`.',
        rationale:
          'Large static tool definitions and system prompts are the single strongest candidates for prompt caching.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Prompt caching requires exact prefix matches in `tools -> system -> messages` order, exceeds the 1,024-token minimum threshold, supports up to 4 explicit `cache_control: {"type": "ephemeral"}` breakpoints, and defaults to a 5-minute TTL (extendable to `ttl: "1h"` for longer gaps between agent steps).',
    relatedLabId: 'lab-13',
  },
  {
    id: 'm3-s12-q6',
    moduleId: 'm3',
    screenId: 'm3-s12',
    topicCluster: 'MCP Servers',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'How do **Classical RAG** and **Agentic Search** differ, and why does renaming a knowledge-base document from `notes_final_v3.pdf` to `Q3 refund policy, updated August 2024.pdf` materially improve answer accuracy?',
    options: [
      {
        id: 'A',
        text: 'Classical RAG pre-chunks and embeds documents into a searchable index upfront, whereas Agentic Search skips upfront indexing and lets the model search/fetch live at request time; both keep per-request cost flat as the corpus grows, and because the model can only reason over retrieved slices, descriptive filenames and grouping directly improve recall.',
        rationale:
          'Synthesizes the exact timing difference and the two core retrieval properties (flat scaling + garbage-in-retrieval recall limits) from M3 S12.',
      },
      {
        id: 'B',
        text: 'Classical RAG loads every document into the context window upfront, whereas Agentic Search fine-tunes model weights nightly.',
        rationale:
          'Neither loads the entire library into context nor fine-tunes weights; both retrieve only a relevant slice at request time.',
      },
      {
        id: 'C',
        text: 'Agentic Search costs linearly more tokens per query as the document library grows to thousands of files, whereas Classical RAG does not.',
        rationale:
          'A key property of retrieval is that per-request context stays roughly flat as the library scales because only the relevant slice enters context.',
      },
      {
        id: 'D',
        text: 'Filenames only affect Classical RAG embeddings and have no impact on Agentic Search.',
        rationale:
          'Agentic search relies heavily on filenames, titles, and folder organization when deciding which files to open and read.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Both Classical RAG (upfront embeddings/index) and Agentic Search (on-demand discovery, as used by Claude Code MCP tool search and Claude.ai Projects) scale flatly with corpus size—and both fail if poor naming or organization hides the right document.',
    relatedLabId: 'lab-13',
  },
  {
    id: 'm3-s12-q7',
    moduleId: 'm3',
    screenId: 'm3-s12',
    topicCluster: 'MCP Servers',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'You want (1) a personal local database utility available across EVERY repo you open on your laptop (unshared with teammates), and (2) the remote GitHub MCP server shared across your team for one repo. Which scopes and authentication mechanics apply?',
    options: [
      {
        id: 'A',
        text: 'Use `Local` scope for the cross-project personal tool and `User` scope for the shared GitHub server with OAuth browser sign-in.',
        rationale:
          'Reversed scopes and wrong GitHub auth: `Local` is per-project personal (`~/.claude.json` under the project path), `User` is cross-project personal, and GitHub MCP uses a PAT Bearer header via env var (Linear uses OAuth).',
      },
      {
        id: 'B',
        text: 'Use `User` scope for the cross-project personal utility, and `HTTP` + `Project` scope (`.mcp.json`) for the GitHub MCP server authenticating with a Personal Access Token passed as a Bearer header via an environment variable reference (contrasting with Linear MCP’s browser-based OAuth flow).',
        rationale:
          'Accurately differentiates `User` vs `Local` vs `Project` scopes and GitHub PAT Bearer env-var auth vs Linear OAuth.',
      },
      {
        id: 'C',
        text: 'Use `Project` scope for both servers and paste your GitHub PAT directly into `.mcp.json` so teammates don’t have to generate tokens.',
        rationale:
          'Sharing a personal tool in `.mcp.json` pollutes the team repo, and committing an inline PAT leaks credentials into Git history.',
      },
      {
        id: 'D',
        text: 'Use `Enterprise` scope for the personal database tool and `stdio` + `Project` scope for the GitHub MCP server.',
        rationale:
          'Enterprise scope pushes to the entire org, and GitHub MCP is a remotely hosted `HTTP` server.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Remember the four MCP scopes: `Local` (one project, personal), `User` (all projects, personal), `Project` (`.mcp.json`, shared with repo clones), and `Enterprise` (admin-pushed org-wide). GitHub MCP authenticates via an env-referenced PAT Bearer header, whereas user-identity SaaS servers like Linear use OAuth.',
    relatedLabId: 'lab-13',
  },
  {
    id: 'm3-s13-q1',
    moduleId: 'm3',
    screenId: 'm3-s13',
    topicCluster: 'MCP Servers',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'In the S13 postmortem, a developer committed `Authorization: Bearer sk-abc123...` inline in `.mcp.json`. After teammates and CI cloned the repo, the developer replaced the key with `${WAREHOUSE_MCP_TOKEN}` in a follow-up commit and marked the incident closed. Why is the incident NOT closed, and what two-layer control prevents Claude Code from repeating this mistake?',
    codeSnippet: {
      language: 'json',
      filename: '.mcp.json (fixed reference)',
      code: `{
  "type": "http",
  "url": "https://warehouse.internal/mcp",
  "headers": {
    "Authorization": "Bearer \${WAREHOUSE_MCP_TOKEN}"
  }
}`,
    },
    options: [
      {
        id: 'A',
        text: 'Overwriting `.mcp.json` in a new commit leaves the key exposed in Git commit history and every clone—it must be treated as compromised and rotated immediately. Prevent recurrence with (1) a `CLAUDE.md` rule stating no inline credentials in `.mcp.json` AND (2) a `PreToolUse` hook that inspects writes/edits to `.mcp.json` and exits with code 2 if an inline secret pattern is detected.',
        rationale:
          'Captures both Git-history compromise (requiring mandatory rotation) and the exact two-layer defense (probabilistic intent in `CLAUDE.md` + deterministic enforcement via `PreToolUse` hook).',
      },
      {
        id: 'B',
        text: 'Pushing a second commit deletes the credential from Git history automatically, so only a `CLAUDE.md` note is needed going forward.',
        rationale:
          'A follow-up commit only changes the latest snapshot; the leaked value remains in commit history and all existing clones.',
      },
      {
        id: 'C',
        text: 'Adding `.mcp.json` to `.gitignore` removes the key from teammates’ clones and avoids having to rotate the key.',
        rationale:
          '`.gitignore` does not purge tracked history or revoke an exposed key, and ignoring `.mcp.json` breaks project-scoped sharing.',
      },
      {
        id: 'D',
        text: 'A `PostToolUse` hook alerting on `.mcp.json` edits prevents the secret from ever being written to disk.',
        rationale:
          '`PostToolUse` runs after the file has already been written; blocking writes before they land requires `PreToolUse`.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Any credential committed inline to version control is permanently exposed in history and must be rotated immediately. Combine a `CLAUDE.md` convention with a deterministic `PreToolUse` hook scanning `.mcp.json` edits to stop inline secrets before they touch disk.',
    relatedLabId: 'lab-13',
  },

  // =========================================================================
  // CLUSTER 5: Enterprise Integration & Modernization (m3-s15, m3-s16, m3-s17) — 6 Qs
  // =========================================================================
  {
    id: 'm3-native-cp6',
    moduleId: 'm3',
    screenId: 'm3-s17',
    topicCluster: 'Enterprise Integration',
    isNativeCourseItem: true,
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'Diagnose the authentication failure from the Jenkins CI connection trace below and select the targeted fix that resolves both the `401 Unauthorized` failure and the underlying enterprise credential-storage defect.',
    codeSnippet: {
      language: 'text',
      filename: 'jenkins-ci-trace.log',
      code: `[MCP Client] Connecting to https://data-api.internal/mcp ...
[MCP Client] GET /auth/token, 401 Unauthorized
[MCP Client] Reading credential from: /home/jenkins/.config/mcp-credentials.json
[MCP Client] Credential value: WAREHOUSE_TOKEN= sk-****[redacted]
[MCP Client] Retrying with credential, 401 Unauthorized
[MCP Client] Connection failed after 3 attempts`,
    },
    options: [
      {
        id: 'A',
        text: 'Fix A: Rotate the API key and update `/home/jenkins/.config/mcp-credentials.json` with the new value.',
        rationale:
          'Rotating the key fixes the 401 temporarily, but writing the new service key back into a static JSON file on disk violates enterprise secret-handling practice for CI runners.',
      },
      {
        id: 'B',
        text: 'Fix B: Rotate the rejected key, move the credential out of the file and inject it as an environment variable in the CI pipeline runner configuration, and update the MCP configuration to reference the variable.',
        rationale:
          'Fixes both the invalid/expired service credential (rotation) and the improper on-disk credential file (CI secret injection via environment variable referenced by name).',
      },
      {
        id: 'C',
        text: 'Fix C: Switch from API key authentication to browser-based OAuth for this headless Jenkins CI service.',
        rationale:
          'OAuth is for remote services tied to interactive user identity; an automated CI pipeline using a service identity authenticates via an env-injected API key.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'For remote internal services authenticated with a service identity in CI, never persist keys in on-disk config files—rotate compromised or rejected keys and inject them at runtime as pipeline secrets referenced by variable name.',
    relatedLabId: 'lab-14',
  },
  {
    id: 'm3-s16-q1',
    moduleId: 'm3',
    screenId: 'm3-s16',
    topicCluster: 'Enterprise Integration',
    difficulty: 'production-edge',
    format: 'single-choice',
    prompt:
      'In the S16 postmortem, an OAuth-authenticated MCP integration passed every test on `staging.mycompany.com`, yet on cutover to `production.mycompany.com` every sign-in attempt hit a redirect URI mismatch and looped back to the sign-in screen. What TWO issues does an enterprise security reviewer flag?',
    options: [
      {
        id: 'A',
        text: '(1) OAuth redirect URIs are registered per host, so `production.mycompany.com` was missing from the provider’s allowed redirect list; and (2) regulated enterprise customers typically require separate OAuth app registrations per environment rather than sharing the staging app registration with production.',
        rationale:
          'Captures both the immediate per-host redirect URI mismatch AND the second security-policy finding from the S16 review transcript.',
      },
      {
        id: 'B',
        text: '(1) OAuth cannot run over `HTTP` MCP transport in production; and (2) developers must embed the OAuth client secret inline inside `.mcp.json`.',
        rationale:
          'OAuth runs natively over remote `HTTP` MCP servers, and secrets must never be embedded inline in `.mcp.json`.',
      },
      {
        id: 'C',
        text: '(1) The MCP server forgot to switch to `stdio` for production; and (2) `staging.mycompany.com` should use a wildcard `*` redirect URI across all environments.',
        rationale:
          'Remote production SaaS servers use `HTTP`, and sharing or wildcarding redirect URIs across staging and production fails enterprise security review.',
      },
      {
        id: 'D',
        text: '(1) Claude Code cached the staging token in `CLAUDE.md`; and (2) OAuth tokens must be copied by hand into `.claude/settings.json`.',
        rationale:
          'OAuth tokens are never stored in `CLAUDE.md` or copied by hand—the client stores issued tokens automatically after the browser sign-in flow.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'A working staging OAuth test never guarantees production is registered. Add per-environment OAuth app registration and host-specific redirect URI verification directly to your deployment checklist.',
    relatedLabId: 'lab-14',
  },
  {
    id: 'm3-s15-q1',
    moduleId: 'm3',
    screenId: 'm3-s15',
    topicCluster: 'Enterprise Integration',
    difficulty: 'applied',
    format: 'match-pairs',
    prompt:
      'Match each enterprise service type to its recommended authentication mechanism and security boundary.',
    matchTargets: [
      'OAuth (401-triggered browser sign-in flow; client stores issued token)',
      'API key in environment variable / CI runner secret (never in config file)',
      'stdio transport with OS file-system permissions + settings deny rules',
    ],
    matchPairs: [
      {
        prompt:
          'Remote cloud or SaaS tool (e.g., Linear) where authorization is tied to individual user identity.',
        correctTarget: 'OAuth (401-triggered browser sign-in flow; client stores issued token)',
        rationale:
          'The MCP server returns `401 Unauthorized` to trigger a browser sign-in flow tied to the individual user, with no manually copied secret.',
      },
      {
        prompt:
          'Remote internal API or Agent SDK CI pipeline acting under a non-human service account identity.',
        correctTarget: 'API key in environment variable / CI runner secret (never in config file)',
        rationale:
          'Service-account credentials live in runtime environment variables or a secret store injected by the runner—never committed to config.',
      },
      {
        prompt:
          'Local file-system tooling or local database running directly on the developer’s machine.',
        correctTarget: 'stdio transport with OS file-system permissions + settings deny rules',
        rationale:
          'No network authentication is needed; OS file-system permissions form the boundary and `deny` rules in managed settings provide governance.',
      },
    ],
    explanation:
      'Choose authentication by identity model and execution boundary: OAuth for user-identity remote services, runtime-injected API keys for service identities, and OS permissions + deny rules for local `stdio` servers.',
    relatedLabId: 'lab-14',
  },
  {
    id: 'm3-s15-q2',
    moduleId: 'm3',
    screenId: 'm3-s15',
    topicCluster: 'Enterprise Integration',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'In M3 S15’s three-practice secret lifecycle (separation, storage, rotation), when should you use a **managed secret store** instead of a plain **environment variable**, and which two habits prevent rotation from causing multi-hour outages like the S13 incident?',
    options: [
      {
        id: 'A',
        text: 'Use an environment variable for local/short-lived single-machine or single-pipeline secrets, and a managed secret store when credentials are shared across services/people or must be read-audited and rotated centrally. Keep rotation cheap by (1) scoping each credential to least privilege and (2) recording which services consume each credential.',
        rationale:
          'Accurately reflects M3 S15’s storage choice criteria and the two operational habits that prevent surprise downstream breakages during rotation.',
      },
      {
        id: 'B',
        text: 'Use a secret store only for personal laptops and commit shared service keys as environment variables inside `.mcp.json`; avoid scoping keys narrowly so one master key serves every microservice.',
        rationale:
          'Reverses env var vs secret store guidance, and sharing one over-privileged master key maximizes blast radius and breaks multiple services on rotation.',
      },
      {
        id: 'C',
        text: 'Never rotate credentials stored in a secret store because the secret store encrypts them at rest.',
        rationale:
          'Credentials must still be rotated on a schedule and immediately after any suspected exposure.',
      },
      {
        id: 'D',
        text: 'Store credentials inside `CLAUDE.md` when multiple teammates need them so Claude can rotate them automatically.',
        rationale:
          'Secrets must never live in committed project files like `CLAUDE.md` or `.mcp.json`.',
      },
    ],
    correctOptionIds: ['A'],
    explanation:
      'Separation keeps secrets out of files, env vars vs secret stores match local vs shared/audited lifecycles, and least-privilege scoping plus a consumer inventory allow clean rotation without breaking hidden dependencies.',
    relatedLabId: 'lab-14',
  },
  {
    id: 'm3-s15-q3',
    moduleId: 'm3',
    screenId: 'm3-s15',
    topicCluster: 'Enterprise Integration',
    difficulty: 'production-edge',
    format: 'multi-choice',
    prompt:
      'A regulated healthcare customer’s compliance team asks three questions beyond "does auth work?": (1) How do we lock MCP auth config so developers cannot alter it during an audit window? (2) How do we guarantee every tool call and its parameters are logged? (3) How do we prove where data is processed? Select the THREE controls that answer these requirements.',
    options: [
      {
        id: 'A',
        text: 'Enterprise managed settings (`managed-settings.json`) locking the server and auth configuration so user/project files cannot override it.',
        rationale:
          'Answers configuration control: centrally locked enterprise deployment prevents developer drift during audit windows.',
      },
      {
        id: 'B',
        text: 'A `PostToolUse` audit hook that deterministically records every tool call and its parameters to an audit store.',
        rationale:
          'Answers compliance logging: fires on every tool call independent of what the model chooses to do.',
      },
      {
        id: 'C',
        text: 'A regional HTTP MCP server endpoint paired with a platform deployment pinned to that compliance region.',
        rationale:
          'Answers data residency: gives compliance reviewers a verifiable boundary for where processing occurs.',
      },
      {
        id: 'D',
        text: 'A bold instruction in `CLAUDE.md` telling Claude to remember to append every tool call to `audit.log`.',
        rationale:
          'Probabilistic instructions in `CLAUDE.md` can be skipped or diluted and will fail a regulated compliance audit.',
      },
      {
        id: 'E',
        text: 'Putting authentication rules in `.claude/settings.local.json` so each developer can customize settings quickly.',
        rationale:
          '`.claude/settings.local.json` is personal, git-ignored, and the opposite of an auditable org-wide configuration lock.',
      },
    ],
    correctOptionIds: ['A', 'B', 'C'],
    explanation:
      'Regulated deployments layer three deterministic controls onto working authentication: Enterprise managed settings (config lock), `PostToolUse` hooks (unskippable audit log), and regional endpoints + region-pinned platform deployments (data residency).',
    relatedLabId: 'lab-14',
  },
  {
    id: 'm3-s15-q4',
    moduleId: 'm3',
    screenId: 'm3-s15',
    topicCluster: 'Enterprise Integration',
    difficulty: 'applied',
    format: 'single-choice',
    prompt:
      'You are scoping a high-risk legacy code modernization using Claude Code across an unfamiliar codebase with heavy downstream dependencies. Which combination properly applies Module 3’s controls and scoping discipline BEFORE the first edit executes?',
    options: [
      {
        id: 'A',
        text: 'Start in `bypassPermissions` so Claude modernizes all modules in one pass, and add audit hooks only after the PR merges.',
        rationale:
          'High blast radius and low reversibility make `bypassPermissions` catastrophic, and post-merge hooks capture zero audit trail of the modernization.',
      },
      {
        id: 'B',
        text: 'Scope blast radius, audit requirements, and phase approvers up front; hold Claude in `plan` mode during exploration to review proposed edits before any write; enforce protected paths with `PreToolUse` hooks; log every call via `PostToolUse`; and put target modernization conventions in `CLAUDE.md` so Claude does not drift back to legacy patterns.',
        rationale:
          'Unites all three scoping questions (blast radius, audit trail, phase approvers) with `plan` mode, `PreToolUse`/`PostToolUse` hooks, and target-pattern `CLAUDE.md`.',
      },
      {
        id: 'C',
        text: 'Delegate the entire rewrite to the built-in `Explore` subagent so it edits files faster without reading `CLAUDE.md`.',
        rationale:
          '`Explore` skips `CLAUDE.md` (causing drift back to legacy conventions) and is meant for fast read-only research, not governed refactors.',
      },
      {
        id: 'D',
        text: 'Skip `CLAUDE.md` entirely so Claude infers the target style from the legacy files already in the repository.',
        rationale:
          'Without target conventions in `CLAUDE.md`, Claude naturally drifts toward the legacy patterns it reads in surrounding code.',
      },
    ],
    correctOptionIds: ['B'],
    explanation:
      'Responsible scoping for high-risk modernization answers three questions up front—blast radius, auditability, and phase-gate approvers—then enforces them with `plan` mode, `PreToolUse`/`PostToolUse` hooks, and target conventions in `CLAUDE.md`.',
    relatedLabId: 'lab-14',
  },

  // =========================================================================
  // CUMULATIVE INTEGRATION TASK (m3-s18, m3-s19) — 2 Native Synthesis Items
  // =========================================================================
  {
    id: 'm3-native-cum1',
    moduleId: 'm3',
    screenId: 'm3-s18',
    topicCluster: 'Cumulative Integration Task',
    isNativeCourseItem: true,
    difficulty: 'production-edge',
    format: 'match-pairs',
    prompt:
      'Cumulative 3-File Bug Hunt (S18): The integration below has three planted bugs—one in the Claude Code configuration layer, one in the skill/packaging layer, and one in the MCP authentication layer. Match each file to its exact defect and runtime failure.',
    codeSnippet: {
      language: 'text',
      filename: '3-file-integration-audit',
      code: `=== File 1: .claude/settings.json ===
{
  "permissions": {
    "defaultMode": "bypassPermissions",
    "deny": ["Read(.env.production)"]
  }
}

=== File 2: .claude/skills/migration-validate/SKILL.md ===
---
name: migration-validate
description: Validates migration scripts before they run against production.
---
## Steps
1. Run: /Users/priya/scripts/validate-migration.sh
2. Report validation results.

=== File 3: .mcp.json ===
{
  "mcpServers": {
    "data-warehouse": {
      "type": "http",
      "url": "https://warehouse.internal/mcp",
      "headers": {
        "Authorization": "Bearer sk-prod-warehouse-abc123"
      }
    }
  }
}`,
    },
    matchTargets: [
      'bypassPermissions strips all confirmation prompts & protected-path guards on a prod workstation (deny rule itself is valid)',
      'Hardcoded author path /Users/priya/... breaks on every teammate machine after cloning',
      'Inline API key in Authorization header leaks into Git history and must be treated as compromised',
      'HTTP transport is invalid in .mcp.json and must be replaced with stdio',
    ],
    matchPairs: [
      {
        prompt: 'File 1: `.claude/settings.json`',
        correctTarget:
          'bypassPermissions strips all confirmation prompts & protected-path guards on a prod workstation (deny rule itself is valid)',
        rationale:
          'The `deny` rule for `Read(.env.production)` is correct; setting `defaultMode` to `bypassPermissions` removes every safety prompt on a live workstation.',
      },
      {
        prompt: 'File 2: `.claude/skills/migration-validate/SKILL.md`',
        correctTarget:
          'Hardcoded author path /Users/priya/... breaks on every teammate machine after cloning',
        rationale:
          'An absolute path into `/Users/priya/` exists only on the author’s laptop and fails at execution time for every teammate.',
      },
      {
        prompt: 'File 3: `.mcp.json`',
        correctTarget:
          'Inline API key in Authorization header leaks into Git history and must be treated as compromised',
        rationale:
          'Committing `sk-prod-warehouse-abc123` inline puts the key into repository history permanently; overwriting it later does not remove exposure.',
      },
    ],
    explanation:
      'Production-ready Claude Code integrations must hold across all three layers simultaneously: safe permission mode + deny rules, machine-portable skill paths, and environment-referenced MCP credentials.',
    relatedLabId: 'lab-14',
  },
  {
    id: 'm3-native-cum2',
    moduleId: 'm3',
    screenId: 'm3-s19',
    topicCluster: 'Cumulative Integration Task',
    isNativeCourseItem: true,
    difficulty: 'production-edge',
    format: 'fill-blank-code',
    prompt:
      'Cumulative Assembly (S19): Repair all three files from the S18 bug hunt so the configuration is safe on a production migration workstation, portable across every teammate clone, and free of committed secrets.',
    codeSnippet: {
      language: 'text',
      filename: '3-file-repaired-assembly',
      code: `=== File 1: .claude/settings.json ===
{
  "permissions": {
    "defaultMode": "___BLANK_1___",
    "deny": ["Read(.env.production)"]
  }
}

=== File 2: .claude/skills/migration-validate/SKILL.md ===
---
name: migration-validate
description: Validates migration scripts before they run against production.
---
## Steps
1. Run: ___BLANK_2___
2. Report validation results.

=== File 3: .mcp.json ===
{
  "mcpServers": {
    "data-warehouse": {
      "type": "http",
      "url": "https://warehouse.internal/mcp",
      "headers": {
        "Authorization": "___BLANK_3___"
      }
    }
  }
}`,
    },
    codeBlanks: [
      {
        id: 'mode',
        label: 'Blank 1: Safe permission mode for File 1 (.claude/settings.json)',
        options: ['acceptEdits', 'bypassPermissions', 'dontAsk', 'plan'],
        correctOption: 'acceptEdits',
        rationale:
          '`acceptEdits` auto-approves file edits and common filesystem commands while gating arbitrary scripts and protected paths—paired with the `.env.production` deny rule.',
      },
      {
        id: 'skillPath',
        label: 'Blank 2: Portable script path for File 2 (SKILL.md)',
        options: [
          '$CLAUDE_PROJECT_DIR/scripts/validate-migration.sh',
          '/Users/priya/scripts/validate-migration.sh',
          '~/scripts/validate-migration.sh',
          '/mnt/shared/validate-migration.sh',
        ],
        correctOption: '$CLAUDE_PROJECT_DIR/scripts/validate-migration.sh',
        rationale:
          '`$CLAUDE_PROJECT_DIR` resolves to the repository root on every teammate’s machine regardless of clone location or starting subdirectory.',
      },
      {
        id: 'authHeader',
        label: 'Blank 3: Safe Authorization header for File 3 (.mcp.json)',
        options: [
          'Bearer ${WAREHOUSE_MCP_TOKEN}',
          'Bearer sk-prod-warehouse-abc123',
          'Bearer $HOME/.warehouse_key',
          'None (omit Authorization header)',
        ],
        correctOption: 'Bearer ${WAREHOUSE_MCP_TOKEN}',
        rationale:
          'Referencing `${WAREHOUSE_MCP_TOKEN}` keeps the credential out of committed version control and lets teams rotate the value without touching `.mcp.json` (after rotating the leaked key).',
      },
    ],
    explanation:
      'Together, `acceptEdits` + `Read(.env.production)` deny, `$CLAUDE_PROJECT_DIR` script paths, and `${WAREHOUSE_MCP_TOKEN}` env-var references resolve all three failure modes so the integration works safely beyond the author’s machine.',
    relatedLabId: 'lab-14',
  },
];

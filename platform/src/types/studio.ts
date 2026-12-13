export type PermissionMode =
  | 'default'
  | 'acceptEdits'
  | 'plan'
  | 'auto'
  | 'dontAsk'
  | 'bypassPermissions';

export type ModelTierId =
  | 'claude-haiku-4-5-20251001'
  | 'claude-sonnet-4-6'
  | 'claude-opus-4-6'
  | 'claude-fable-4-8';

export type ThinkingEffort = 'off' | 'low' | 'medium' | 'high';

export type SettingsScope = 'enterprise' | 'local' | 'project' | 'user';

export interface VirtualFile {
  path: string;            // e.g. ".claude/settings.json", "CLAUDE.md", "src/agent_loop.py"
  content: string;
  language: 'json' | 'markdown' | 'python' | 'typescript' | 'yaml' | 'bash' | 'text';
  readOnly?: boolean;
  protected?: boolean;     // e.g. .env.production, deploy/config/prod/*
  scope?: SettingsScope;
  description?: string;
}

export interface HookEventConfig {
  matcher?: string;
  hooks: {
    type: 'command';
    command: string;
  }[];
}

export interface ClaudeSettingsJson {
  permissions?: {
    defaultMode?: PermissionMode;
    allow?: string[];
    deny?: string[];
  };
  hooks?: {
    PreToolUse?: HookEventConfig[];
    PostToolUse?: HookEventConfig[];
    UserPromptSubmit?: HookEventConfig[];
    Stop?: HookEventConfig[];
    Notification?: HookEventConfig[];
    SessionStart?: HookEventConfig[];
    SessionEnd?: HookEventConfig[];
  };
}

export interface PermissionDecision {
  decision: 'allow' | 'prompt' | 'deny';
  reason: string;
  decidingLayer: 'enterprise-deny' | 'enterprise-allow' | 'hook-pre-tool-use' | 'local-deny' | 'project-deny' | 'user-deny' | 'local-allow' | 'project-allow' | 'user-allow' | 'auto-classifier' | 'mode-default';
  matchedRule?: string;
  hookExitCode?: number;
  hookStderr?: string;
}

export interface TerminalEntry {
  id: string;
  timestamp: string;
  kind:
    | 'banner'
    | 'user-prompt'
    | 'slash-output'
    | 'thinking'
    | 'tool-call'
    | 'tool-diff'
    | 'permission-prompt'
    | 'hook-block'
    | 'hook-audit'
    | 'assistant-text'
    | 'error'
    | 'system-info'
    | 'eval-report';
  title?: string;
  text?: string;
  toolName?: string;
  toolInput?: string;
  toolResult?: string;
  diff?: { filename: string; before: string; after: string };
  thinkingSignature?: string;
  thinkingPreserved?: boolean;
  pendingActionId?: string;
  resolvedDecision?: 'allowed-once' | 'allowed-session' | 'denied';
  evalResults?: {
    caseName: string;
    grader: 'exact' | 'code' | 'llm-judge';
    score: number;
    passed: boolean;
    reasoning: string;
  }[];
}

export interface ContextBreakdown {
  totalLimit: number;
  systemPromptTokens: number;
  claudeMdTokens: number;
  claudeMdLines: number;
  claudeMdDiluted: boolean;
  loadedRules: { path: string; globs: string[]; tokens: number; scoped: boolean }[];
  mcpSchemaTokens: number;
  historyTokens: number;
  thinkingTokens: number;
  toolResultTokens: number;
  promptCacheActive: boolean;
  estimatedCostUsd: number;
}

export interface WireEvent {
  id: string;
  direction: 'request' | 'sse' | 'response' | 'hook' | 'permission';
  eventType: string;
  summary: string;
  payload: string;
  status?: 'ok' | 'warning' | 'error' | 'blocked';
}

export interface LabCheckResult {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface LabScenarioPrompt {
  id: string;
  label: string;
  prompt: string;
  description: string;
}

export interface PracticeLab {
  id: string;              // "lab-01" .. "lab-21"
  code: string;            // "L01" .. "L21"
  moduleId: string;        // "m1" .. "m5"
  screenId: string;        // e.g. "m3-s02"
  title: string;
  subtitle: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Production';
  estimatedMin: number;
  objectives: string[];
  brief: string;
  hints: string[];
  initialMode: PermissionMode;
  initialModel: ModelTierId;
  initialEffort: ThinkingEffort;
  cwd: string;
  files: VirtualFile[];
  suggestedPrompts: LabScenarioPrompt[];
  /** Custom simulated action sequence triggered when the user runs prompts or tests */
  simulatePrompt: (
    prompt: string,
    state: {
      files: Record<string, string>;
      mode: PermissionMode;
      model: ModelTierId;
      effort: ThinkingEffort;
      sessionAllowRules: string[];
    }
  ) => {
    thinking?: string;
    proposedActions?: {
      tool: 'Read' | 'Edit' | 'Write' | 'Bash' | 'MCP' | 'Fetch';
      target: string;
      command?: string;
      newContent?: string;
      description: string;
    }[];
    assistantSummary: string;
    wireEvents?: WireEvent[];
    evalResults?: TerminalEntry['evalResults'];
  };
  verify: (
    files: Record<string, string>,
    runtimeState: {
      mode: PermissionMode;
      model: ModelTierId;
      effort: ThinkingEffort;
      commandsRun: string[];
      blockedActionsCount: number;
      compacted: boolean;
      evalRan: boolean;
    }
  ) => LabCheckResult[];
}

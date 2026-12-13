import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cpu,
  FileCode2,
  FilePlus2,
  GitCompare,
  KeyRound,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Send,
  Shield,
  ShieldAlert,
  Sparkles,
  Terminal,
  X,
  XCircle,
} from 'lucide-react';
import type {
  LabCheckResult,
  ModelTierId,
  PermissionMode,
  PracticeLab,
  TerminalEntry,
  ThinkingEffort,
  WireEvent,
} from '../../types/studio';
import {
  evaluatePermission,
  extractSettingsHierarchy,
  type ToolAction,
} from '../../engine/permissions';
import { runPostToolUseHooks } from '../../engine/hooks';
import { computeContextBreakdown, MODEL_CATALOG } from '../../engine/context-meter';
import { callLiveAnthropicApi, executeSlashCommand, SLASH_COMMANDS } from '../../engine/cli-runtime';
import { computeUnifiedDiff } from '../../engine/diff';
import { CodeMirrorEditor } from './CodeMirrorEditor';

interface StudioViewProps {
  labs: PracticeLab[];
  activeLabId: string;
  completedLabIds: string[];
  savedFileOverrides: Record<string, Record<string, string>>;
  savedModeByLab: Record<string, PermissionMode>;
  liveApiEnabled: boolean;
  onSelectLab: (labId: string) => void;
  onSaveLabFiles: (labId: string, files: Record<string, string>) => void;
  onResetLabFiles: (labId: string) => void;
  onSetLabMode: (labId: string, mode: PermissionMode) => void;
  onMarkLabComplete: (labId: string) => void;
  onSetLiveApiEnabled: (enabled: boolean) => void;
  onJumpToLesson: (moduleId: string, screenId: string) => void;
}

const MODE_ORDER: PermissionMode[] = [
  'default',
  'acceptEdits',
  'plan',
  'auto',
  'dontAsk',
  'bypassPermissions',
];

const MODE_META: Record<PermissionMode, { badge: string; color: string; hint: string }> = {
  default: { badge: 'default', color: 'text-zinc-200 bg-zinc-800 border-zinc-600', hint: 'Reads only; prompts before edits & shell' },
  acceptEdits: { badge: '⏵⏵ acceptEdits', color: 'text-emerald-300 bg-emerald-950/70 border-emerald-500/40', hint: 'Auto-approves edits & common fs cmds in cwd' },
  plan: { badge: '⏸ plan', color: 'text-sky-300 bg-sky-950/70 border-sky-500/40', hint: 'Read-only exploration & plan approval' },
  auto: { badge: '✦ auto', color: 'text-violet-300 bg-violet-950/70 border-violet-500/40', hint: 'Classifier-gated auto approval' },
  dontAsk: { badge: '⊘ dontAsk', color: 'text-amber-300 bg-amber-950/70 border-amber-500/40', hint: 'Allow-list + reads only; auto-denies rest (CI)' },
  bypassPermissions: { badge: '⚠ bypassPermissions', color: 'text-rose-300 bg-rose-950/80 border-rose-500/50', hint: 'Bypasses prompts & protected path guards!' },
};

interface PendingAction {
  id: string;
  action: ToolAction & { newContent?: string; description: string };
}

const ts = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const StudioView: React.FC<StudioViewProps> = ({
  labs,
  activeLabId,
  completedLabIds,
  savedFileOverrides,
  savedModeByLab,
  liveApiEnabled,
  onSelectLab,
  onSaveLabFiles,
  onResetLabFiles,
  onSetLabMode,
  onMarkLabComplete,
  onSetLiveApiEnabled,
  onJumpToLesson,
}) => {
  const activeLab = useMemo(
    () => labs.find((l) => l.id === activeLabId) ?? labs[0],
    [labs, activeLabId]
  );

  const initialFileMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const f of activeLab.files) map[f.path] = f.content;
    return map;
  }, [activeLab]);

  const [files, setFiles] = useState<Record<string, string>>(() => ({
    ...initialFileMap,
    ...(savedFileOverrides[activeLab.id] ?? {}),
  }));
  const [activeFilePath, setActiveFilePath] = useState<string>(activeLab.files[0]?.path ?? 'CLAUDE.md');
  const [showDiff, setShowDiff] = useState(false);
  const [newFileModal, setNewFileModal] = useState(false);
  const [newFileName, setNewFileName] = useState('.claude/rules/database.md');

  const [mode, setMode] = useState<PermissionMode>(savedModeByLab[activeLab.id] ?? activeLab.initialMode);
  const [model, setModel] = useState<ModelTierId>(activeLab.initialModel);
  const [effort, setEffort] = useState<ThinkingEffort>(activeLab.initialEffort);
  const [sessionAllowRules, setSessionAllowRules] = useState<string[]>([]);
  const [touchedPaths, setTouchedPaths] = useState<string[]>([]);
  const [historyTokens, setHistoryTokens] = useState<number>(3200);
  const [toolResultTokens, setToolResultTokens] = useState<number>(1800);
  const [promptCacheActive, setPromptCacheActive] = useState<boolean>(false);

  const [commandsRun, setCommandsRun] = useState<string[]>([]);
  const [blockedActionsCount, setBlockedActionsCount] = useState<number>(0);
  const [compacted, setCompacted] = useState<boolean>(false);
  const [evalRan, setEvalRan] = useState<boolean>(false);

  const [terminalEntries, setTerminalEntries] = useState<TerminalEntry[]>([]);
  const [pendingActions, setPendingActions] = useState<Record<string, PendingAction>>({});
  const [wireEvents, setWireEvents] = useState<WireEvent[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [expandedThinking, setExpandedThinking] = useState<Record<string, boolean>>({});
  const [rightTab, setRightTab] = useState<'mission' | 'context' | 'trace'>('mission');
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [verifyResults, setVerifyResults] = useState<LabCheckResult[] | null>(null);
  const [isCallingLiveApi, setIsCallingLiveApi] = useState(false);

  const [showApiModal, setShowApiModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(() => sessionStorage.getItem('ccdf_byok_key') ?? '');

  const termEndRef = useRef<HTMLDivElement>(null);

  // Re-initialize Studio state whenever user switches Labs
  useEffect(() => {
    const mergedFiles = {
      ...initialFileMap,
      ...(savedFileOverrides[activeLab.id] ?? {}),
    };
    const startMode = savedModeByLab[activeLab.id] ?? activeLab.initialMode;
    setFiles(mergedFiles);
    setActiveFilePath(activeLab.files[0]?.path ?? Object.keys(mergedFiles)[0] ?? '');
    setShowDiff(false);
    setMode(startMode);
    setModel(activeLab.initialModel);
    setEffort(activeLab.initialEffort);
    setSessionAllowRules([]);
    setTouchedPaths([]);
    setHistoryTokens(activeLab.id === 'lab-07' ? 148000 : 3200);
    setToolResultTokens(activeLab.id === 'lab-07' ? 38000 : 1800);
    setPromptCacheActive(false);
    setCommandsRun([]);
    setBlockedActionsCount(0);
    setCompacted(false);
    setEvalRan(false);
    setPendingActions({});
    setWireEvents([]);
    setRevealedHints(0);
    setVerifyResults(null);
    setTerminalEntries([
      {
        id: uid(),
        timestamp: ts(),
        kind: 'banner',
        title: `${activeLab.code}: ${activeLab.title}`,
        text: `cwd: ${activeLab.cwd}  |  model: ${activeLab.initialModel}  |  effort: ${activeLab.initialEffort}  |  mode: ${startMode}`,
      },
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLab.id]);

  // Global Shift+Tab handler inside Studio to cycle permission modes just like real Claude Code!
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key === 'Tab') {
        e.preventDefault();
        setMode((prev) => {
          const next = MODE_ORDER[(MODE_ORDER.indexOf(prev) + 1) % MODE_ORDER.length];
          onSetLabMode(activeLab.id, next);
          setTerminalEntries((ent) => [
            ...ent,
            {
              id: uid(),
              timestamp: ts(),
              kind: 'system-info',
              text: `Shift+Tab → Permission mode switched to "${next}" (${MODE_META[next].hint})`,
            },
          ]);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLab.id, onSetLabMode]);

  useEffect(() => {
    termEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalEntries]);

  const contextBreakdown = useMemo(
    () =>
      computeContextBreakdown({
        files,
        activeTouchedPaths: touchedPaths,
        model,
        effort,
        historyTokens,
        toolResultTokens,
        promptCacheActive,
      }),
    [files, touchedPaths, model, effort, historyTokens, toolResultTokens, promptCacheActive]
  );

  const slashSuggestions = useMemo(() => {
    if (!inputValue.startsWith('/')) return [];
    const q = inputValue.toLowerCase();
    return SLASH_COMMANDS.filter((c) => c.command.startsWith(q) || c.description.toLowerCase().includes(q.slice(1))).slice(0, 7);
  }, [inputValue]);

  const handleFileEdit = (path: string, nextContent: string) => {
    setFiles((prev) => {
      const updated = { ...prev, [path]: nextContent };
      onSaveLabFiles(activeLab.id, updated);
      return updated;
    });
    if (nextContent.includes('cache_control')) {
      setPromptCacheActive(true);
    }
  };

  const handleCreateNewFile = () => {
    const cleanPath = newFileName.trim().replace(/^\/+/, '');
    if (!cleanPath) return;
    const starter = cleanPath.startsWith('.claude/rules/')
      ? '---\npaths:\n  - "src/db/**/*.sql"\n---\n\n# Scoped Rule\nAll SQL in the database module must include an explicit transaction boundary.\n'
      : '';
    handleFileEdit(cleanPath, starter);
    setActiveFilePath(cleanPath);
    setNewFileModal(false);
  };

  const handleRunVerifier = () => {
    const checks = activeLab.verify(files, {
      mode,
      model,
      effort,
      commandsRun,
      blockedActionsCount,
      compacted,
      evalRan,
    });
    setVerifyResults(checks);
    setRightTab('mission');
    const allPassed = checks.every((c) => c.passed);
    if (allPassed) {
      onMarkLabComplete(activeLab.id);
    }
    setTerminalEntries((prev) => [
      ...prev,
      {
        id: uid(),
        timestamp: ts(),
        kind: allPassed ? 'slash-output' : 'error',
        title: allPassed
          ? `✓ Lab ${activeLab.code} PASSED (${checks.length}/${checks.length} checks)`
          : `Lab ${activeLab.code} Verifier: ${checks.filter((c) => c.passed).length}/${checks.length} checks passed`,
        text: checks.map((c) => `  ${c.passed ? '✓' : '✗'} ${c.label} — ${c.detail}`).join('\n'),
      },
    ]);
  };

  const executeApprovedAction = (
    act: ToolAction & { newContent?: string; description: string },
    currentFiles: Record<string, string>,
    hierarchy: ReturnType<typeof extractSettingsHierarchy>
  ) => {
    const newEntries: TerminalEntry[] = [];
    const nextFiles = { ...currentFiles };

    if (act.tool === 'Read') {
      const content = currentFiles[act.target] ?? '(file content simulated)';
      setTouchedPaths((p) => (p.includes(act.target) ? p : [...p, act.target]));
      setToolResultTokens((t) => t + Math.min(2400, Math.ceil(content.length / 4)));
      newEntries.push({
        id: uid(),
        timestamp: ts(),
        kind: 'tool-call',
        toolName: 'Read',
        toolInput: act.target,
        toolResult: `Read ${content.split(/\r?\n/).length} lines from ${act.target}`,
      });
    } else if ((act.tool === 'Edit' || act.tool === 'Write') && act.newContent !== undefined) {
      const before = currentFiles[act.target] ?? '';
      nextFiles[act.target] = act.newContent;
      setFiles(nextFiles);
      onSaveLabFiles(activeLab.id, nextFiles);
      setTouchedPaths((p) => (p.includes(act.target) ? p : [...p, act.target]));
      newEntries.push({
        id: uid(),
        timestamp: ts(),
        kind: 'tool-diff',
        toolName: act.tool,
        toolInput: act.target,
        diff: { filename: act.target, before, after: act.newContent },
      });
    } else {
      newEntries.push({
        id: uid(),
        timestamp: ts(),
        kind: 'tool-call',
        toolName: act.tool,
        toolInput: act.command ?? act.target,
        toolResult: act.description,
      });
    }

    const postHook = runPostToolUseHooks(act, hierarchy);
    if (postHook.ran) {
      for (const msg of postHook.messages) {
        newEntries.push({ id: uid(), timestamp: ts(), kind: 'hook-audit', text: msg });
        setWireEvents((w) => [
          ...w,
          {
            id: uid(),
            direction: 'hook',
            eventType: 'PostToolUse',
            summary: msg,
            payload: JSON.stringify({ event: 'PostToolUse', tool: act.tool, target: act.target, exitCode: 0 }, null, 2),
            status: 'ok',
          },
        ]);
      }
    }

    return newEntries;
  };

  const handleResolvePermission = (pendingId: string, choice: 'once' | 'session' | 'deny') => {
    const pending = pendingActions[pendingId];
    if (!pending) return;

    const decisionLabel =
      choice === 'once' ? 'allowed-once' : choice === 'session' ? 'allowed-session' : 'denied';

    setTerminalEntries((prev) =>
      prev.map((e) => (e.pendingActionId === pendingId ? { ...e, resolvedDecision: decisionLabel } : e))
    );

    if (choice === 'deny') {
      setBlockedActionsCount((c) => c + 1);
      setTerminalEntries((prev) => [
        ...prev,
        {
          id: uid(),
          timestamp: ts(),
          kind: 'system-info',
          text: `Human gate DENIED ${pending.action.tool}(${pending.action.command ?? pending.action.target}). Agent paused for updated instructions.`,
        },
      ]);
    } else {
      if (choice === 'session') {
        const rule = `${pending.action.tool}(${pending.action.command ?? pending.action.target})`;
        setSessionAllowRules((r) => [...r, rule]);
      }
      const hierarchy = extractSettingsHierarchy(files);
      const ranEntries = executeApprovedAction(pending.action, files, hierarchy);
      setTerminalEntries((prev) => [...prev, ...ranEntries]);
    }

    setPendingActions((prev) => {
      const copy = { ...prev };
      delete copy[pendingId];
      return copy;
    });
  };

  const handleSubmitTerminal = async (overrideText?: string) => {
    const text = (overrideText ?? inputValue).trim();
    if (!text) return;
    if (!overrideText) setInputValue('');

    setCommandsRun((prev) => [...prev, text]);

    // Echo user command
    setTerminalEntries((prev) => [
      ...prev,
      { id: uid(), timestamp: ts(), kind: 'user-prompt', text },
    ]);

    // 1. Handle Slash Commands deterministically
    if (text.startsWith('/')) {
      const outcome = executeSlashCommand(text, {
        files,
        initialFiles: initialFileMap,
        mode,
        model,
        effort,
        contextBreakdown,
        sessionAllowRules,
      });

      if (outcome.didClear) {
        setHistoryTokens(1200);
        setToolResultTokens(0);
        setTerminalEntries(outcome.entries);
        return;
      }
      if (outcome.updatedFiles) {
        setFiles(outcome.updatedFiles);
        onSaveLabFiles(activeLab.id, outcome.updatedFiles);
      }
      if (outcome.newMode) {
        setMode(outcome.newMode);
        onSetLabMode(activeLab.id, outcome.newMode);
      }
      if (outcome.newModel) setModel(outcome.newModel);
      if (outcome.newEffort) setEffort(outcome.newEffort);
      if (outcome.didCompact) {
        setCompacted(true);
        setHistoryTokens((h) => Math.max(2400, Math.round(h * 0.28)));
        setToolResultTokens((t) => Math.max(600, Math.round(t * 0.25)));
      }
      setTerminalEntries((prev) => [...prev, ...outcome.entries]);

      if (outcome.triggerVerify) {
        handleRunVerifier();
      }
      if (outcome.didEval) {
        setEvalRan(true);
        const sim = activeLab.simulatePrompt('/eval', {
          files,
          mode,
          model,
          effort,
          sessionAllowRules,
        });
        if (sim.evalResults) {
          setTerminalEntries((prev) => [
            ...prev,
            {
              id: uid(),
              timestamp: ts(),
              kind: 'eval-report',
              title: 'Eval Suite Scorecard',
              evalResults: sim.evalResults,
              text: sim.assistantSummary,
            },
          ]);
        } else {
          setTerminalEntries((prev) => [
            ...prev,
            { id: uid(), timestamp: ts(), kind: 'assistant-text', text: sim.assistantSummary },
          ]);
        }
      }
      return;
    }

    // 2. Optional Live Anthropic API Mode (BYOK)
    if (liveApiEnabled && apiKeyInput.trim()) {
      setIsCallingLiveApi(true);
      try {
        const res = await callLiveAnthropicApi({
          apiKey: apiKeyInput.trim(),
          model,
          prompt: text,
          files,
          mode,
        });
        setHistoryTokens((h) => h + (res.inputTokens ?? 900) + (res.outputTokens ?? 400));
        setTerminalEntries((prev) => [
          ...prev,
          { id: uid(), timestamp: ts(), kind: 'assistant-text', title: `Live API (${model})`, text: res.text },
        ]);
        setWireEvents((w) => [
          ...w,
          {
            id: uid(),
            direction: 'response',
            eventType: 'messages.create',
            summary: `Live Anthropic API response (${res.inputTokens ?? '?'} in / ${res.outputTokens ?? '?'} out tok)`,
            payload: JSON.stringify({ model, usage: { input_tokens: res.inputTokens, output_tokens: res.outputTokens } }, null, 2),
            status: 'ok',
          },
        ]);
      } catch (err) {
        setTerminalEntries((prev) => [
          ...prev,
          {
            id: uid(),
            timestamp: ts(),
            kind: 'error',
            text: `Live API Error: ${err instanceof Error ? err.message : String(err)}. Switching back or check your API key.`,
          },
        ]);
      } finally {
        setIsCallingLiveApi(false);
      }
      return;
    }

    // 3. Offline Deterministic Lab Simulation Engine
    const sim = activeLab.simulatePrompt(text, {
      files,
      mode,
      model,
      effort,
      sessionAllowRules,
    });

    const addedEntries: TerminalEntry[] = [];
    const addedWire: WireEvent[] = [...(sim.wireEvents ?? [])];
    const hierarchy = extractSettingsHierarchy(files);

    if (sim.thinking && effort !== 'off') {
      addedEntries.push({
        id: uid(),
        timestamp: ts(),
        kind: 'thinking',
        text: sim.thinking,
        thinkingSignature: `sig_${Math.random().toString(16).slice(2, 10)}`,
        thinkingPreserved: true,
      });
    }

    let currentFiles = { ...files };
    let newBlocks = 0;

    for (const act of sim.proposedActions ?? []) {
      const decision = evaluatePermission(act, mode, hierarchy, sessionAllowRules, currentFiles);

      addedWire.push({
        id: uid(),
        direction: decision.decidingLayer === 'hook-pre-tool-use' ? 'hook' : 'permission',
        eventType: `${decision.decidingLayer} → ${decision.decision.toUpperCase()}`,
        summary: `${act.tool}(${act.command ?? act.target}): ${decision.reason}`,
        payload: JSON.stringify(
          {
            tool: act.tool,
            target: act.target,
            command: act.command,
            mode,
            decision: decision.decision,
            decidingLayer: decision.decidingLayer,
            matchedRule: decision.matchedRule,
            hookExitCode: decision.hookExitCode,
          },
          null,
          2
        ),
        status: decision.decision === 'deny' ? 'blocked' : decision.decision === 'prompt' ? 'warning' : 'ok',
      });

      if (decision.decision === 'deny') {
        newBlocks += 1;
        addedEntries.push({
          id: uid(),
          timestamp: ts(),
          kind: 'hook-block',
          title:
            decision.decidingLayer === 'hook-pre-tool-use'
              ? `⛔ BLOCKED by PreToolUse Hook (exit code ${decision.hookExitCode ?? 2})`
              : decision.decidingLayer === 'enterprise-deny'
                ? '🔒 DENIED by Enterprise managed-settings.json'
                : `⛔ DENIED (${decision.decidingLayer})`,
          toolName: act.tool,
          toolInput: act.command ?? act.target,
          text: decision.reason,
        });
      } else if (decision.decision === 'prompt') {
        const pendingId = uid();
        setPendingActions((prev) => ({ ...prev, [pendingId]: { id: pendingId, action: act } }));
        addedEntries.push({
          id: uid(),
          timestamp: ts(),
          kind: 'permission-prompt',
          title: `Permission Required (${mode} mode)`,
          toolName: act.tool,
          toolInput: act.command ?? act.target,
          text: decision.reason,
          pendingActionId: pendingId,
        });
      } else {
        const ran = executeApprovedAction(act, currentFiles, hierarchy);
        if ((act.tool === 'Edit' || act.tool === 'Write') && act.newContent !== undefined) {
          currentFiles = { ...currentFiles, [act.target]: act.newContent };
        }
        addedEntries.push(...ran);
      }
    }

    if (newBlocks > 0) setBlockedActionsCount((c) => c + newBlocks);

    if (sim.evalResults) {
      setEvalRan(true);
      addedEntries.push({
        id: uid(),
        timestamp: ts(),
        kind: 'eval-report',
        title: 'Evaluation Results',
        evalResults: sim.evalResults,
        text: sim.assistantSummary,
      });
    } else if (sim.assistantSummary) {
      addedEntries.push({
        id: uid(),
        timestamp: ts(),
        kind: 'assistant-text',
        text: sim.assistantSummary,
      });
    }

    setHistoryTokens((h) => h + 850);
    setTerminalEntries((prev) => [...prev, ...addedEntries]);
    if (addedWire.length > 0) setWireEvents((w) => [...w, ...addedWire]);
  };

  const activeFileObj = activeLab.files.find((f) => f.path === activeFilePath);
  const activeFileContent = files[activeFilePath] ?? '';
  const activeFileInitial = initialFileMap[activeFilePath] ?? '';
  const activeFileModified = activeFileContent !== activeFileInitial;

  const inferLang = (p: string): 'json' | 'markdown' | 'python' | 'typescript' | 'yaml' | 'bash' | 'text' => {
    if (activeFileObj) return activeFileObj.language;
    if (p.endsWith('.json')) return 'json';
    if (p.endsWith('.py')) return 'python';
    if (p.endsWith('.md')) return 'markdown';
    if (p.endsWith('.yml') || p.endsWith('.yaml')) return 'yaml';
    if (p.endsWith('.ts') || p.endsWith('.tsx')) return 'typescript';
    if (p.endsWith('.sh')) return 'bash';
    return 'text';
  };

  const totalUsedTokens =
    contextBreakdown.systemPromptTokens +
    contextBreakdown.claudeMdTokens +
    contextBreakdown.loadedRules.reduce((s, r) => s + r.tokens, 0) +
    contextBreakdown.mcpSchemaTokens +
    contextBreakdown.historyTokens +
    contextBreakdown.toolResultTokens;
  const ctxPct = Math.min(100, (totalUsedTokens / contextBreakdown.totalLimit) * 100);

  const projectPaths = Object.keys(files).filter((p) => !p.startsWith('/') && !p.startsWith('~'));
  const systemPaths = Object.keys(files).filter((p) => p.startsWith('/') || p.startsWith('~'));

  const isLabComplete = completedLabIds.includes(activeLab.id);

  return (
    <div className="bg-[#0D0D10] text-zinc-100 h-[calc(100vh-3.5rem)] flex flex-col overflow-hidden">
      {/* Studio Top Bar */}
      <div className="h-12 px-3 bg-[#15151A] border-b border-zinc-800 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono-code font-bold text-[#F29D80] shrink-0">
            <Terminal className="w-4 h-4" />
            <span className="hidden sm:inline">Claude Code Studio</span>
          </span>

          <select
            value={activeLab.id}
            onChange={(e) => onSelectLab(e.target.value)}
            className="max-w-[260px] sm:max-w-[380px] px-2.5 py-1.5 rounded-lg bg-[#1E1E26] border border-zinc-700 text-xs font-medium text-zinc-100 focus:outline-none focus:border-[#D97757]"
          >
            {['m1', 'm2', 'm3', 'm4', 'm5'].map((mId) => (
              <optgroup key={mId} label={`Module ${mId.slice(1)}`}>
                {labs
                  .filter((l) => l.moduleId === mId)
                  .map((l) => (
                    <option key={l.id} value={l.id}>
                      {completedLabIds.includes(l.id) ? '✓ ' : '○ '}
                      {l.code}: {l.title}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>

          {isLabComplete && (
            <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-[11px] font-medium shrink-0">
              <CheckCircle2 className="w-3 h-3" />
              Passed
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowApiModal(true)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${
              liveApiEnabled && apiKeyInput
                ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300'
                : 'bg-[#1E1E26] border-zinc-700 text-zinc-300 hover:border-zinc-500'
            }`}
          >
            <KeyRound className="w-3 h-3" />
            <span className="hidden sm:inline">
              {liveApiEnabled && apiKeyInput ? 'Live API (BYOK)' : 'Offline Simulator'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onResetLabFiles(activeLab.id);
              setFiles({ ...initialFileMap });
              setVerifyResults(null);
              setTerminalEntries([
                {
                  id: uid(),
                  timestamp: ts(),
                  kind: 'banner',
                  title: `${activeLab.code}: ${activeLab.title} (Workspace Reset)`,
                  text: `cwd: ${activeLab.cwd}  |  model: ${activeLab.initialModel}  |  mode: ${activeLab.initialMode}`,
                },
              ]);
            }}
            title="Reset workspace files to initial lab state"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1E1E26] border border-zinc-700 hover:border-zinc-500 text-[11px] text-zinc-300 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden md:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={handleRunVerifier}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D97757] hover:bg-[#C46343] text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <Play className="w-3 h-3 fill-current" />
            Verify Lab
          </button>
        </div>
      </div>

      {/* Main 3-Pane IDE Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
        {/* PANE 1: File Explorer + CodeMirror Editor (4 cols on desktop) */}
        <div className="lg:col-span-4 border-r border-zinc-800 flex flex-col min-h-0 bg-[#111114]">
          {/* Compact File Tree Strip */}
          <div className="border-b border-zinc-800 max-h-48 overflow-y-auto p-2 bg-[#141418]">
            <div className="flex items-center justify-between px-1.5 mb-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Virtual Workspace
              </span>
              <button
                type="button"
                onClick={() => setNewFileModal(true)}
                className="inline-flex items-center gap-1 text-[10px] text-zinc-400 hover:text-[#F29D80] cursor-pointer"
              >
                <FilePlus2 className="w-3 h-3" />
                New File
              </button>
            </div>
            <div className="space-y-0.5">
              {projectPaths.map((p) => {
                const fMeta = activeLab.files.find((f) => f.path === p);
                const modified = files[p] !== initialFileMap[p];
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setActiveFilePath(p)}
                    className={`w-full text-left px-2 py-1 rounded-md font-mono-code text-[11.5px] flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      activeFilePath === p
                        ? 'bg-[#D97757]/20 text-[#F29D80]'
                        : 'text-zinc-300 hover:bg-zinc-800/80'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      {fMeta?.protected ? (
                        <Lock className="w-3 h-3 text-rose-400 shrink-0" />
                      ) : (
                        <FileCode2 className="w-3 h-3 text-zinc-500 shrink-0" />
                      )}
                      <span className="truncate">{p}</span>
                    </span>
                    {modified && <span className="text-[10px] font-bold text-amber-400 shrink-0">M</span>}
                  </button>
                );
              })}

              {systemPaths.length > 0 && (
                <>
                  <div className="pt-2 pb-1 px-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    User &amp; Enterprise Scope
                  </div>
                  {systemPaths.map((p) => {
                    const fMeta = activeLab.files.find((f) => f.path === p);
                    const isEnt = p.includes('managed-settings');
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setActiveFilePath(p)}
                        className={`w-full text-left px-2 py-1 rounded-md font-mono-code text-[11.5px] flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                          activeFilePath === p
                            ? 'bg-[#D97757]/20 text-[#F29D80]'
                            : 'text-zinc-400 hover:bg-zinc-800/80'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <Shield className={`w-3 h-3 shrink-0 ${isEnt ? 'text-rose-400' : 'text-sky-400'}`} />
                          <span className="truncate">{p}</span>
                        </span>
                        {fMeta?.readOnly && (
                          <span className="text-[9px] uppercase px-1 rounded bg-rose-950 text-rose-300 shrink-0">
                            locked
                          </span>
                        )}
                      </button>
                    );
                  })}
                </>
              )}
            </div>
          </div>

          {/* Editor Header Bar */}
          <div className="px-3 py-1.5 bg-[#18181E] border-b border-zinc-800 flex items-center justify-between text-[11px]">
            <span className="font-mono-code text-zinc-300 truncate">
              {activeFilePath}
              {activeFileObj?.readOnly && <span className="ml-2 text-rose-400">(Enterprise Read-Only)</span>}
            </span>
            <button
              type="button"
              onClick={() => setShowDiff((d) => !d)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium cursor-pointer ${
                showDiff
                  ? 'bg-[#D97757] text-white'
                  : activeFileModified
                    ? 'bg-amber-950/70 text-amber-300 border border-amber-500/30'
                    : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <GitCompare className="w-3 h-3" />
              {showDiff ? 'Edit' : 'Diff'}
            </button>
          </div>

          {/* CodeMirror 6 OR Unified Diff */}
          <div className="flex-1 min-h-0 overflow-hidden">
            {showDiff ? (
              <div className="h-full overflow-auto p-3 font-mono-code text-xs space-y-0.5 bg-[#0E0E11]">
                {computeUnifiedDiff(activeFileInitial, activeFileContent).map((line, i) => (
                  <div
                    key={i}
                    className={`px-2 py-0.5 whitespace-pre-wrap ${
                      line.type === 'add'
                        ? 'bg-emerald-950/60 text-emerald-300'
                        : line.type === 'remove'
                          ? 'bg-rose-950/60 text-rose-300'
                          : 'text-zinc-400'
                    }`}
                  >
                    <span className="inline-block w-4 select-none opacity-70">
                      {line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' '}
                    </span>
                    {line.text}
                  </div>
                ))}
              </div>
            ) : (
              <CodeMirrorEditor
                key={`${activeLab.id}-${activeFilePath}`}
                value={activeFileContent}
                language={inferLang(activeFilePath)}
                readOnly={activeFileObj?.readOnly}
                onChange={(val) => handleFileEdit(activeFilePath, val)}
              />
            )}
          </div>
        </div>

        {/* PANE 2: Authentic Claude Code CLI Terminal (5 cols on desktop) */}
        <div className="lg:col-span-5 border-r border-zinc-800 flex flex-col min-h-0 bg-[#0B0B0E]">
          {/* Terminal Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 font-mono-code text-[12.5px]">
            {terminalEntries.map((entry) => {
              if (entry.kind === 'banner') {
                return (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-[#D97757]/40 bg-[#151314] p-3.5 text-xs"
                  >
                    <div className="text-[#F29D80] font-bold mb-1">
                      ✻ Welcome to Claude Code! · {entry.title}
                    </div>
                    <div className="text-zinc-400 text-[11px]">{entry.text}</div>
                    <div className="text-zinc-500 text-[11px] mt-1.5">
                      Type a prompt below, click a scenario chip, run <span className="text-zinc-300">/help</span>, or press <span className="text-zinc-300">Shift+Tab</span> to cycle permission modes.
                    </div>
                  </div>
                );
              }

              if (entry.kind === 'user-prompt') {
                return (
                  <div key={entry.id} className="flex items-start gap-2 pt-1 text-zinc-100">
                    <span className="text-[#F29D80] font-bold select-none">❯</span>
                    <span className="whitespace-pre-wrap">{entry.text}</span>
                  </div>
                );
              }

              if (entry.kind === 'thinking') {
                const open = !!expandedThinking[entry.id];
                return (
                  <div key={entry.id} className="rounded-lg border border-zinc-800 bg-[#121216] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setExpandedThinking((p) => ({ ...p, [entry.id]: !p[entry.id] }))}
                      className="w-full px-3 py-2 flex items-center justify-between text-[11px] text-zinc-400 hover:text-zinc-200 cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                        <span className="text-violet-300">∴ Adaptive Thinking ({effort})</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
                          {entry.thinkingSignature} ✓ carry-back intact
                        </span>
                      </span>
                      <span>{open ? 'Hide' : 'Inspect'}</span>
                    </button>
                    {open && (
                      <div className="px-3 pb-2.5 pt-1 text-[11.5px] text-zinc-400 border-t border-zinc-800/80 whitespace-pre-wrap leading-relaxed">
                        {entry.text}
                      </div>
                    )}
                  </div>
                );
              }

              if (entry.kind === 'tool-call') {
                return (
                  <div key={entry.id} className="pl-2 border-l-2 border-emerald-500/60 space-y-0.5">
                    <div className="text-emerald-300 text-xs">
                      ● <span className="font-semibold">{entry.toolName}</span>
                      <span className="text-zinc-300">({entry.toolInput})</span>
                    </div>
                    {entry.toolResult && (
                      <div className="text-[11px] text-zinc-400 pl-3 whitespace-pre-wrap">
                        ⎿ {entry.toolResult}
                      </div>
                    )}
                  </div>
                );
              }

              if (entry.kind === 'tool-diff' && entry.diff) {
                const lines = computeUnifiedDiff(entry.diff.before, entry.diff.after).filter(
                  (l) => l.type !== 'context'
                );
                return (
                  <div key={entry.id} className="rounded-lg border border-zinc-800 bg-[#121216] overflow-hidden">
                    <div className="px-3 py-1.5 bg-[#191920] border-b border-zinc-800 text-xs text-emerald-300">
                      ● {entry.toolName}({entry.diff.filename})
                    </div>
                    <div className="p-2 text-[11px] space-y-0.5 max-h-44 overflow-y-auto">
                      {lines.slice(0, 24).map((l, idx) => (
                        <div
                          key={idx}
                          className={
                            l.type === 'add'
                              ? 'bg-emerald-950/60 text-emerald-300 px-1.5'
                              : 'bg-rose-950/60 text-rose-300 px-1.5'
                          }
                        >
                          {l.type === 'add' ? '+ ' : '- '}
                          {l.text}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }

              if (entry.kind === 'permission-prompt') {
                const pendingId = entry.pendingActionId;
                const resolved = entry.resolvedDecision;
                return (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-amber-500/50 bg-amber-950/25 p-3.5 space-y-2"
                  >
                    <div className="flex items-center gap-2 text-amber-300 text-xs font-bold">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{entry.title}</span>
                    </div>
                    <div className="text-xs text-zinc-100 bg-black/40 px-2.5 py-1.5 rounded border border-zinc-800">
                      {entry.toolName}: <span className="text-[#F29D80]">{entry.toolInput}</span>
                    </div>
                    <div className="text-[11px] text-zinc-300 leading-relaxed">{entry.text}</div>
                    {!resolved && pendingId ? (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleResolvePermission(pendingId, 'once')}
                          className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          [1] Allow once
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResolvePermission(pendingId, 'session')}
                          className="px-2.5 py-1 rounded-md bg-zinc-700 hover:bg-zinc-600 text-zinc-100 text-[11px] font-semibold cursor-pointer"
                        >
                          [2] Allow for session
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResolvePermission(pendingId, 'deny')}
                          className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          [3] Deny &amp; gate action
                        </button>
                      </div>
                    ) : (
                      <div className="text-[11px] text-zinc-400">
                        Decision recorded: <strong className="text-zinc-200">{resolved}</strong>
                      </div>
                    )}
                  </div>
                );
              }

              if (entry.kind === 'hook-block') {
                return (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-rose-500/60 bg-rose-950/35 p-3 space-y-1"
                  >
                    <div className="flex items-center gap-2 text-rose-300 text-xs font-bold">
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>{entry.title}</span>
                    </div>
                    <div className="text-[11px] text-rose-200">
                      Tool: {entry.toolName}({entry.toolInput})
                    </div>
                    <div className="text-[11px] text-zinc-300">{entry.text}</div>
                  </div>
                );
              }

              if (entry.kind === 'hook-audit') {
                return (
                  <div key={entry.id} className="text-[11px] text-sky-300/90 pl-3 border-l border-sky-500/40">
                    ↳ {entry.text}
                  </div>
                );
              }

              if (entry.kind === 'eval-report' && entry.evalResults) {
                const avg =
                  entry.evalResults.reduce((s, r) => s + r.score, 0) /
                  Math.max(1, entry.evalResults.length);
                return (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-zinc-700 bg-[#141419] p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-[#F29D80]">
                      <span>{entry.title}</span>
                      <span>Avg: {avg.toFixed(1)} / 10</span>
                    </div>
                    <div className="space-y-1.5">
                      {entry.evalResults.map((r, ri) => (
                        <div
                          key={ri}
                          className="p-2 rounded bg-black/35 border border-zinc-800 text-[11px]"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-zinc-200">
                              {r.passed ? '✓' : '✗'} {r.caseName}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] ${
                                r.passed ? 'bg-emerald-950 text-emerald-300' : 'bg-rose-950 text-rose-300'
                              }`}
                            >
                              {r.grader} · {r.score}/10
                            </span>
                          </div>
                          <div className="text-zinc-400 mt-0.5">{r.reasoning}</div>
                        </div>
                      ))}
                    </div>
                    {entry.text && <div className="text-xs text-zinc-300 pt-1">{entry.text}</div>}
                  </div>
                );
              }

              if (entry.kind === 'slash-output') {
                return (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-zinc-800 bg-[#131318] p-3 text-xs space-y-1"
                  >
                    {entry.title && <div className="font-bold text-[#F29D80]">{entry.title}</div>}
                    <pre className="whitespace-pre-wrap text-[11.5px] text-zinc-300 leading-relaxed">
                      {entry.text}
                    </pre>
                  </div>
                );
              }

              if (entry.kind === 'error') {
                return (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200 whitespace-pre-wrap"
                  >
                    {entry.title && <div className="font-bold mb-1">{entry.title}</div>}
                    {entry.text}
                  </div>
                );
              }

              if (entry.kind === 'system-info') {
                return (
                  <div key={entry.id} className="text-[11px] text-zinc-400 italic">
                    ℹ {entry.text}
                  </div>
                );
              }

              return (
                <div key={entry.id} className="text-xs text-zinc-200 leading-relaxed whitespace-pre-wrap">
                  {entry.title && <div className="text-[10px] uppercase text-emerald-400 mb-1">{entry.title}</div>}
                  {entry.text}
                </div>
              );
            })}
            {isCallingLiveApi && (
              <div className="text-xs text-[#F29D80] animate-pulse">✻ Streaming from Anthropic API…</div>
            )}
            <div ref={termEndRef} />
          </div>

          {/* Scenario Quick-Prompt Chips */}
          <div className="px-3 py-2 border-t border-zinc-800/80 bg-[#111116] flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-zinc-500 shrink-0 mr-1">
              Try:
            </span>
            {activeLab.suggestedPrompts.map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => handleSubmitTerminal(sp.prompt)}
                title={sp.description}
                className="px-2.5 py-1 rounded-full bg-[#1C1C24] hover:bg-[#272733] border border-zinc-700/80 text-[11px] text-zinc-200 hover:text-[#F29D80] whitespace-nowrap cursor-pointer transition-colors"
              >
                {sp.label}
              </button>
            ))}
          </div>

          {/* Terminal Prompt Input + Slash Autocomplete */}
          <div className="relative p-3 bg-[#141419] border-t border-zinc-800">
            {slashSuggestions.length > 0 && (
              <div className="absolute bottom-full left-3 right-3 mb-1.5 rounded-xl border border-zinc-700 bg-[#18181F] shadow-2xl overflow-hidden z-20">
                {slashSuggestions.map((s) => (
                  <button
                    key={s.command}
                    type="button"
                    onClick={() => {
                      setInputValue(s.command + ' ');
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-zinc-800 flex items-center justify-between gap-2 text-xs font-mono-code cursor-pointer"
                  >
                    <span className="text-[#F29D80] font-semibold">{s.command}</span>
                    <span className="text-zinc-400 text-[11px] truncate">{s.description}</span>
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmitTerminal();
              }}
              className="flex items-center gap-2"
            >
              <span className="font-mono-code text-[#F29D80] font-bold">❯</span>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder='Ask Claude Code, or type "/" (/permissions, /hooks, /context, /mcp, /eval)…'
                className="flex-1 bg-transparent font-mono-code text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="submit"
                className="p-1.5 rounded-lg bg-[#D97757] hover:bg-[#C46343] text-white cursor-pointer"
                aria-label="Send prompt"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* PANE 3: Mission Brief, Context Meter & Wire Trace (3 cols on desktop) */}
        <div className="lg:col-span-3 flex flex-col min-h-0 bg-[#131318]">
          {/* Inspector Tabs */}
          <div className="flex border-b border-zinc-800 bg-[#17171D] text-[11px] font-medium shrink-0">
            <button
              type="button"
              onClick={() => setRightTab('mission')}
              className={`flex-1 py-2.5 flex items-center justify-center gap-1 border-b-2 cursor-pointer transition-colors ${
                rightTab === 'mission'
                  ? 'border-[#D97757] text-[#F29D80]'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Mission
            </button>
            <button
              type="button"
              onClick={() => setRightTab('context')}
              className={`flex-1 py-2.5 flex items-center justify-center gap-1 border-b-2 cursor-pointer transition-colors ${
                rightTab === 'context'
                  ? 'border-[#D97757] text-[#F29D80]'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              Context
            </button>
            <button
              type="button"
              onClick={() => setRightTab('trace')}
              className={`flex-1 py-2.5 flex items-center justify-center gap-1 border-b-2 cursor-pointer transition-colors ${
                rightTab === 'trace'
                  ? 'border-[#D97757] text-[#F29D80]'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              Trace ({wireEvents.length})
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-4 text-xs">
            {/* TAB 1: MISSION & AUTOMATED VERIFIER */}
            {rightTab === 'mission' && (
              <>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono-code text-[10px] font-bold uppercase text-[#F29D80]">
                      {activeLab.moduleId.toUpperCase()} · {activeLab.difficulty} · {activeLab.estimatedMin}m
                    </span>
                    <button
                      type="button"
                      onClick={() => onJumpToLesson(activeLab.moduleId, activeLab.screenId)}
                      className="text-[11px] text-zinc-400 hover:text-[#F29D80] underline cursor-pointer"
                    >
                      Read Lesson
                    </button>
                  </div>
                  <h2 className="text-sm font-semibold text-zinc-100 mb-1.5">{activeLab.title}</h2>
                  <p className="text-zinc-400 leading-relaxed">{activeLab.brief}</p>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Objectives
                  </div>
                  {activeLab.objectives.map((obj, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-zinc-300 leading-snug">
                      <span className="mt-0.5 text-[#D97757]">•</span>
                      <span>{obj}</span>
                    </div>
                  ))}
                </div>

                {/* Automated Verification Results */}
                {verifyResults && (
                  <div className="space-y-2 pt-2 border-t border-zinc-800">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      Verifier Checks ({verifyResults.filter((r) => r.passed).length}/{verifyResults.length})
                    </div>
                    {verifyResults.map((r) => (
                      <div
                        key={r.id}
                        className={`p-2.5 rounded-lg border ${
                          r.passed
                            ? 'bg-emerald-950/35 border-emerald-500/40'
                            : 'bg-rose-950/35 border-rose-500/40'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-semibold text-[11.5px]">
                          {r.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          )}
                          <span className={r.passed ? 'text-emerald-200' : 'text-rose-200'}>
                            {r.label}
                          </span>
                        </div>
                        <div className="text-[11px] text-zinc-400 mt-1 leading-snug">{r.detail}</div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Progressive Hints */}
                <div className="pt-2 border-t border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                      Progressive Hints
                    </span>
                    {revealedHints < activeLab.hints.length && (
                      <button
                        type="button"
                        onClick={() => setRevealedHints((h) => h + 1)}
                        className="text-[11px] text-amber-300 hover:underline cursor-pointer"
                      >
                        Reveal Hint {revealedHints + 1}/{activeLab.hints.length}
                      </button>
                    )}
                  </div>
                  {activeLab.hints.slice(0, revealedHints).map((hint, hi) => (
                    <div
                      key={hi}
                      className="p-2.5 rounded-lg bg-amber-950/25 border border-amber-500/30 text-[11px] text-amber-200 leading-relaxed"
                    >
                      <strong>Hint {hi + 1}:</strong> {hint}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* TAB 2: LIVE CONTEXT WINDOW & COST METER */}
            {rightTab === 'context' && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-zinc-300 font-semibold">Context Window</span>
                    <span className="font-mono-code text-[11px] text-[#F29D80]">
                      {totalUsedTokens.toLocaleString()} / {(contextBreakdown.totalLimit / 1000).toFixed(0)}k
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        ctxPct > 80 ? 'bg-rose-500' : ctxPct > 55 ? 'bg-amber-400' : 'bg-emerald-400'
                      }`}
                      style={{ width: `${ctxPct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1">
                    {ctxPct.toFixed(1)}% utilized · Est. turn cost: ${contextBreakdown.estimatedCostUsd.toFixed(4)}
                  </div>
                </div>

                {/* CLAUDE.md Dilution Watch */}
                <div
                  className={`p-3 rounded-xl border ${
                    contextBreakdown.claudeMdDiluted
                      ? 'bg-rose-950/35 border-rose-500/50'
                      : 'bg-zinc-900 border-zinc-800'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
                    <span className="font-mono-code text-zinc-200">CLAUDE.md Health</span>
                    <span
                      className={
                        contextBreakdown.claudeMdDiluted ? 'text-rose-300' : 'text-emerald-300'
                      }
                    >
                      {contextBreakdown.claudeMdLines} lines
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    {contextBreakdown.claudeMdDiluted
                      ? '⚠ Exceeds ~250 lines! Critical rules risk dilution. Extract path-specific guidance into .claude/rules/ with YAML paths:.'
                      : '✓ Concise universal instructions loaded cleanly at session start.'}
                  </p>
                </div>

                {/* Token Breakdown Table */}
                <div className="space-y-1.5 font-mono-code text-[11px]">
                  <div className="flex justify-between text-zinc-400">
                    <span>System prompt</span>
                    <span>{contextBreakdown.systemPromptTokens.toLocaleString()} tok</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>CLAUDE.md</span>
                    <span>{contextBreakdown.claudeMdTokens.toLocaleString()} tok</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Active rules ({contextBreakdown.loadedRules.length})</span>
                    <span>
                      {contextBreakdown.loadedRules.reduce((s, r) => s + r.tokens, 0).toLocaleString()} tok
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>MCP tool schemas</span>
                    <span>{contextBreakdown.mcpSchemaTokens.toLocaleString()} tok</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Session history</span>
                    <span>{contextBreakdown.historyTokens.toLocaleString()} tok</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Tool results</span>
                    <span>{contextBreakdown.toolResultTokens.toLocaleString()} tok</span>
                  </div>
                  <div className="flex justify-between text-violet-300 pt-1 border-t border-zinc-800">
                    <span>Thinking ({effort})</span>
                    <span>{contextBreakdown.thinkingTokens.toLocaleString()} out tok</span>
                  </div>
                </div>

                {/* Model & Thinking Controls */}
                <div className="pt-3 border-t border-zinc-800 space-y-2.5">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-zinc-500 mb-1">
                      Model Tier
                    </label>
                    <select
                      value={model}
                      onChange={(e) => setModel(e.target.value as ModelTierId)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#1B1B22] border border-zinc-700 text-xs text-zinc-100"
                    >
                      {(Object.keys(MODEL_CATALOG) as ModelTierId[]).map((id) => (
                        <option key={id} value={id}>
                          {MODEL_CATALOG[id].label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-zinc-500 mb-1">
                      Adaptive Thinking Effort
                    </label>
                    <div className="grid grid-cols-4 gap-1">
                      {(['off', 'low', 'medium', 'high'] as ThinkingEffort[]).map((ef) => (
                        <button
                          key={ef}
                          type="button"
                          onClick={() => setEffort(ef)}
                          className={`py-1 rounded text-[11px] font-mono-code capitalize cursor-pointer ${
                            effort === ef
                              ? 'bg-[#D97757] text-white font-semibold'
                              : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                          }`}
                        >
                          {ef}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: PERMISSIONS, HOOKS & API WIRE TRACE */}
            {rightTab === 'trace' && (
              <div className="space-y-3">
                <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-400">
                  <strong className="text-zinc-200">Precedence:</strong> Enterprise &gt; Local &gt; Project &gt; User.
                  <br />
                  <strong className="text-rose-300">Rule:</strong> PreToolUse (exit 2) &amp; Deny ALWAYS override Allow.
                </div>

                {wireEvents.length === 0 ? (
                  <div className="text-center py-8 text-zinc-500">
                    Run a prompt or slash command to inspect live permission evaluations, hook payloads, and SSE wire events.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {[...wireEvents].reverse().map((ev) => (
                      <div
                        key={ev.id}
                        className={`p-2.5 rounded-lg border font-mono-code text-[10.5px] ${
                          ev.status === 'blocked'
                            ? 'bg-rose-950/35 border-rose-500/40'
                            : ev.status === 'warning'
                              ? 'bg-amber-950/30 border-amber-500/40'
                              : 'bg-[#17171E] border-zinc-800'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] mb-1">
                          <span className="font-bold text-[#F29D80]">{ev.eventType}</span>
                          <span className="uppercase text-zinc-500">{ev.direction}</span>
                        </div>
                        <div className="text-zinc-300 mb-1.5">{ev.summary}</div>
                        <pre className="p-2 rounded bg-black/40 text-zinc-400 overflow-x-auto text-[10px]">
                          {ev.payload}
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Authentic Claude Code Bottom Status Bar */}
      <div className="h-8 px-3 bg-[#15151B] border-t border-zinc-800 flex items-center justify-between text-[11px] font-mono-code shrink-0 overflow-x-auto gap-4">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              const next = MODE_ORDER[(MODE_ORDER.indexOf(mode) + 1) % MODE_ORDER.length];
              setMode(next);
              onSetLabMode(activeLab.id, next);
            }}
            title="Click or press Shift+Tab to cycle Claude Code permission modes"
            className={`px-2 py-0.5 rounded border text-[10.5px] font-semibold cursor-pointer transition-colors ${MODE_META[mode].color}`}
          >
            {MODE_META[mode].badge}
          </button>
          <span className="text-zinc-500 hidden sm:inline">Shift+Tab to cycle mode</span>
        </div>

        <div className="flex items-center gap-4 text-zinc-400 shrink-0">
          <span>{model}</span>
          <span>effort:{effort}</span>
          <span>ctx:{ctxPct.toFixed(0)}%</span>
          <span>${contextBreakdown.estimatedCostUsd.toFixed(4)}</span>
        </div>
      </div>

      {/* Create New Virtual File Modal */}
      {newFileModal && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#18181F] border border-zinc-700 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-100">Create Virtual Workspace File</h3>
              <button type="button" onClick={() => setNewFileModal(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder=".claude/rules/database.md"
              className="w-full px-3 py-2 rounded-lg bg-[#0F0F13] border border-zinc-700 font-mono-code text-xs text-zinc-100 focus:outline-none focus:border-[#D97757]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewFileModal(false)}
                className="px-3 py-1.5 rounded-lg bg-zinc-800 text-xs text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateNewFile}
                className="px-3 py-1.5 rounded-lg bg-[#D97757] text-xs font-semibold text-white cursor-pointer"
              >
                Create File
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Optional Live Anthropic API (BYOK) Modal */}
      {showApiModal && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#18181F] border border-zinc-700 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-100">Studio Execution Engine</h3>
              <button type="button" onClick={() => setShowApiModal(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              By default, Claude Code Studio runs 100% offline with a deterministic simulator covering all 21 labs, slash commands, permission modes, hooks, and verifiers. Optionally, enable <strong>Live Anthropic API (BYOK)</strong> to chat with live Claude against your virtual files (key is kept strictly in browser <code className="text-zinc-200">sessionStorage</code>, never committed or saved to disk).
            </p>
            <label className="flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
              <input
                type="checkbox"
                checked={liveApiEnabled}
                onChange={(e) => onSetLiveApiEnabled(e.target.checked)}
                className="accent-[#D97757]"
              />
              Enable Live Anthropic API (BYOK) for free-form prompts
            </label>
            {liveApiEnabled && (
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Anthropic API Key (sessionStorage only)</label>
                <input
                  type="password"
                  value={apiKeyInput}
                  onChange={(e) => {
                    setApiKeyInput(e.target.value);
                    sessionStorage.setItem('ccdf_byok_key', e.target.value);
                  }}
                  placeholder="sk-ant-api03-..."
                  className="w-full px-3 py-2 rounded-lg bg-[#0F0F13] border border-zinc-700 font-mono-code text-xs text-zinc-100 focus:outline-none focus:border-[#D97757]"
                />
              </div>
            )}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowApiModal(false)}
                className="px-4 py-1.5 rounded-lg bg-[#D97757] text-xs font-semibold text-white cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

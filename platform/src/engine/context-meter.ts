import type { ContextBreakdown, ModelTierId, ThinkingEffort } from '../types/studio';

export const MODEL_CATALOG: Record<
  ModelTierId,
  { label: string; tier: string; inputPerMTok: number; outputPerMTok: number; contextLimit: number; note: string }
> = {
  'claude-haiku-4-5-20251001': {
    label: 'Claude Haiku 4.5 (pinned)',
    tier: 'Haiku',
    inputPerMTok: 1.0,
    outputPerMTok: 5.0,
    contextLimit: 200_000,
    note: 'Fast & low-cost for classification, extraction, and high-volume tasks.',
  },
  'claude-sonnet-4-6': {
    label: 'Claude Sonnet 4.6',
    tier: 'Sonnet',
    inputPerMTok: 3.0,
    outputPerMTok: 15.0,
    contextLimit: 200_000,
    note: 'Balanced production default. Step up or down only when evals prove it.',
  },
  'claude-opus-4-6': {
    label: 'Claude Opus 4.6',
    tier: 'Opus',
    inputPerMTok: 15.0,
    outputPerMTok: 75.0,
    contextLimit: 200_000,
    note: 'Demanding multi-step architecture, complex debugging, and deep reasoning.',
  },
  'claude-fable-4-8': {
    label: 'Claude Fable 4.8',
    tier: 'Fable',
    inputPerMTok: 25.0,
    outputPerMTok: 100.0,
    contextLimit: 200_000,
    note: 'Maximum intelligence tier for the hardest agentic & reasoning workloads.',
  },
};

export function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.ceil(text.length / 3.8);
}

/**
 * Parses YAML frontmatter `paths:` list from `.claude/rules/*.md` files.
 * Per M3 S05: rules WITH `paths:` load ONLY when working with matching files;
 * rules WITHOUT `paths:` load unconditionally at session start just like CLAUDE.md!
 */
export function parseRulePaths(content: string): string[] {
  const fmMatch = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) return [];
  const yaml = fmMatch[1];
  const paths: string[] = [];
  const lines = yaml.split(/\r?\n/);
  let inPaths = false;
  for (const line of lines) {
    if (/^\s*paths\s*:/.test(line)) {
      inPaths = true;
      const inline = line.replace(/^\s*paths\s*:/, '').trim();
      if (inline.startsWith('[') && inline.endsWith(']')) {
        inline
          .slice(1, -1)
          .split(',')
          .map((s) => s.trim().replace(/^["']|["']$/g, ''))
          .filter(Boolean)
          .forEach((p) => paths.push(p));
        inPaths = false;
      }
      continue;
    }
    if (inPaths) {
      const m = line.match(/^\s*-\s*["']?([^"']+)["']?\s*$/);
      if (m) {
        paths.push(m[1].trim());
      } else if (line.trim() && !line.trim().startsWith('#')) {
        inPaths = false;
      }
    }
  }
  return paths;
}

export function globMatchesPath(glob: string, filePath: string): boolean {
  const normalizedGlob = glob.replace(/^\.\//, '');
  const normalizedFile = filePath.replace(/^\.\//, '');
  const regexStr = normalizedGlob
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*\*\//g, '(?:.*/)?')
    .replace(/\*\*/g, '.*')
    .replace(/\*/g, '[^/]*');
  return new RegExp(`^${regexStr}$`).test(normalizedFile);
}

export function computeContextBreakdown(params: {
  files: Record<string, string>;
  activeTouchedPaths: string[];
  model: ModelTierId;
  effort: ThinkingEffort;
  historyTokens: number;
  toolResultTokens: number;
  promptCacheActive?: boolean;
}): ContextBreakdown {
  const { files, activeTouchedPaths, model, effort, historyTokens, toolResultTokens, promptCacheActive = false } = params;
  const spec = MODEL_CATALOG[model] ?? MODEL_CATALOG['claude-sonnet-4-6'];

  const systemPromptTokens = 1850;
  const claudeMd = files['CLAUDE.md'] ?? '';
  const claudeMdLines = claudeMd ? claudeMd.split(/\r?\n/).length : 0;
  const claudeMdTokens = estimateTokens(claudeMd);
  const claudeMdDiluted = claudeMdLines > 250;

  // Evaluate .claude/rules/*.md files
  const loadedRules: ContextBreakdown['loadedRules'] = [];
  for (const [filePath, content] of Object.entries(files)) {
    if (!filePath.startsWith('.claude/rules/') || !filePath.endsWith('.md')) continue;
    const globs = parseRulePaths(content);
    const isScoped = globs.length > 0;
    const isLoaded = !isScoped || activeTouchedPaths.some((tp) => globs.some((g) => globMatchesPath(g, tp)));
    if (isLoaded) {
      loadedRules.push({
        path: filePath,
        globs,
        tokens: estimateTokens(content),
        scoped: isScoped,
      });
    }
  }

  // Evaluate MCP schema token cost from .mcp.json
  let mcpSchemaTokens = 0;
  if (files['.mcp.json']) {
    try {
      const mcp = JSON.parse(files['.mcp.json']);
      const serverCount = Object.keys(mcp.mcpServers ?? {}).length;
      // Each connected MCP server contributes tool schemas into context (~1,400–2,400 tokens/server)
      mcpSchemaTokens = serverCount * 1850;
    } catch {
      mcpSchemaTokens = 0;
    }
  }

  const thinkingTokens =
    effort === 'off' ? 0 : effort === 'low' ? 900 : effort === 'medium' ? 2800 : 7200;

  const totalInputTokens =
    systemPromptTokens +
    claudeMdTokens +
    loadedRules.reduce((sum, r) => sum + r.tokens, 0) +
    mcpSchemaTokens +
    historyTokens +
    toolResultTokens;

  const effectiveInputRate = promptCacheActive ? spec.inputPerMTok * 0.25 : spec.inputPerMTok;
  const estimatedCostUsd =
    (totalInputTokens / 1_000_000) * effectiveInputRate +
    ((thinkingTokens + 650) / 1_000_000) * spec.outputPerMTok;

  return {
    totalLimit: spec.contextLimit,
    systemPromptTokens,
    claudeMdTokens,
    claudeMdLines,
    claudeMdDiluted,
    loadedRules,
    mcpSchemaTokens,
    historyTokens,
    thinkingTokens,
    toolResultTokens,
    promptCacheActive,
    estimatedCostUsd,
  };
}

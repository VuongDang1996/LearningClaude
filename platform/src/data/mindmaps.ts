export interface ChapterMindMap {
  moduleId: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  imagePath: string;
  downloadName: string;
  keyBranches: string[];
}

export const CHAPTER_MINDMAPS: ChapterMindMap[] = [
  {
    moduleId: 'm1',
    shortLabel: 'M1',
    title: 'Module 1: MSO Foundations',
    subtitle: 'Tokens, context ceiling, sampling non-determinism, Claude model tiers vs adaptive thinking, prompting modes, and API request shapes.',
    imagePath: '/mindmaps/m1-mindmap.jpg',
    downloadName: 'M1-MSO-Foundations-MindMap.jpg',
    keyBranches: [
      'How LLMs Behave (Tokens, Context Window, Sampling)',
      'Models & Reasoning (Haiku/Sonnet/Opus/Fable vs Adaptive Thinking)',
      'Prompting Modes (Zero-shot, One-shot, Multi-shot)',
      'Technical Substrate (SDK vs REST, Streaming, Async, Batches)',
    ],
  },
  {
    moduleId: 'm2',
    shortLabel: 'M2',
    title: 'Module 2: Production-Grade Prompting, Agents & Tool-use',
    subtitle: 'Four prompting techniques + structured outputs, extended thinking carry-back, tool schemas, safe SSE streaming, context compaction, agent wiring, and multimodal batches.',
    imagePath: '/mindmaps/m2-mindmap.jpg',
    downloadName: 'M2-Prompting-Agents-ToolUse-MindMap.jpg',
    keyBranches: [
      'Prompt Craft & Structured Outputs (json_schema, strict: true)',
      'Extended Thinking & Signature Carry-Back Rule',
      'Tool Schemas & Safe SSE Stream Reassembly',
      'Context Engineering, Compaction, Memory & Skills',
      'Production Agent Loops & HITL Gates',
      'Multimodal Images/PDFs & Message Batches',
    ],
  },
  {
    moduleId: 'm3',
    shortLabel: 'M3',
    title: 'Module 3: Claude Code, MCP & Integration',
    subtitle: 'Explore-Plan-Code loop, 6 permission modes & 4-level hierarchy, CLAUDE.md vs scoped rules vs PreToolUse hooks vs subagents, portable skills/plugins, MCP servers, and enterprise auth.',
    imagePath: '/mindmaps/m3-mindmap.jpg',
    downloadName: 'M3-Claude-Code-MCP-Integration-MindMap.jpg',
    keyBranches: [
      'Permission Modes & 4-Level Settings Precedence',
      'Durable Context (CLAUDE.md, .claude/rules/, Hooks, Subagents)',
      'Packaging Portable Skills ($CLAUDE_PROJECT_DIR) & Plugins',
      'MCP Servers (Transports, Scopes, Per-Tool Rules, Secret Hygiene)',
      'Enterprise Auth, OAuth & Regulated Modernization',
    ],
  },
  {
    moduleId: 'm4',
    shortLabel: 'M4',
    title: 'Module 4: Production Engineering, Evals & Security',
    subtitle: 'Design doc decisions, eval datasets & calibrated LLM judges, multi-level seam testing, retriable vs terminal retries, model routing & 15x multi-agent budgets, and prompt-injection defenses.',
    imagePath: '/mindmaps/m4-mindmap.jpg',
    downloadName: 'M4-Production-Engineering-Evals-Security-MindMap.jpg',
    keyBranches: [
      'Design Doc, Evals & Calibrated LLM-as-Judge',
      'Testing Levels (Unit, Functional, Integration Seams, E2E) & Tracing',
      'Failure Handling (429/529 Retriable vs 400/401 Terminal, is_error)',
      'Model Routing, Prompt Caching & Multi-Agent Cost Budgets',
      'Prompt Injection Defense, PreToolUse Guardrails & Sandboxing',
    ],
  },
  {
    moduleId: 'm5',
    shortLabel: 'M5',
    title: 'Module 5: Accelerators & IP Contribution',
    subtitle: 'Packaging reusable accelerators, contribution readiness & channels, requirements & lifecycle gating, 6 deployment platforms & version pinning, platform comparison, and trust boundaries.',
    imagePath: '/mindmaps/m5-mindmap.jpg',
    downloadName: 'M5-Accelerators-IP-Contribution-MindMap.jpg',
    keyBranches: [
      'Packaging Reusable Accelerators (Template, MCP, Eval Suite)',
      'Contributing Back (Cookbook vs MCP Repo, Maintainer Bar)',
      'Requirements Extraction & Systems Lifecycle Gates',
      'Deployment Platforms (API, Bedrock, Vertex) & Snapshot Pinning',
      'Multi-Component Trust Boundaries (treat_as_data, Least Privilege)',
    ],
  },
];

export function getMindMapByModule(moduleId: string): ChapterMindMap | undefined {
  return CHAPTER_MINDMAPS.find((m) => m.moduleId === moduleId);
}

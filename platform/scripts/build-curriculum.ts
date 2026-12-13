import fs from 'node:fs';
import path from 'node:path';
import type {
  ContentBlock,
  CourseModule,
  CourseScreen,
  CurriculumData,
  GlossaryEntry,
  ReferenceTableEntry,
  ScreenKind,
  TopicCluster,
} from '../src/types/curriculum.ts';

const ROOT_DIR = path.resolve(import.meta.dirname, '..', '..');
const OUT_DIR = path.resolve(import.meta.dirname, '..', 'src', 'data', 'generated');

const MODULE_SPECS = [
  {
    id: 'm1',
    number: 1,
    shortLabel: 'M1',
    file: '01-mso-foundations.md',
    title: 'MSO Foundations',
    subtitle: 'Tokens, context windows, sampling, model tiers, prompting modes, and the technical substrate.',
    totalMinutes: 57,
  },
  {
    id: 'm2',
    number: 2,
    shortLabel: 'M2',
    file: '02-production-grade-prompting-agents-tool-use.md',
    title: 'Production-Grade Prompting, Agents & Tool-use',
    subtitle: 'Prompting craft, extended thinking, tool schemas, streaming, context engineering, agent loops, memory, and multimodal batches.',
    totalMinutes: 209,
  },
  {
    id: 'm3',
    number: 3,
    shortLabel: 'M3',
    file: '03-claude-code-mcp-integration.md',
    title: 'Claude Code, MCP & Integration',
    subtitle: 'Permission modes, durable project context (CLAUDE.md, rules, hooks, subagents), skills/plugins, MCP servers, and enterprise auth.',
    totalMinutes: 142,
  },
  {
    id: 'm4',
    number: 4,
    shortLabel: 'M4',
    file: '04-production-engineering-evals-security.md',
    title: 'Production Engineering, Evals & Security',
    subtitle: 'Design documents, evals & calibrated judges, testing & tracing, failure retries, cost budgets, and prompt-injection defenses.',
    totalMinutes: 211,
  },
  {
    id: 'm5',
    number: 5,
    shortLabel: 'M5',
    file: '05-accelerators-ip-contribution.md',
    title: 'Accelerators & IP Contribution',
    subtitle: 'Packaging reusable accelerators, contribution readiness, deployment platforms, model version pinning, and multi-component trust boundaries.',
    totalMinutes: 155,
  },
];

// Deep-link mapping from course screens to interactive Claude Code Studio labs
const SCREEN_TO_LABS: Record<string, string[]> = {
  'm1-s02': ['lab-01'],
  'm1-s04': ['lab-01'],
  'm1-s05': ['lab-02'],
  'm2-s02': ['lab-03'],
  'm2-s03': ['lab-03'],
  'm2-s04': ['lab-03'],
  'm2-s05': ['lab-04'],
  'm2-s06': ['lab-04'],
  'm2-s07': ['lab-05'],
  'm2-s08': ['lab-05'],
  'm2-s09': ['lab-05'],
  'm2-s10': ['lab-06'],
  'm2-s11': ['lab-06'],
  'm2-s12': ['lab-06'],
  'm2-s13': ['lab-07'],
  'm2-s14': ['lab-07'],
  'm2-s15': ['lab-07'],
  'm2-s16': ['lab-08'],
  'm2-s22': ['lab-08'],
  'm2-s23': ['lab-08'],
  'm3-s02': ['lab-09'],
  'm3-s03': ['lab-09'],
  'm3-s04': ['lab-09'],
  'm3-s05': ['lab-10', 'lab-11'],
  'm3-s06': ['lab-10'],
  'm3-s07': ['lab-11'],
  'm3-s08': ['lab-12'],
  'm3-s09': ['lab-12'],
  'm3-s10': ['lab-12'],
  'm3-s11': ['lab-12'],
  'm3-s12': ['lab-13'],
  'm3-s13': ['lab-13'],
  'm3-s14': ['lab-13'],
  'm3-s15': ['lab-13'],
  'm3-s16': ['lab-13'],
  'm3-s18': ['lab-14'],
  'm3-s19': ['lab-14'],
  'm4-s02': ['lab-15'],
  'm4-s03': ['lab-15'],
  'm4-s04': ['lab-15'],
  'm4-s05': ['lab-16'],
  'm4-s06': ['lab-16'],
  'm4-s07': ['lab-16'],
  'm4-s08': ['lab-17'],
  'm4-s09': ['lab-17'],
  'm4-s10': ['lab-17'],
  'm4-s11': ['lab-17'],
  'm4-s12': ['lab-17'],
  'm4-s14': ['lab-18'],
  'm4-s15': ['lab-18'],
  'm4-s16': ['lab-18'],
  'm4-s17': ['lab-18'],
  'm4-s18': ['lab-18'],
  'm5-s02': ['lab-19'],
  'm5-s03': ['lab-19'],
  'm5-s04': ['lab-19'],
  'm5-s05': ['lab-19'],
  'm5-s08': ['lab-20'],
  'm5-s09': ['lab-20'],
  'm5-s10': ['lab-20'],
  'm5-s11': ['lab-20'],
  'm5-s12': ['lab-20'],
  'm5-s14': ['lab-21'],
  'm5-s15': ['lab-21'],
  'm5-s16': ['lab-21'],
  'm5-s17': ['lab-21'],
  'm5-s18': ['lab-21'],
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function parseMetaTag(rawMeta: string): { kind: ScreenKind; topicCluster: string; durationMin: number } {
  let clean = rawMeta.trim();
  let durationMin = 5;
  const durMatch = clean.match(/[·\s](\d+)\s*min$/i);
  if (durMatch) {
    durationMin = parseInt(durMatch[1], 10);
    clean = clean.slice(0, durMatch.index).trim();
  }

  const prefixes: [RegExp, ScreenKind][] = [
    [/^Module\s*\d+\s*Orientation/i, 'orientation'],
    [/^Orientation/i, 'orientation'],
    [/^Teaching/i, 'teaching'],
    [/^Watch Out/i, 'watch-out'],
    [/^Checkpoint/i, 'checkpoint'],
    [/^Quiz/i, 'quiz'],
    [/^Exercise/i, 'exercise'],
    [/^Cumulative/i, 'cumulative'],
    [/^Recap/i, 'recap'],
    [/^Glossary/i, 'glossary'],
    [/^Module Complete/i, 'complete'],
  ];

  let kind: ScreenKind = 'teaching';
  let topic = clean;
  for (const [regex, mappedKind] of prefixes) {
    if (regex.test(clean)) {
      kind = mappedKind;
      topic = clean.replace(regex, '').trim();
      break;
    }
  }

  // Strip stray leading "Developer Module N" or "Module N"
  topic = topic
    .replace(/^Developer\s+Module\s*\d+\s*/i, '')
    .replace(/^Module\s*\d+\s*/i, '')
    .replace(/^Developer\s+Path\s*/i, 'Module Wrap-up')
    .replace(/^·\s*/, '')
    .trim();

  if (!topic) {
    if (kind === 'orientation') topic = 'Module Orientation';
    else if (kind === 'complete') topic = 'Module Wrap-up';
    else if (kind === 'glossary') topic = 'Key Terms';
    else if (kind === 'recap') topic = 'Key Takeaways';
    else topic = 'Core Concepts';
  }

  // Normalize close variants so screens cluster cleanly in the sidebar
  const clusterNormalize: Record<string, string> = {
    'Packaging a reusable accelerator': 'Packaging for Reuse',
    'Contributing back to the ecosystem': 'Contributing Back',
    'Deployment platform and versioning': 'Deployment & Versioning',
    'Comparing platforms on latency, compliance, and cost': 'Comparing Platforms',
    'Multi-component app and trust boundaries': 'Trust Boundaries',
    'All topics': 'Cumulative & Wrap-up',
    'Module-Wide': 'Cumulative Hardening',
    'Module 4': 'Key Takeaways',
    'Eight takeaways': 'Key Takeaways',
    'Five Takeaways': 'Key Takeaways',
    'Key Terms': 'Key Takeaways & Glossary',
    'Key Takeaways': 'Key Takeaways & Glossary',
    'Module Wrap-up': 'Key Takeaways & Glossary',
  };

  const normalizedTopic = clusterNormalize[topic] ?? topic;
  return { kind, topicCluster: normalizedTopic, durationMin };
}

function isSkilljarUiChrome(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  return (
    /^(Submit quiz|Submit|Reveal model answer|Compare with model answer)(\s+Skip for now.*)?$/i.test(trimmed) ||
    /^Review module Start over/i.test(trimmed) ||
    /^All three defects landed · pass/i.test(trimmed) ||
    /^Correct assembly Missing /i.test(trimmed) ||
    /^All three correct Missed /i.test(trimmed)
  );
}

function detectCodeLine(line: string): { isCode: boolean; language: string; formatted: string } {
  const t = line.trim();

  // JSON config blocks (settings.json, .mcp.json, dataset.json, tool schemas)
  if (
    (t.startsWith('{') && t.endsWith('}') && (t.includes('":') || t.includes('permissions') || t.includes('mcpServers') || t.includes('hooks'))) ||
    (t.startsWith('[') && t.endsWith(']') && t.includes('{') && t.includes('":'))
  ) {
    try {
      const parsed = JSON.parse(t);
      return { isCode: true, language: 'json', formatted: JSON.stringify(parsed, null, 2) };
    } catch {
      // Pretty-format semi-valid JSON with blanks like "________"
      const formatted = t
        .replace(/\{\s*/g, '{\n  ')
        .replace(/\s*\}/g, '\n}')
        .replace(/,\s*"/g, ',\n  "');
      return { isCode: true, language: 'json', formatted };
    }
  }

  // YAML frontmatter / SKILL.md snippet
  if (t.startsWith('--- ') && t.includes(' ---')) {
    const formatted = t
      .replace(/^---\s+/, '---\n')
      .replace(/\s+---\s*/, '\n---\n')
      .replace(/\s+(paths|name|description):/g, '\n$1:')
      .replace(/\s+-\s+"/g, '\n  - "')
      .replace(/\s+##\s+/g, '\n## ')
      .replace(/\s+(\d+\.\s+)/g, '\n$1');
    return { isCode: true, language: 'yaml', formatted: formatted.trim() };
  }

  // Inline Python snippets
  if (
    /^(#\s|def\s|import\s|from\s|class\s|client\.|messages\s*=|tools\s*=|model\s*=|api_key\s*=|agent_role\s*=|fetched\s*=|deploy\()/.test(t) &&
    (t.includes('def ') || t.includes('import ') || t.includes('return ') || t.includes(' = ') || t.includes('client.') || t.includes('Agent(') || t.includes('MCPServer('))
  ) {
    const formatted = formatFlattenedPython(t);
    return { isCode: true, language: 'python', formatted };
  }

  // Prompt snippet lines: System: "..." User: <...>
  if (/^System:\s*".*"\s*(<|User:)/.test(t)) {
    const formatted = t
      .replace(/\s+(User:)/g, '\n\n$1')
      .replace(/\s+(<sample_input>)/g, '\n\n$1')
      .replace(/\s+(<ideal_output>)/g, '\n$1')
      .replace(/\s+(<ticket>)/g, '\n$1');
    return { isCode: true, language: 'xml', formatted };
  }

  return { isCode: false, language: 'text', formatted: t };
}

function formatFlattenedPython(raw: string): string {
  // Cleanly re-indent flattened Skilljar Python one-liners while preserving readability
  let s = raw
    .replace(/\s+# --- /g, '\n\n# --- ')
    .replace(/\s+(def\s+\w+\()/g, '\n\n$1')
    .replace(/\s+(import\s+\w+)/g, '\n$1')
    .replace(/\s+(return\s+)/g, '\n    $1')
    .replace(/\s+(while True:)/g, '\n    $1')
    .replace(/\s+(with\s+client\.)/g, '\n        $1')
    .replace(/\s+(for\s+\w+\s+in\s+)/g, '\n        $1')
    .replace(/\s+(if\s+[^:]+:)/g, '\n            $1')
    .replace(/\s+(elif\s+[^:]+:)/g, '\n            $1')
    .replace(/\s+(else:)/g, '\n            $1')
    .replace(/\s+(try:)/g, '\n    $1')
    .replace(/\s+(except\s+[^:]+:)/g, '\n    $1')
    .replace(/\s+(messages\.append\()/g, '\n        $1')
    .replace(/\s+(response\s*=\s*)/g, '\n        $1')
    .replace(/\s+(result\s*=\s*)/g, '\n            $1')
    .replace(/\s+(deploy\()/g, '\n\n$1')
    .replace(/\s+(fetched\s*=\s*)/g, '\n\n$1')
    .replace(/\s+(next_call\()/g, '\n$1')
    .replace(/\s+(assert\s+)/g, '\n\n$1')
    .replace(/\s+(mcp_server\s*=\s*)/g, '\n\n$1')
    .replace(/\s+(api_key\s*=\s*)/g, '\n$1')
    .replace(/\s+(agent_role\s*=\s*)/g, '\n\n$1')
    .replace(/\s+(model\s*=\s*")/g, '\n$1')
    .replace(/\s+(#\s+(?:Pre-4\.6|BLANK|components|MCP server|secret|identity|verify|multi-component|Packaged))/g, '\n\n$1');

  return s.trim();
}

function cleanGluedListItem(text: string): string {
  // Fix "- 1Explain..." -> "Explain..."
  return text.replace(/^\d+(?=[A-Z])/, '').trim();
}

function parseTranscriptLine(text: string): { speaker: string; text: string; kind: 'user' | 'claude' | 'system' | 'action' | 'error' }[] | null {
  if (!/(Dev:|User:|Claude Code:|Claude Code action:|Session context window loaded:)/.test(text)) {
    return null;
  }
  const regex = /(Dev:|User:|Claude Code action:|Claude Code:|Session context window loaded:|Path restriction from CLAUDE\.md[^:]*:|Agent:|System:|Fetched page:)/g;
  const parts = text.split(regex).filter((p) => p.trim().length > 0);
  if (parts.length < 4) return null;

  const entries: { speaker: string; text: string; kind: 'user' | 'claude' | 'system' | 'action' | 'error' }[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    const speaker = (parts[i] ?? '').replace(/:$/, '').trim();
    const content = (parts[i + 1] ?? '').trim();
    if (!content) continue;
    let kind: 'user' | 'claude' | 'system' | 'action' | 'error' = 'system';
    if (/^(Dev|User)$/i.test(speaker)) kind = 'user';
    else if (/action/i.test(speaker)) kind = 'action';
    else if (/Claude|Agent/i.test(speaker)) kind = 'claude';
    else if (/Path restriction/i.test(speaker)) kind = 'error';
    entries.push({ speaker, text: content, kind });
  }
  return entries.length >= 2 ? entries : null;
}

function parseMarkdownBlocks(
  lines: string[],
  screenKind: ScreenKind,
  moduleId: string,
  moduleTitle: string,
  screenId: string,
  screenTitle: string,
  topicCluster: string,
  collectedTables: ReferenceTableEntry[],
  collectedGlossary: GlossaryEntry[],
): ContentBlock[] {
  const blocks: ContentBlock[] = [];
  let i = 0;
  let lastHeading = screenTitle;

  // Special handling for Glossary screens
  if (screenKind === 'glossary') {
    const items: { term: string; definition: string }[] = [];
    const nonEmpty = lines.map((l) => l.trim()).filter((l) => l && l !== '---' && !/^Alphabetical\./i.test(l));
    for (let idx = 0; idx < nonEmpty.length; idx += 2) {
      const term = nonEmpty[idx];
      const def = nonEmpty[idx + 1];
      if (term && def) {
        items.push({ term, definition: def });
        collectedGlossary.push({
          id: `${moduleId}-term-${slugify(term)}`,
          term,
          definition: def,
          moduleId,
          moduleTitle,
          screenId,
        });
      }
    }
    if (items.length > 0) {
      blocks.push({ type: 'glossary-list', items });
      return blocks;
    }
  }

  while (i < lines.length) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line || line === '---' || isSkilljarUiChrome(line)) {
      i++;
      continue;
    }

    // Special interactive permission modes tab block in M3 S02
    if (line === 'default acceptEdits plan auto dontAsk bypassPermissions') {
      const labels = ['default', 'acceptEdits', 'plan', 'auto', 'dontAsk', 'bypassPermissions'];
      const tabs: { label: string; content: string[]; fields: { key: string; value: string }[] }[] = [];
      i++;
      for (const label of labels) {
        const fields: { key: string; value: string }[] = [];
        let gathered = 0;
        while (i < lines.length && gathered < 3) {
          const fl = lines[i].trim();
          i++;
          if (!fl) continue;
          const m = fl.match(/^(What it auto-approves|What it still gates|Limitations):\s*(.+)$/);
          if (m) {
            fields.push({ key: m[1], value: m[2] });
            gathered++;
          } else {
            i--;
            break;
          }
        }
        tabs.push({ label, content: [], fields });
      }
      blocks.push({ type: 'tabs', title: 'Claude Code Permission Modes Comparison', tabs });
      continue;
    }

    // Special interactive 4 techniques tabs in M2 S02
    if (line === 'System Prompts XML Tags Few-shot Examples Output Constraints') {
      const labels = ['System Prompts', 'XML Tags', 'Few-shot Examples', 'Output Constraints'];
      const tabs: { label: string; content: string[] }[] = [];
      i++;
      for (let tIdx = 0; tIdx < labels.length; tIdx++) {
        const content: string[] = [];
        while (i < lines.length) {
          const pl = lines[i].trim();
          if (!pl) {
            i++;
            continue;
          }
          if (pl.startsWith('#')) break;
          if (tIdx < labels.length - 1 && content.length > 0 && pl.startsWith(labels[tIdx + 1].split(' ')[0])) {
            break;
          }
          content.push(pl);
          i++;
          if (tIdx !== 1 && content.length === 1) break; // XML Tags has 2 paragraphs
        }
        tabs.push({ label: labels[tIdx], content });
      }
      blocks.push({ type: 'tabs', title: 'Four Core Prompting Techniques', tabs });
      continue;
    }

    // Special Flip Cards block in M3 S05 (Mechanism -> ###### Title -> Flip ↻ -> 4 fields)
    if (line === 'Mechanism' && i + 2 < lines.length && lines.slice(i, i + 8).some((l) => l.includes('Flip ↻'))) {
      const cards: { front: string; subtitle?: string; fields: { key: string; value: string }[] }[] = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        if (!cur) {
          i++;
          continue;
        }
        if (cur !== 'Mechanism') break;
        i++; // skip "Mechanism"
        let front = '';
        const fields: { key: string; value: string }[] = [];
        while (i < lines.length) {
          const cl = lines[i].trim();
          if (!cl) {
            i++;
            continue;
          }
          if (cl === 'Mechanism' || cl.startsWith('Handles well') || cl.startsWith('####') || cl === '---') break;
          if (cl.startsWith('###### ')) {
            front = cl.replace(/^######\s+/, '').trim();
          } else if (cl.includes('Flip ↻')) {
            // skip flip hint
          } else {
            const fm = cl.match(/^(What it loads|When it runs|Context cost|Belongs here):\s*(.+)$/);
            if (fm) {
              fields.push({ key: fm[1], value: fm[2] });
            }
          }
          i++;
        }
        if (front) cards.push({ front, subtitle: 'Mechanism', fields });
      }
      if (cards.length > 0) {
        blocks.push({ type: 'flip-cards', title: 'Durable Context Mechanisms (Click to Flip)', cards });
        continue;
      }
    }

    // Markdown Table
    if (line.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('| ---')) {
      const headers = line
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim());
      i += 2; // skip header & separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const cells = lines[i]
          .trim()
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim());
        rows.push(cells);
        i++;
      }
      blocks.push({ type: 'table', headers, rows, caption: lastHeading });
      collectedTables.push({
        id: `${screenId}-tbl-${collectedTables.length + 1}`,
        moduleId,
        moduleTitle,
        screenId,
        screenTitle,
        topicCluster,
        title: lastHeading,
        headers,
        rows,
      });
      continue;
    }

    // Headings (### .. ######)
    const headingMatch = line.match(/^(#{3,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 3 | 4 | 5 | 6;
      const text = headingMatch[2].trim();
      // Special check: flattened code accidentally started with `# ` wasn't matched here since we check 3..6 hashes
      lastHeading = text;
      blocks.push({ type: 'heading', level, text, id: slugify(text) });
      i++;
      continue;
    }

    // Unordered or glued-numbered bullet list
    if (line.startsWith('- ')) {
      const items: string[] = [];
      let isOrdered = false;
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        const rawItem = lines[i].trim().slice(2).trim();
        if (/^\d+[A-Z]/.test(rawItem)) isOrdered = true;
        items.push(cleanGluedListItem(rawItem));
        i++;
      }
      blocks.push({ type: 'list', ordered: isOrdered, items });
      continue;
    }

    // Callouts (Handles well / Adds cost or complexity / Use a different approach / What to Watch Out for / Disclaimer / Forward pointer)
    const gluedCalloutMatch = line.match(
      /^(Handles well|Adds cost or complexity|Use a different approach|What to Watch Out for|Why this broke|Why it broke|Forward pointer|Disclaimer \/ Notice for Educational Content)(.*)$/
    );
    if (gluedCalloutMatch) {
      const label = gluedCalloutMatch[1];
      const remainder = gluedCalloutMatch[2].trim();
      const body: string[] = [];
      if (remainder) {
        body.push(remainder);
        i++;
      } else {
        i++;
        while (i < lines.length) {
          const next = lines[i].trim();
          if (!next) {
            i++;
            if (body.length > 0 && label !== 'What to Watch Out for' && label !== 'Disclaimer / Notice for Educational Content') {
              break;
            }
            continue;
          }
          if (
            next.startsWith('#') ||
            next === '---' ||
            /^(Handles well|Adds cost or complexity|Use a different approach|What to Watch Out for|Why this broke|Why it broke|Forward pointer)/.test(next) ||
            isSkilljarUiChrome(next)
          ) {
            break;
          }
          body.push(next);
          i++;
          if (label === 'Disclaimer / Notice for Educational Content') break;
        }
      }

      const variantMap: Record<string, ContentBlock & { type: 'callout' } extends { variant: infer V } ? V : never> = {
        'Handles well': 'handles-well',
        'Adds cost or complexity': 'adds-cost',
        'Use a different approach': 'different-approach',
        'What to Watch Out for': 'watch-out',
        'Why this broke': 'watch-out',
        'Why it broke': 'watch-out',
        'Forward pointer': 'forward-pointer',
        'Disclaimer / Notice for Educational Content': 'disclaimer',
      };

      blocks.push({
        type: 'callout',
        variant: variantMap[label] ?? 'info',
        title: label,
        body: body.length > 0 ? body : [line],
      });
      continue;
    }

    // Transcript lines (Watch Out sessions)
    const transcriptEntries = parseTranscriptLine(line);
    if (transcriptEntries) {
      blocks.push({ type: 'transcript', title: lastHeading || 'Session Trace', entries: transcriptEntries });
      i++;
      continue;
    }

    // Code lines (JSON / YAML / Python / Prompt XML)
    const codeCheck = detectCodeLine(line);
    if (codeCheck.isCode) {
      blocks.push({ type: 'code', language: codeCheck.language, code: codeCheck.formatted });
      i++;
      continue;
    }

    // Regular paragraph (also clean Skilljar glued option labels like "AThat is true..." -> "A. That is true...")
    let cleanedPara = line;
    if (/^[A-D][A-Z]/.test(cleanedPara) && screenKind !== 'teaching') {
      cleanedPara = `${cleanedPara[0]}. ${cleanedPara.slice(1)}`;
    } else if (/^[a-d][A-Z]/.test(cleanedPara) && screenKind === 'checkpoint') {
      cleanedPara = `${cleanedPara[0].toUpperCase()}. ${cleanedPara.slice(1)}`;
    }

    blocks.push({ type: 'paragraph', text: cleanedPara });
    i++;
  }

  return blocks;
}

function buildCurriculum() {
  const modules: CourseModule[] = [];
  const allGlossary: GlossaryEntry[] = [];
  const allTables: ReferenceTableEntry[] = [];
  let totalScreens = 0;
  let totalWords = 0;

  // Add curated M1 core glossary entries (M1 doesn't have an explicit Glossary screen in Skilljar)
  const m1Glossary: [string, string][] = [
    [
      'Token',
      'The atomic unit of text Claude reads, generates, and bills on. Prompts, history, tool schemas, tool results, and outputs all count in tokens; chars-per-token depends on the model tokenizer.',
    ],
    [
      'Context Window',
      'The fixed maximum token budget for a single request. Oversized inputs fail validation before generation; hitting the ceiling mid-generation stops with stop_reason="model_context_window_exceeded".',
    ],
    [
      'Sampling & Non-determinism',
      'At each step Claude samples the next token from a probability distribution rather than returning fixed text. Even temperature 0 does not guarantee identical text across runs, which is why evals assert properties rather than exact strings.',
    ],
    [
      'Adaptive Thinking',
      'A per-call reasoning mode separate from model choice where Claude decides how deeply to reason before answering, tuned with an effort setting rather than the deprecated budget_tokens control.',
    ],
    [
      'Message Batches API',
      'Asynchronous bulk processing endpoint for offline workloads (up to 24h turnaround) trading latency for lower per-token cost without blocking application threads.',
    ],
  ];
  for (const [term, definition] of m1Glossary) {
    allGlossary.push({
      id: `m1-term-${slugify(term)}`,
      term,
      definition,
      moduleId: 'm1',
      moduleTitle: 'MSO Foundations',
      screenId: 'm1-s02',
    });
  }

  for (const spec of MODULE_SPECS) {
    const filePath = path.join(ROOT_DIR, spec.file);
    const raw = fs.readFileSync(filePath, 'utf-8');
    const lines = raw.split(/\r?\n/);

    const urlMatch = raw.match(/\*\*URL:\*\*\s*(https?:\/\/\S+)/);
    const sourceUrl = urlMatch ? urlMatch[1] : '';

    // Find module overview description
    const overviewIdx = lines.findIndex((l) => l.startsWith('## Module Overview'));
    const firstScreenIdx = lines.findIndex((l) => /^## (S\d+[A-Z]?|CERT) — /.test(l));
    let description = spec.subtitle;
    if (overviewIdx !== -1 && firstScreenIdx !== -1) {
      const overviewLines = lines.slice(overviewIdx + 1, firstScreenIdx);
      const descLine = overviewLines.find(
        (l) => l.trim().length > 60 && !l.startsWith('#') && !l.startsWith('Table') && !/^\d+\./.test(l.trim())
      );
      if (descLine) description = descLine.trim();
    }

    // Split into screens by `## Sxx — ...` or `## CERT — ...`
    const screenIndices: number[] = [];
    for (let i = 0; i < lines.length; i++) {
      if (/^## (S\d+[A-Z]?|CERT) — /.test(lines[i])) {
        screenIndices.push(i);
      }
    }

    const screens: CourseScreen[] = [];
    const clusterMap = new Map<string, TopicCluster>();

    for (let s = 0; s < screenIndices.length; s++) {
      const start = screenIndices[s];
      const end = s + 1 < screenIndices.length ? screenIndices[s + 1] : lines.length;
      const headerLine = lines[start];
      const bodyLines = lines.slice(start + 1, end);
      const rawMarkdown = bodyLines.join('\n').trim();

      const hm = headerLine.match(/^## (S\d+[A-Z]?|CERT) — (.+?)\s+\*\((.+)\)\*\s*$/);
      const code = hm ? hm[1] : `S${s + 1}`;
      const title = hm ? hm[2].trim() : headerLine.replace(/^##\s+/, '').trim();
      const rawMeta = hm ? hm[3] : '';
      const { kind, topicCluster, durationMin } = parseMetaTag(rawMeta);

      const screenId = `${spec.id}-${code.toLowerCase()}`;
      const wordCount = rawMarkdown.split(/\s+/).filter(Boolean).length;
      totalWords += wordCount;

      const blocks = parseMarkdownBlocks(
        bodyLines,
        kind,
        spec.id,
        spec.title,
        screenId,
        title,
        topicCluster,
        allTables,
        allGlossary,
      );

      screens.push({
        id: screenId,
        moduleId: spec.id,
        code,
        title,
        kind,
        topicCluster,
        durationMin,
        wordCount,
        blocks,
        rawMarkdown,
        relatedLabIds: SCREEN_TO_LABS[screenId] ?? [],
      });

      const clusterKey = slugify(topicCluster);
      if (!clusterMap.has(clusterKey)) {
        clusterMap.set(clusterKey, {
          id: `${spec.id}-cluster-${clusterKey}`,
          title: topicCluster,
          screenIds: [],
        });
      }
      clusterMap.get(clusterKey)!.screenIds.push(screenId);
    }

    totalScreens += screens.length;
    modules.push({
      id: spec.id,
      number: spec.number,
      shortLabel: spec.shortLabel,
      title: spec.title,
      subtitle: spec.subtitle,
      description,
      sourceFile: spec.file,
      sourceUrl,
      totalMinutes: spec.totalMinutes,
      clusters: Array.from(clusterMap.values()),
      screens,
    });
  }

  // Deduplicate & sort glossary alphabetically
  allGlossary.sort((a, b) => a.term.localeCompare(b.term));

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const curriculum: CurriculumData = {
    generatedAt: new Date().toISOString(),
    modules,
    totalScreens,
    totalWords,
    totalTables: allTables.length,
  };

  fs.writeFileSync(path.join(OUT_DIR, 'curriculum.json'), JSON.stringify(curriculum, null, 2), 'utf-8');
  fs.writeFileSync(path.join(OUT_DIR, 'glossary.json'), JSON.stringify(allGlossary, null, 2), 'utf-8');
  fs.writeFileSync(path.join(OUT_DIR, 'tables.json'), JSON.stringify(allTables, null, 2), 'utf-8');

  console.log(
    `[build-curriculum] Built ${modules.length} modules, ${totalScreens} screens, ${totalWords} words, ${allTables.length} tables, ${allGlossary.length} glossary terms.`
  );
}

buildCurriculum();

import type { HighlightColor, TextHighlight } from '../types/progress';

export interface TextSegment {
  text: string;
  highlight?: TextHighlight;
}

export const HIGHLIGHT_SWATCHES: {
  color: HighlightColor;
  label: string;
  dotClass: string;
  markClass: string;
}[] = [
  { color: 'yellow', label: 'Yellow', dotClass: 'bg-amber-300 border-amber-500', markClass: 'hl-yellow' },
  { color: 'terracotta', label: 'Coral', dotClass: 'bg-[#F29D80] border-[#D97757]', markClass: 'hl-terracotta' },
  { color: 'mint', label: 'Mint', dotClass: 'bg-emerald-300 border-emerald-500', markClass: 'hl-mint' },
  { color: 'sky', label: 'Sky', dotClass: 'bg-sky-300 border-sky-500', markClass: 'hl-sky' },
];

export function getHighlightMarkClass(color: HighlightColor): string {
  return HIGHLIGHT_SWATCHES.find((s) => s.color === color)?.markClass ?? 'hl-yellow';
}

export function getHighlightDotClass(color: HighlightColor): string {
  return HIGHLIGHT_SWATCHES.find((s) => s.color === color)?.dotClass ?? 'bg-amber-300 border-amber-500';
}

/**
 * Splits a block of text into plain and highlighted segments safely,
 * handling special regex characters, multiple highlights, and overlapping snippets
 * (longest match wins cleanly without ever corrupting or duplicating text).
 */
export function segmentTextWithHighlights(
  sourceText: string,
  highlights: TextHighlight[]
): TextSegment[] {
  if (!sourceText || highlights.length === 0) {
    return [{ text: sourceText }];
  }

  // Sort highlights longest-first so longer phrases take priority over sub-phrases
  const sorted = [...highlights]
    .filter((h) => h.text.trim().length >= 2)
    .sort((a, b) => b.text.length - a.text.length);

  if (sorted.length === 0) {
    return [{ text: sourceText }];
  }

  interface MatchSpan {
    start: number;
    end: number;
    highlight: TextHighlight;
  }

  const spans: MatchSpan[] = [];

  for (const hl of sorted) {
    const needle = hl.text.trim();
    // Also match individual non-empty lines if the user dragged across two adjacent lines/blocks
    const candidates = needle.includes('\n')
      ? needle
          .split(/\r?\n+/)
          .map((s) => s.trim())
          .filter((s) => s.length >= 3)
      : [needle];

    for (const candidate of candidates) {
      let fromIndex = 0;
      while (fromIndex < sourceText.length) {
        const idx = sourceText.indexOf(candidate, fromIndex);
        if (idx === -1) break;
        const end = idx + candidate.length;
        const overlaps = spans.some((sp) => idx < sp.end && end > sp.start);
        if (!overlaps) {
          spans.push({ start: idx, end, highlight: hl });
        }
        fromIndex = end;
      }
    }
  }

  if (spans.length === 0) {
    return [{ text: sourceText }];
  }

  spans.sort((a, b) => a.start - b.start);

  const segments: TextSegment[] = [];
  let cursor = 0;
  for (const sp of spans) {
    if (sp.start > cursor) {
      segments.push({ text: sourceText.slice(cursor, sp.start) });
    }
    segments.push({
      text: sourceText.slice(sp.start, sp.end),
      highlight: sp.highlight,
    });
    cursor = sp.end;
  }
  if (cursor < sourceText.length) {
    segments.push({ text: sourceText.slice(cursor) });
  }
  return segments;
}

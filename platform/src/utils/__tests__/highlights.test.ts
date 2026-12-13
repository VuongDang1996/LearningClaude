import { describe, expect, it } from 'vitest';
import { segmentTextWithHighlights } from '../highlights';
import type { TextHighlight } from '../../types/progress';

describe('Reading Highlight Text Segmentation', () => {
  it('segments multiple non-overlapping highlights safely including regex metacharacters', () => {
    const source =
      'Use $CLAUDE_PROJECT_DIR/scripts/check.sh and deny Read(.env.production) in .claude/settings.json.';
    const highlights: TextHighlight[] = [
      {
        id: 'h1',
        screenId: 'm3-s08',
        text: '$CLAUDE_PROJECT_DIR/scripts/check.sh',
        color: 'yellow',
        createdAt: '2026-12-08T00:00:00Z',
      },
      {
        id: 'h2',
        screenId: 'm3-s08',
        text: 'Read(.env.production)',
        color: 'terracotta',
        createdAt: '2026-12-08T00:00:00Z',
      },
    ];

    const segs = segmentTextWithHighlights(source, highlights);
    expect(segs.map((s) => s.text).join('')).toBe(source);
    const marked = segs.filter((s) => s.highlight);
    expect(marked).toHaveLength(2);
    expect(marked[0].text).toBe('$CLAUDE_PROJECT_DIR/scripts/check.sh');
    expect(marked[0].highlight?.color).toBe('yellow');
    expect(marked[1].text).toBe('Read(.env.production)');
    expect(marked[1].highlight?.color).toBe('terracotta');
  });

  it('prefers the longest highlight cleanly when phrases overlap without duplicating text', () => {
    const source = 'A deny rule always wins over an allow rule across every permission mode.';
    const highlights: TextHighlight[] = [
      {
        id: 'short',
        screenId: 'm3-s02',
        text: 'deny rule',
        color: 'sky',
        createdAt: '2026-12-08T00:00:00Z',
      },
      {
        id: 'long',
        screenId: 'm3-s02',
        text: 'deny rule always wins over an allow rule',
        color: 'mint',
        createdAt: '2026-12-08T00:00:00Z',
      },
    ];

    const segs = segmentTextWithHighlights(source, highlights);
    expect(segs.map((s) => s.text).join('')).toBe(source);
    const marked = segs.filter((s) => s.highlight);
    expect(marked).toHaveLength(1);
    expect(marked[0].highlight?.id).toBe('long');
  });
});

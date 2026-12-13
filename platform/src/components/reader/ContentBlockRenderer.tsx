import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  Info,
  RefreshCw,
  Scale,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type { ContentBlock } from '../../types/curriculum';
import type { TextHighlight } from '../../types/progress';
import { getHighlightMarkClass, segmentTextWithHighlights } from '../../utils/highlights';
import { CodeBlock } from '../shared/CodeBlock';

interface ContentBlockRendererProps {
  blocks: ContentBlock[];
  highlights?: TextHighlight[];
  onClickHighlight?: (highlight: TextHighlight, rect: DOMRect) => void;
  relatedLabId?: string;
  onLaunchLab?: (labId: string) => void;
}

const HighlightedText: React.FC<{
  text: string;
  highlights: TextHighlight[];
  onClickHighlight?: (highlight: TextHighlight, rect: DOMRect) => void;
}> = ({ text, highlights, onClickHighlight }) => {
  if (!highlights || highlights.length === 0) return <>{text}</>;
  const segments = segmentTextWithHighlights(text, highlights);
  return (
    <>
      {segments.map((seg, i) =>
        seg.highlight ? (
          <mark
            key={`${seg.highlight.id}-${i}`}
            data-highlight-id={seg.highlight.id}
            title={seg.highlight.note ? `Note: ${seg.highlight.note} (Click to edit)` : 'Click to edit or remove highlight'}
            onClick={(e) => {
              // Don't hijack drag-selection
              const sel = window.getSelection()?.toString();
              if (sel && sel.trim().length > 0) return;
              e.stopPropagation();
              onClickHighlight?.(seg.highlight!, e.currentTarget.getBoundingClientRect());
            }}
            className={`${getHighlightMarkClass(seg.highlight.color)} cursor-pointer transition-opacity hover:opacity-85 ${
              seg.highlight.note ? 'underline decoration-dotted underline-offset-4' : ''
            }`}
          >
            {seg.text}
          </mark>
        ) : (
          <React.Fragment key={i}>{seg.text}</React.Fragment>
        )
      )}
    </>
  );
};

const InteractiveTabsBlock: React.FC<{
  title?: string;
  tabs: { label: string; content: string[]; fields?: { key: string; value: string }[] }[];
  highlights: TextHighlight[];
  onClickHighlight?: (highlight: TextHighlight, rect: DOMRect) => void;
}> = ({ title, tabs, highlights, onClickHighlight }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = tabs[activeIdx] ?? tabs[0];

  return (
    <div className="my-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-xs">
      {title && (
        <div className="px-4 py-2.5 bg-[var(--bg-subtle)]/70 border-b border-[var(--border-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          {title}
        </div>
      )}
      <div className="flex flex-wrap gap-1.5 p-2.5 bg-[var(--bg-subtle)]/40 border-b border-[var(--border-subtle)]">
        {tabs.map((tab, idx) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => setActiveIdx(idx)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono-code font-medium transition-all cursor-pointer ${
              idx === activeIdx
                ? 'bg-[var(--accent-terracotta)] text-white shadow-xs'
                : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="p-5 space-y-3">
        {current?.fields && current.fields.length > 0 ? (
          <div className="space-y-3">
            {current.fields.map((f) => (
              <div key={f.key} className="rounded-xl bg-[var(--bg-subtle)]/60 p-3.5 border border-[var(--border-subtle)]">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-terracotta)] mb-1">
                  {f.key}
                </div>
                <div className="text-sm text-[var(--ink-primary)] leading-relaxed">
                  <HighlightedText text={f.value} highlights={highlights} onClickHighlight={onClickHighlight} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          current?.content.map((p, idx) => (
            <p key={idx} className="text-[15px] text-[var(--ink-secondary)] leading-relaxed">
              <HighlightedText text={p} highlights={highlights} onClickHighlight={onClickHighlight} />
            </p>
          ))
        )}
      </div>
    </div>
  );
};

const FlipCardsBlock: React.FC<{
  title?: string;
  cards: { front: string; subtitle?: string; fields: { key: string; value: string }[] }[];
}> = ({ title, cards }) => {
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});

  return (
    <div className="my-6">
      {title && (
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-3">
          {title}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cards.map((card, idx) => {
          const isFlipped = !!flipped[idx];
          return (
            <button
              key={card.front}
              type="button"
              onClick={() => setFlipped((prev) => ({ ...prev, [idx]: !prev[idx] }))}
              className="text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-terracotta)]/50 p-5 transition-all shadow-xs hover:shadow-sm cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-[var(--ink-muted)]">
                    {card.subtitle || 'Mechanism'}
                  </div>
                  <div className="text-base font-semibold font-mono-code text-[var(--ink-primary)] mt-0.5">
                    {card.front}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]">
                  <RefreshCw className="w-3 h-3" />
                  {isFlipped ? 'Summary' : 'Flip'}
                </span>
              </div>

              {!isFlipped ? (
                <p className="text-xs text-[var(--ink-muted)]">
                  Click to inspect what it loads, when it runs, context cost, and what belongs inside it.
                </p>
              ) : (
                <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
                  {card.fields.map((f) => (
                    <div key={f.key} className="text-xs leading-relaxed">
                      <span className="font-semibold text-[var(--ink-primary)]">{f.key}: </span>
                      <span className="text-[var(--ink-secondary)]">{f.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const GlossaryAccordion: React.FC<{
  items: { term: string; definition: string }[];
  highlights: TextHighlight[];
  onClickHighlight?: (highlight: TextHighlight, rect: DOMRect) => void;
}> = ({ items, highlights, onClickHighlight }) => {
  const [openTerms, setOpenTerms] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    items.forEach((it) => {
      init[it.term] = true;
    });
    return init;
  });

  return (
    <div className="my-5 space-y-2.5">
      {items.map((item) => {
        const isOpen = !!openTerms[item.term];
        return (
          <div
            key={item.term}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenTerms((prev) => ({ ...prev, [item.term]: !prev[item.term] }))}
              className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[var(--bg-subtle)]/50 transition-colors cursor-pointer"
            >
              <span className="font-semibold text-sm text-[var(--ink-primary)]">{item.term}</span>
              {isOpen ? (
                <ChevronDown className="w-4 h-4 text-[var(--ink-muted)]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[var(--ink-muted)]" />
              )}
            </button>
            {isOpen && (
              <div className="px-4 pb-3.5 pt-1 text-sm text-[var(--ink-secondary)] leading-relaxed border-t border-[var(--border-subtle)]/60">
                <HighlightedText text={item.definition} highlights={highlights} onClickHighlight={onClickHighlight} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const ContentBlockRenderer: React.FC<ContentBlockRendererProps> = ({
  blocks,
  highlights = [],
  onClickHighlight,
  relatedLabId,
  onLaunchLab,
}) => {
  const [showDisclaimers, setShowDisclaimers] = useState<Record<number, boolean>>({});

  return (
    <div className="space-y-4">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'heading': {
            if (block.level === 3) {
              return (
                <h3
                  key={idx}
                  id={block.id}
                  className="font-serif-display text-2xl sm:text-[28px] text-[var(--ink-primary)] pt-5 pb-1 scroll-mt-20"
                >
                  {block.text}
                </h3>
              );
            }
            if (block.level === 4) {
              return (
                <h4
                  key={idx}
                  id={block.id}
                  className="text-lg font-semibold text-[var(--ink-primary)] pt-5 pb-1 border-b border-[var(--border-subtle)]/80 scroll-mt-20"
                >
                  {block.text}
                </h4>
              );
            }
            if (block.level === 5) {
              return (
                <h5
                  key={idx}
                  id={block.id}
                  className="text-[15px] font-semibold text-[var(--ink-primary)] pt-3 scroll-mt-20"
                >
                  {block.text}
                </h5>
              );
            }
            return (
              <h6
                key={idx}
                id={block.id}
                className="text-sm font-semibold text-[var(--accent-terracotta)] pt-2 scroll-mt-20"
              >
                {block.text}
              </h6>
            );
          }

          case 'paragraph':
            return (
              <p key={idx} className="text-[15.5px] leading-[1.72] text-[var(--ink-secondary)]">
                <HighlightedText text={block.text} highlights={highlights} onClickHighlight={onClickHighlight} />
              </p>
            );

          case 'list':
            return block.ordered ? (
              <ol key={idx} className="space-y-2.5 my-4 pl-1">
                {block.items.map((item, li) => (
                  <li key={li} className="flex items-start gap-3 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                    <span className="mt-0.5 shrink-0 w-6 h-6 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] text-xs font-semibold font-mono-code flex items-center justify-center">
                      {li + 1}
                    </span>
                    <span className="flex-1">
                      <HighlightedText text={item} highlights={highlights} onClickHighlight={onClickHighlight} />
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <ul key={idx} className="space-y-2 my-4 pl-1">
                {block.items.map((item, li) => (
                  <li key={li} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                    <span className="mt-2.5 shrink-0 w-1.5 h-1.5 rounded-full bg-[var(--accent-terracotta)]" />
                    <span className="flex-1">
                      <HighlightedText text={item} highlights={highlights} onClickHighlight={onClickHighlight} />
                    </span>
                  </li>
                ))}
              </ul>
            );

          case 'code':
            return (
              <CodeBlock
                key={idx}
                code={block.code}
                language={block.language}
                filename={block.caption}
                onPracticeLab={relatedLabId && onLaunchLab ? () => onLaunchLab(relatedLabId) : undefined}
              />
            );

          case 'table':
            return (
              <div
                key={idx}
                className="my-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-xs"
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border-subtle)]">
                        {block.headers.map((h, hi) => (
                          <th
                            key={hi}
                            className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {block.rows.map((row, ri) => (
                        <tr
                          key={ri}
                          className="hover:bg-[var(--bg-subtle)]/40 transition-colors align-top"
                        >
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              className={`px-4 py-3 text-[13.5px] leading-relaxed ${
                                ci === 0
                                  ? 'font-medium text-[var(--ink-primary)]'
                                  : 'text-[var(--ink-secondary)]'
                              }`}
                            >
                              <HighlightedText text={cell} highlights={highlights} onClickHighlight={onClickHighlight} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );

          case 'callout': {
            if (block.variant === 'disclaimer') {
              const isOpen = !!showDisclaimers[idx];
              return (
                <div
                  key={idx}
                  className="my-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 px-4 py-2.5 text-xs text-[var(--ink-muted)]"
                >
                  <button
                    type="button"
                    onClick={() => setShowDisclaimers((p) => ({ ...p, [idx]: !p[idx] }))}
                    className="w-full flex items-center justify-between font-medium cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5" />
                      {block.title}
                    </span>
                    <span>{isOpen ? 'Hide' : 'Read'}</span>
                  </button>
                  {isOpen && (
                    <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] leading-relaxed space-y-1.5">
                      {block.body.map((b, bi) => (
                        <p key={bi}>{b}</p>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            const styleByVariant = {
              'watch-out': {
                border: 'border-l-4 border-l-[var(--accent-rose)] border-[var(--accent-rose)]/25',
                bg: 'bg-[var(--accent-rose-soft)]/50',
                titleColor: 'text-[var(--accent-rose)]',
                Icon: ShieldAlert,
              },
              'handles-well': {
                border: 'border-l-4 border-l-[var(--accent-sage)] border-[var(--accent-sage)]/25',
                bg: 'bg-[var(--accent-sage-soft)]/50',
                titleColor: 'text-[var(--accent-sage)]',
                Icon: CheckCircle2,
              },
              'adds-cost': {
                border: 'border-l-4 border-l-[var(--accent-amber)] border-[var(--accent-amber)]/25',
                bg: 'bg-[var(--accent-amber-soft)]/50',
                titleColor: 'text-[var(--accent-amber)]',
                Icon: Scale,
              },
              'different-approach': {
                border: 'border-l-4 border-l-[var(--accent-slate)] border-[var(--border-strong)]',
                bg: 'bg-[var(--accent-slate-soft)]/60',
                titleColor: 'text-[var(--ink-primary)]',
                Icon: Compass,
              },
              'forward-pointer': {
                border: 'border-l-4 border-l-[var(--accent-terracotta)] border-[var(--accent-terracotta)]/25',
                bg: 'bg-[var(--accent-clay-soft)]/55',
                titleColor: 'text-[var(--accent-terracotta)]',
                Icon: ArrowUpRight,
              },
              takeaway: {
                border: 'border-l-4 border-l-[var(--accent-terracotta)] border-[var(--border-subtle)]',
                bg: 'bg-[var(--bg-surface)]',
                titleColor: 'text-[var(--accent-terracotta)]',
                Icon: Sparkles,
              },
              info: {
                border: 'border-l-4 border-l-[var(--accent-amber)] border-[var(--border-subtle)]',
                bg: 'bg-[var(--bg-subtle)]/60',
                titleColor: 'text-[var(--ink-primary)]',
                Icon: AlertTriangle,
              },
            }[block.variant];

            const Icon = styleByVariant.Icon;

            return (
              <div
                key={idx}
                className={`my-4 rounded-xl border p-4 ${styleByVariant.border} ${styleByVariant.bg}`}
              >
                <div className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-1.5 ${styleByVariant.titleColor}`}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{block.title}</span>
                </div>
                <div className="space-y-1.5 text-sm leading-relaxed text-[var(--ink-primary)]">
                  {block.body.map((b, bi) => (
                    <p key={bi}>
                      <HighlightedText text={b} highlights={highlights} onClickHighlight={onClickHighlight} />
                    </p>
                  ))}
                </div>
              </div>
            );
          }

          case 'tabs':
            return (
              <InteractiveTabsBlock
                key={idx}
                title={block.title}
                tabs={block.tabs}
                highlights={highlights}
                onClickHighlight={onClickHighlight}
              />
            );

          case 'flip-cards':
            return <FlipCardsBlock key={idx} title={block.title} cards={block.cards} />;

          case 'transcript':
            return (
              <div
                key={idx}
                className="my-5 rounded-2xl border border-[#2A2A30] bg-[#141417] text-zinc-100 overflow-hidden shadow-sm"
              >
                <div className="px-4 py-2.5 bg-[#1C1C22] border-b border-[#2A2A30] flex items-center justify-between text-xs">
                  <span className="font-mono-code font-medium text-[#F29D80]">
                    Incident Trace · {block.title}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-zinc-400">
                    Session Log
                  </span>
                </div>
                <div className="p-4 space-y-2.5 font-mono-code text-xs leading-relaxed">
                  {block.entries.map((entry, ei) => (
                    <div
                      key={ei}
                      className={`p-2.5 rounded-lg border ${
                        entry.kind === 'error'
                          ? 'bg-rose-950/50 border-rose-500/40 text-rose-200'
                          : entry.kind === 'user'
                            ? 'bg-zinc-900 border-zinc-700/70 text-zinc-100'
                            : entry.kind === 'action'
                              ? 'bg-amber-950/35 border-amber-500/30 text-amber-200'
                              : 'bg-zinc-900/50 border-zinc-800 text-zinc-300'
                      }`}
                    >
                      <span className="font-bold text-[#F29D80] mr-2">{entry.speaker}:</span>
                      <span>{entry.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            );

          case 'glossary-list':
            return (
              <GlossaryAccordion
                key={idx}
                items={block.items}
                highlights={highlights}
                onClickHighlight={onClickHighlight}
              />
            );

          case 'divider':
            return <hr key={idx} className="my-6 border-[var(--border-subtle)]" />;

          default:
            return null;
        }
      })}
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { ArrowUpRight, BookMarked, Network, Search, Table2 } from 'lucide-react';
import type { GlossaryEntry, ReferenceTableEntry } from '../../types/curriculum';
import { CHAPTER_MINDMAPS } from '../../data/mindmaps';
import { MindMapCard } from '../shared/MindMapViewer';

interface ReferenceLibraryViewProps {
  glossary: GlossaryEntry[];
  tables: ReferenceTableEntry[];
  initialSearch?: string;
  onJumpToLesson: (moduleId: string, screenId: string) => void;
}

export const ReferenceLibraryView: React.FC<ReferenceLibraryViewProps> = ({
  glossary,
  tables,
  initialSearch = '',
  onJumpToLesson,
}) => {
  const [tab, setTab] = useState<'glossary' | 'tables' | 'mindmaps'>('glossary');
  const [query, setQuery] = useState(initialSearch);
  const [moduleFilter, setModuleFilter] = useState<string>('all');

  const filteredMindMaps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHAPTER_MINDMAPS.filter((mm) => {
      if (moduleFilter !== 'all' && mm.moduleId !== moduleFilter) return false;
      if (!q) return true;
      return `${mm.title} ${mm.subtitle} ${mm.keyBranches.join(' ')}`.toLowerCase().includes(q);
    });
  }, [query, moduleFilter]);

  const filteredGlossary = useMemo(() => {
    const q = query.trim().toLowerCase();
    return glossary.filter((item) => {
      if (moduleFilter !== 'all' && item.moduleId !== moduleFilter) return false;
      if (!q) return true;
      return item.term.toLowerCase().includes(q) || item.definition.toLowerCase().includes(q);
    });
  }, [glossary, query, moduleFilter]);

  const filteredTables = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tables.filter((tbl) => {
      if (moduleFilter !== 'all' && tbl.moduleId !== moduleFilter) return false;
      if (!q) return true;
      const hay = `${tbl.title} ${tbl.screenTitle} ${tbl.headers.join(' ')} ${tbl.rows.flat().join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [tables, query, moduleFilter]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="font-serif-display text-3xl sm:text-4xl text-[var(--ink-primary)] mb-2">
          Reference Library &amp; Master Glossary
        </h1>
        <p className="text-sm text-[var(--ink-secondary)]">
          Every key term ({glossary.length}) and every engineering decision table ({tables.length}) across all 5 modules in one searchable exam cheat-sheet.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
        <div className="inline-flex rounded-xl p-1 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] self-start">
          <button
            type="button"
            onClick={() => setTab('glossary')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              tab === 'glossary'
                ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5" />
            Master Glossary ({glossary.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('tables')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              tab === 'tables'
                ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            Decision Tables ({tables.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('mindmaps')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              tab === 'mindmaps'
                ? 'bg-[var(--bg-surface)] text-[var(--accent-terracotta)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            Chapter Mind Maps ({CHAPTER_MINDMAPS.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Filter ${tab === 'glossary' ? 'terms' : 'tables'}…`}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
            />
          </div>

          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--ink-primary)] focus:outline-none"
          >
            <option value="all">All Modules</option>
            <option value="m1">M1: MSO Foundations</option>
            <option value="m2">M2: Prompting &amp; Agents</option>
            <option value="m3">M3: Claude Code &amp; MCP</option>
            <option value="m4">M4: Evals &amp; Security</option>
            <option value="m5">M5: Accelerators &amp; IP</option>
          </select>
        </div>
      </div>

      {tab === 'mindmaps' ? (
        <div className="space-y-6">
          {filteredMindMaps.map((mm) => (
            <MindMapCard
              key={mm.moduleId}
              mindMap={mm}
              onJumpToModule={(modId) => onJumpToLesson(modId, `${modId}-s01`)}
            />
          ))}
        </div>
      ) : tab === 'glossary' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredGlossary.map((entry) => (
            <div
              key={entry.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-base font-semibold text-[var(--ink-primary)]">{entry.term}</h3>
                  <span className="font-mono-code text-[10px] font-semibold px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-muted)] shrink-0">
                    {entry.moduleId.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">{entry.definition}</p>
              </div>
              <button
                type="button"
                onClick={() => onJumpToLesson(entry.moduleId, entry.screenId)}
                className="self-start inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-terracotta)] hover:underline cursor-pointer"
              >
                Read in {entry.moduleTitle}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {filteredTables.map((tbl) => (
            <div
              key={tbl.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-xs"
            >
              <div className="px-5 py-3.5 bg-[var(--bg-subtle)]/70 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono-code text-[var(--accent-terracotta)] font-semibold">
                    {tbl.moduleId.toUpperCase()} · {tbl.topicCluster}
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--ink-primary)]">{tbl.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToLesson(tbl.moduleId, tbl.screenId)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-terracotta)] hover:underline cursor-pointer"
                >
                  Open Lesson
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60">
                      {tbl.headers.map((h, i) => (
                        <th key={i} className="px-4 py-2.5 text-xs font-semibold text-[var(--ink-primary)]">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {tbl.rows.map((row, ri) => (
                      <tr key={ri} className="align-top hover:bg-[var(--bg-subtle)]/40">
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className={`px-4 py-2.5 text-xs leading-relaxed ${
                              ci === 0 ? 'font-medium text-[var(--ink-primary)]' : 'text-[var(--ink-secondary)]'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

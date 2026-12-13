import React, { useEffect, useMemo, useRef, useState } from 'react';
import Fuse from 'fuse.js';
import { BookOpen, GraduationCap, Library, Search, Terminal, X } from 'lucide-react';
import type { CourseModule, GlossaryEntry } from '../../types/curriculum';
import type { QuizQuestion } from '../../types/quiz';
import type { PracticeLab } from '../../types/studio';

interface SearchEntry {
  id: string;
  kind: 'lesson' | 'glossary' | 'lab' | 'quiz';
  title: string;
  subtitle: string;
  body: string;
  moduleId: string;
  targetId: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  modules: CourseModule[];
  glossary: GlossaryEntry[];
  labs: PracticeLab[];
  questions: QuizQuestion[];
  onSelectLesson: (moduleId: string, screenId: string) => void;
  onSelectLab: (labId: string) => void;
  onSelectQuiz: (moduleId: string, screenId: string) => void;
  onSelectGlossary: (term: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  modules,
  glossary,
  labs,
  questions,
  onSelectLesson,
  onSelectLab,
  onSelectQuiz,
  onSelectGlossary,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const indexEntries = useMemo<SearchEntry[]>(() => {
    const list: SearchEntry[] = [];
    for (const mod of modules) {
      for (const scr of mod.screens) {
        list.push({
          id: `lesson-${scr.id}`,
          kind: 'lesson',
          title: `${scr.code} — ${scr.title}`,
          subtitle: `${mod.shortLabel} · ${scr.topicCluster} · ${scr.kind}`,
          body: scr.rawMarkdown.slice(0, 1200),
          moduleId: mod.id,
          targetId: scr.id,
        });
      }
    }
    for (const lab of labs) {
      list.push({
        id: `lab-${lab.id}`,
        kind: 'lab',
        title: `${lab.code}: ${lab.title}`,
        subtitle: `Claude Code Studio · ${lab.moduleId.toUpperCase()} · ${lab.difficulty}`,
        body: `${lab.subtitle} ${lab.brief}`,
        moduleId: lab.moduleId,
        targetId: lab.id,
      });
    }
    for (const term of glossary) {
      list.push({
        id: `gloss-${term.id}`,
        kind: 'glossary',
        title: term.term,
        subtitle: `Glossary · ${term.moduleTitle}`,
        body: term.definition,
        moduleId: term.moduleId,
        targetId: term.term,
      });
    }
    for (const q of questions) {
      list.push({
        id: `quiz-${q.id}`,
        kind: 'quiz',
        title: q.prompt.slice(0, 110) + (q.prompt.length > 110 ? '…' : ''),
        subtitle: `Quiz · ${q.moduleId.toUpperCase()} · ${q.topicCluster}`,
        body: q.explanation,
        moduleId: q.moduleId,
        targetId: q.screenId,
      });
    }
    return list;
  }, [modules, glossary, labs, questions]);

  const fuse = useMemo(
    () =>
      new Fuse(indexEntries, {
        keys: [
          { name: 'title', weight: 0.5 },
          { name: 'subtitle', weight: 0.25 },
          { name: 'body', weight: 0.25 },
        ],
        threshold: 0.35,
        ignoreLocation: true,
      }),
    [indexEntries]
  );

  const results = useMemo(() => {
    if (!query.trim()) {
      return indexEntries.filter((e) => e.kind === 'lab' || e.kind === 'lesson').slice(0, 12);
    }
    return fuse.search(query.trim()).slice(0, 16).map((r) => r.item);
  }, [query, fuse, indexEntries]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  if (!open) return null;

  const triggerSelect = (item: SearchEntry) => {
    if (item.kind === 'lesson') onSelectLesson(item.moduleId, item.targetId);
    else if (item.kind === 'lab') onSelectLab(item.targetId);
    else if (item.kind === 'quiz') onSelectQuiz(item.moduleId, item.targetId);
    else onSelectGlossary(item.targetId);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIdx]) {
      e.preventDefault();
      triggerSelect(results[selectedIdx]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] bg-black/55 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)]">
          <Search className="w-4 h-4 text-[var(--accent-terracotta)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 108 screens, 254 quiz items, 21 Claude Code labs, or glossary terms…"
            className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[var(--border-subtle)]">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              No matching lessons, quizzes, labs, or glossary entries found.
            </div>
          ) : (
            results.map((item, idx) => {
              const isSel = idx === selectedIdx;
              const Icon =
                item.kind === 'lesson'
                  ? BookOpen
                  : item.kind === 'lab'
                    ? Terminal
                    : item.kind === 'quiz'
                      ? GraduationCap
                      : Library;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => triggerSelect(item)}
                  className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer ${
                    isSel ? 'bg-[var(--accent-clay-soft)]' : 'hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <div
                    className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                      item.kind === 'lab'
                        ? 'bg-zinc-900 text-[#F29D80]'
                        : item.kind === 'quiz'
                          ? 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                          : item.kind === 'glossary'
                            ? 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--accent-terracotta)]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-[var(--ink-primary)] truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] mt-0.5">{item.subtitle}</div>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-mono-code px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-muted)] shrink-0">
                    {item.kind}
                  </span>
                </button>
              );
            })
          )}
        </div>
        <div className="px-4 py-2 bg-[var(--bg-subtle)]/60 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
          <span>Use ↑↓ to navigate · Enter to open · Esc to close</span>
          <span>{indexEntries.length} indexed items</span>
        </div>
      </div>
    </div>
  );
};

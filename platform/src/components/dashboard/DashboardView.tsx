import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Network,
  Play,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { CourseModule } from '../../types/curriculum';
import type { QuizQuestion } from '../../types/quiz';
import type { PracticeLab } from '../../types/studio';
import type { UserProgressState } from '../../types/progress';
import { getMindMapByModule, type ChapterMindMap } from '../../data/mindmaps';
import { MindMapLightbox } from '../shared/MindMapViewer';

interface DashboardViewProps {
  modules: CourseModule[];
  questions: QuizQuestion[];
  labs: PracticeLab[];
  progress: UserProgressState;
  onOpenModule: (moduleId: string, screenId?: string) => void;
  onOpenModuleQuiz: (moduleId: string) => void;
  onOpenMockExam: () => void;
  onOpenStudioLab: (labId: string) => void;
}

const ModuleArtwork: React.FC<{ moduleNumber: number }> = ({ moduleNumber }) => {
  // Custom editorial line-art icons inspired by the official Anthropic Skilljar path
  switch (moduleNumber) {
    case 1:
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="24" y="10" width="16" height="14" rx="1.5" fill="#D5D2C6" fillOpacity="0.45" />
          <rect x="16" y="24" width="16" height="14" rx="1.5" />
          <rect x="32" y="24" width="16" height="14" rx="1.5" fill="#D5D2C6" fillOpacity="0.35" />
          <rect x="8" y="38" width="16" height="14" rx="1.5" />
          <rect x="24" y="38" width="16" height="14" rx="1.5" />
          <rect x="40" y="38" width="16" height="14" rx="1.5" fill="#D97757" fillOpacity="0.28" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 36c0-9 7-15 16-15s16 6 16 15-7 15-16 15c-2.5 0-5-.6-7-1.6L13 52l2.2-6.8C13.2 42.6 12 39.5 12 36Z" />
          <circle cx="43" cy="21" r="11" fill="#D97757" fillOpacity="0.2" />
          <path d="M39 22h8m-4-4v8" strokeLinecap="round" />
          <path d="M22 36h12m-12 5h8" strokeLinecap="round" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="32" cy="32" r="19" strokeDasharray="3 3" opacity="0.45" />
          <circle cx="32" cy="32" r="7" fill="#D97757" fillOpacity="0.3" />
          <circle cx="17" cy="22" r="4" />
          <circle cx="48" cy="22" r="4" />
          <circle cx="18" cy="45" r="4" />
          <circle cx="47" cy="44" r="4" />
          <path d="M20.5 24.5 26 28m12 0 6.5-3.8M21 42l5.5-5.5M38 36.5 43.5 41" />
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M21 28v-7a11 11 0 0 1 22 0v7" />
          <rect x="15" y="28" width="34" height="26" rx="4" fill="#D5D2C6" fillOpacity="0.3" />
          <circle cx="32" cy="39" r="3.5" fill="#D97757" />
          <path d="M32 42.5V48" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 text-[var(--ink-primary)]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M35 10 17 35h13l-3 19 20-26H34l1-18Z" fill="#D97757" fillOpacity="0.25" strokeLinejoin="round" />
          <path d="M13 21l4 2m32-6 4-3M12 45l5-2m33 4 4 2" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
  }
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  modules,
  questions,
  labs,
  progress,
  onOpenModule,
  onOpenModuleQuiz,
  onOpenMockExam,
  onOpenStudioLab,
}) => {
  const [activeMindMap, setActiveMindMap] = useState<ChapterMindMap | null>(null);
  const totalScreens = modules.reduce((sum, m) => sum + m.screens.length, 0);
  const completedScreens = progress.reading.completedScreenIds.length;
  const totalQuestions = questions.length;
  const masteredQuestions = questions.filter((q) => {
    const p = progress.quizzes.byQuestionId[q.id];
    return p && p.correctCount > 0;
  }).length;
  const completedLabs = progress.labs.completedLabIds.length;

  const resumeScreenId = progress.lastRoute.screenId || 'm1-s01';
  const resumeModuleId = progress.lastRoute.moduleId || 'm1';

  const completedModulesCount = modules.filter((m) =>
    m.screens.every((s) => progress.reading.completedScreenIds.includes(s.id))
  ).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Editorial Hero Header */}
      <section className="mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] text-xs font-semibold tracking-wide mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Claude Certified Developer — Foundations Interactive Prep</span>
        </div>

        <h1 className="font-serif-display text-4xl sm:text-5xl text-[var(--ink-primary)] tracking-tight leading-[1.08] mb-4">
          Operate Claude as a production system.
        </h1>
        <p className="text-[15px] sm:text-base text-[var(--ink-secondary)] max-w-3xl leading-relaxed mb-6">
          Read all 108 course screens cleanly formatted from your notes, drill {totalQuestions} certification-grade questions across every section, and practice real workflows inside the interactive{' '}
          <strong className="font-semibold text-[var(--ink-primary)]">Claude Code Studio</strong>.
        </p>

        {/* Action Strip */}
        <div className="flex flex-wrap items-center gap-3 mb-7">
          <button
            type="button"
            onClick={() => onOpenModule(resumeModuleId, resumeScreenId)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            {completedScreens > 0 ? 'Resume Reading' : 'Start Module 1'}
          </button>

          <button
            type="button"
            onClick={() => onOpenStudioLab(progress.lastRoute.labId || 'lab-09')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-[#F4F3EE] text-sm font-semibold border border-zinc-700 transition-colors cursor-pointer"
          >
            <Terminal className="w-4 h-4 text-[#F29D80]" />
            Launch Claude Code Studio
          </button>

          <button
            type="button"
            onClick={onOpenMockExam}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-sm font-medium transition-colors cursor-pointer"
          >
            <Award className="w-4 h-4 text-[var(--accent-amber)]" />
            60-Question Mock Exam
          </button>
        </div>

        {/* 3-Pillar Progress Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] mb-2">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <BookOpen className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                Reading Progress
              </span>
              <span className="font-mono-code font-semibold text-[var(--ink-primary)]">
                {completedScreens}/{totalScreens}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent-terracotta)] transition-all duration-500"
                style={{ width: `${Math.round((completedScreens / Math.max(1, totalScreens)) * 100)}%` }}
              />
            </div>
            <div className="mt-2 text-[11px] text-[var(--ink-muted)]">
              {completedModulesCount} of {modules.length} modules completed
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] mb-2">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <GraduationCap className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                Quiz Mastery
              </span>
              <span className="font-mono-code font-semibold text-[var(--ink-primary)]">
                {masteredQuestions}/{totalQuestions}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent-amber)] transition-all duration-500"
                style={{ width: `${Math.round((masteredQuestions / Math.max(1, totalQuestions)) * 100)}%` }}
              />
            </div>
            <div className="mt-2 text-[11px] text-[var(--ink-muted)]">
              {progress.quizzes.mockExams.length > 0
                ? `Best Mock Exam: ${Math.max(...progress.quizzes.mockExams.map((e) => e.scorePercent))}%`
                : 'No timed mock exam attempted yet'}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] mb-2">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Terminal className="w-3.5 h-3.5 text-[var(--accent-sage)]" />
                Hands-On Practice Labs
              </span>
              <span className="font-mono-code font-semibold text-[var(--ink-primary)]">
                {completedLabs}/{labs.length}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent-sage)] transition-all duration-500"
                style={{ width: `${Math.round((completedLabs / Math.max(1, labs.length)) * 100)}%` }}
              />
            </div>
            <div className="mt-2 text-[11px] text-[var(--ink-muted)]">
              Interactive Claude Code terminal &amp; config verifier
            </div>
          </div>
        </div>
      </section>

      {/* 5-Module Path Cards (Mirrors the Official Course Path Layout) */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
            Learning Path · 5 Modules
          </h2>
          <span className="text-xs text-[var(--ink-muted)]">
            Total ~12.9 hours · {totalScreens} screens · {labs.length} practice labs
          </span>
        </div>

        <div className="space-y-4">
          {modules.map((mod) => {
            const modScreensDone = mod.screens.filter((s) =>
              progress.reading.completedScreenIds.includes(s.id)
            ).length;
            const modReadPct = Math.round((modScreensDone / Math.max(1, mod.screens.length)) * 100);
            const modQuestions = questions.filter((q) => q.moduleId === mod.id);
            const modQCorrect = modQuestions.filter(
              (q) => (progress.quizzes.byQuestionId[q.id]?.correctCount ?? 0) > 0
            ).length;
            const modLabs = labs.filter((l) => l.moduleId === mod.id);
            const modLabsDone = modLabs.filter((l) => progress.labs.completedLabIds.includes(l.id)).length;
            const isComplete = modScreensDone === mod.screens.length && mod.screens.length > 0;

            return (
              <div
                key={mod.id}
                className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] p-5 sm:p-6 transition-all shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-md"
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-5">
                  <div className="shrink-0 w-16 h-16 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-center">
                    <ModuleArtwork moduleNumber={mod.number} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-code text-[11px] font-semibold px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-secondary)]">
                          {mod.shortLabel}
                        </span>
                        <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
                          {mod.title}
                        </h3>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                          isComplete
                            ? 'bg-[var(--accent-sage-soft)] border-[var(--accent-sage)]/30 text-[var(--accent-sage)]'
                            : modScreensDone > 0
                              ? 'bg-[var(--accent-clay-soft)] border-[var(--accent-terracotta)]/30 text-[var(--accent-terracotta)]'
                              : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {isComplete && <CheckCircle2 className="w-3 h-3" />}
                        {isComplete ? 'Completed' : modScreensDone > 0 ? `${modReadPct}% Read` : 'Ready'}
                      </span>
                    </div>

                    <p className="text-sm text-[var(--ink-secondary)] leading-relaxed mb-4">
                      {mod.subtitle}
                    </p>

                    {/* Meta stats + progress bar */}
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--ink-muted)] mb-4">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {mod.totalMinutes} min
                      </span>
                      <span>
                        <strong className="text-[var(--ink-primary)]">{modScreensDone}/{mod.screens.length}</strong> screens
                      </span>
                      <span>
                        <strong className="text-[var(--ink-primary)]">{modQCorrect}/{modQuestions.length}</strong> MCQs mastered
                      </span>
                      <span>
                        <strong className="text-[var(--ink-primary)]">{modLabsDone}/{modLabs.length}</strong> Studio labs
                      </span>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenModule(mod.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:opacity-90 text-xs font-semibold transition-opacity cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        {modScreensDone > 0 ? 'Continue Reading' : 'Read Module'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenModuleQuiz(mod.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-[var(--ink-primary)] text-xs font-medium transition-colors cursor-pointer"
                      >
                        <GraduationCap className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                        Quiz ({modQuestions.length} Qs)
                      </button>

                      {modLabs.length > 0 && (
                        <button
                          type="button"
                          onClick={() => onOpenStudioLab(modLabs[0].id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-[var(--accent-terracotta)]/40 text-[var(--ink-primary)] text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Terminal className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                          Practice Labs ({modLabs.length})
                        </button>
                      )}

                      {getMindMapByModule(mod.id) && (
                        <button
                          type="button"
                          onClick={() => setActiveMindMap(getMindMapByModule(mod.id) ?? null)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--accent-clay-soft)]/55 hover:bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Network className="w-3.5 h-3.5" />
                          Mind Map
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <MindMapLightbox mindMap={activeMindMap} onClose={() => setActiveMindMap(null)} />
    </div>
  );
};

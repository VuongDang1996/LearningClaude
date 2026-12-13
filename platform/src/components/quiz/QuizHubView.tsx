import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Filter,
  Flame,
  GraduationCap,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { CourseModule } from '../../types/curriculum';
import type { MockExamAttempt, QuizQuestion } from '../../types/quiz';
import type { UserProgressState } from '../../types/progress';
import { QuestionCard } from './QuestionCard';

interface QuizHubViewProps {
  modules: CourseModule[];
  questions: QuizQuestion[];
  progress: UserProgressState;
  initialModuleFilter?: string;
  autoStartMock?: boolean;
  onRecordAnswer: (questionId: string, isCorrect: boolean) => void;
  onToggleFlag: (questionId: string) => void;
  onRecordModuleExam: (moduleId: string, scorePercent: number) => void;
  onRecordMockExam: (attempt: MockExamAttempt) => void;
  onJumpToLesson: (moduleId: string, screenId: string) => void;
  onLaunchLab: (labId: string) => void;
}

type QuizViewMode = 'browse' | 'module-test' | 'mock-exam' | 'weak-review';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const QuizHubView: React.FC<QuizHubViewProps> = ({
  modules,
  questions,
  progress,
  initialModuleFilter = 'all',
  autoStartMock = false,
  onRecordAnswer,
  onToggleFlag,
  onRecordModuleExam,
  onRecordMockExam,
  onJumpToLesson,
  onLaunchLab,
}) => {
  const [mode, setMode] = useState<QuizViewMode>(autoStartMock ? 'mock-exam' : 'browse');
  const [moduleFilter, setModuleFilter] = useState<string>(initialModuleFilter);
  const [clusterFilter, setClusterFilter] = useState<string>('all');
  const [onlyNative, setOnlyNative] = useState(false);

  // Timed Mock / Module Exam state
  const [examQuestions, setExamQuestions] = useState<QuizQuestion[]>([]);
  const [examIdx, setExamIdx] = useState(0);
  const [examResults, setExamResults] = useState<Record<string, boolean>>({});
  const [examActive, setExamActive] = useState(false);
  const [examFinished, setExamFinished] = useState(false);
  const [examTargetModule, setExamTargetModule] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(90 * 60);
  const [examStartedAt, setExamStartedAt] = useState<string>('');

  useEffect(() => {
    setModuleFilter(initialModuleFilter);
    setClusterFilter('all');
  }, [initialModuleFilter]);

  useEffect(() => {
    if (autoStartMock) {
      startCertificationMock();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartMock]);

  useEffect(() => {
    if (!examActive || examFinished) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          finishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examActive, examFinished]);

  const clustersForModule = useMemo(() => {
    const filtered = moduleFilter === 'all' ? questions : questions.filter((q) => q.moduleId === moduleFilter);
    return Array.from(new Set(filtered.map((q) => q.topicCluster)));
  }, [questions, moduleFilter]);

  const browsedQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (moduleFilter !== 'all' && q.moduleId !== moduleFilter) return false;
      if (clusterFilter !== 'all' && q.topicCluster !== clusterFilter) return false;
      if (onlyNative && !q.isNativeCourseItem) return false;
      return true;
    });
  }, [questions, moduleFilter, clusterFilter, onlyNative]);

  const weakQuestions = useMemo(() => {
    return questions.filter((q) => {
      const p = progress.quizzes.byQuestionId[q.id];
      if (!p) return false;
      return p.flagged || (p.attempts > 0 && p.consecutiveCorrect < 2);
    });
  }, [questions, progress.quizzes.byQuestionId]);

  const startCertificationMock = () => {
    // Proportional 60-question certification mock: M1=6, M2=15, M3=12, M4=15, M5=12
    const weights: [string, number][] = [
      ['m1', 6],
      ['m2', 15],
      ['m3', 12],
      ['m4', 15],
      ['m5', 12],
    ];
    const picked: QuizQuestion[] = [];
    for (const [modId, count] of weights) {
      const pool = shuffle(questions.filter((q) => q.moduleId === modId));
      picked.push(...pool.slice(0, Math.min(count, pool.length)));
    }
    setMode('mock-exam');
    setExamTargetModule(null);
    setExamQuestions(shuffle(picked));
    setExamIdx(0);
    setExamResults({});
    setSecondsLeft(90 * 60);
    setExamStartedAt(new Date().toISOString());
    setExamFinished(false);
    setExamActive(true);
  };

  const startModuleMasteryTest = (modId: string) => {
    const pool = shuffle(questions.filter((q) => q.moduleId === modId)).slice(0, 18);
    setMode('module-test');
    setExamTargetModule(modId);
    setExamQuestions(pool);
    setExamIdx(0);
    setExamResults({});
    setSecondsLeft(25 * 60);
    setExamStartedAt(new Date().toISOString());
    setExamFinished(false);
    setExamActive(true);
  };

  const finishExam = () => {
    setExamFinished(true);
    setExamActive(false);
    const total = examQuestions.length;
    if (total === 0) return;

    let correct = 0;
    const byModule: Record<string, { correct: number; total: number }> = {};
    const missed: string[] = [];

    for (const q of examQuestions) {
      if (!byModule[q.moduleId]) byModule[q.moduleId] = { correct: 0, total: 0 };
      byModule[q.moduleId].total += 1;
      if (examResults[q.id]) {
        correct += 1;
        byModule[q.moduleId].correct += 1;
      } else {
        missed.push(q.id);
      }
    }

    const scorePercent = Math.round((correct / total) * 100);
    if (examTargetModule) {
      onRecordModuleExam(examTargetModule, scorePercent);
    } else {
      onRecordMockExam({
        id: `mock-${Date.now()}`,
        startedAt: examStartedAt,
        completedAt: new Date().toISOString(),
        totalQuestions: total,
        correctCount: correct,
        scorePercent,
        durationSec: 90 * 60 - secondsLeft,
        byModule,
        missedQuestionIds: missed,
      });
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const masteredCount = questions.filter(
    (q) => (progress.quizzes.byQuestionId[q.id]?.correctCount ?? 0) > 0
  ).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif-display text-3xl sm:text-4xl text-[var(--ink-primary)] mb-1.5">
            Quizzes &amp; Certification Mock Exams
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            {questions.length} graded items across all 5 modules ({masteredCount} mastered) — scenario-driven MCQs, official checkpoints, matching, and code-fix blanks.
          </p>
        </div>

        <button
          type="button"
          onClick={startCertificationMock}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer shrink-0 self-start"
        >
          <Award className="w-4 h-4" />
          Start 60-Question Mock Exam
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-[var(--border-subtle)] pb-4">
        <button
          type="button"
          onClick={() => {
            setMode('browse');
            setExamActive(false);
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            mode === 'browse'
              ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
              : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          Section Practice ({questions.length})
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('module-test');
            setExamActive(false);
            setExamFinished(false);
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            mode === 'module-test'
              ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
              : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Module Mastery Tests
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('weak-review');
            setExamActive(false);
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            mode === 'weak-review'
              ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
              : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
          }`}
        >
          <Flame className="w-3.5 h-3.5 text-[var(--accent-rose)]" />
          Weak &amp; Flagged Review ({weakQuestions.length})
        </button>

        <button
          type="button"
          onClick={() => setMode('mock-exam')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            mode === 'mock-exam'
              ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
              : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
          }`}
        >
          <Award className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
          Certification Mock ({progress.quizzes.mockExams.length} past)
        </button>
      </div>

      {/* MODE 1: Section Practice Browse */}
      {mode === 'browse' && (
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-5 p-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <Filter className="w-4 h-4 text-[var(--ink-muted)]" />
            <select
              value={moduleFilter}
              onChange={(e) => {
                setModuleFilter(e.target.value);
                setClusterFilter('all');
              }}
              className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-primary)]"
            >
              <option value="all">All 5 Modules ({questions.length} Qs)</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.shortLabel}: {m.title} ({questions.filter((q) => q.moduleId === m.id).length})
                </option>
              ))}
            </select>

            <select
              value={clusterFilter}
              onChange={(e) => setClusterFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-primary)] max-w-[260px]"
            >
              <option value="all">All Sections / Clusters</option>
              {clustersForModule.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)] cursor-pointer ml-auto">
              <input
                type="checkbox"
                checked={onlyNative}
                onChange={(e) => setOnlyNative(e.target.checked)}
                className="accent-[var(--accent-terracotta)]"
              />
              Official Checkpoints Only
            </label>
          </div>

          <div className="space-y-5">
            {browsedQuestions.map((q, idx) => (
              <QuestionCard
                key={q.id}
                question={q}
                index={idx + 1}
                total={browsedQuestions.length}
                progress={progress.quizzes.byQuestionId[q.id]}
                onAnswer={(ok) => onRecordAnswer(q.id, ok)}
                onToggleFlag={() => onToggleFlag(q.id)}
                onJumpToLesson={onJumpToLesson}
                onLaunchLab={onLaunchLab}
              />
            ))}
          </div>
        </div>
      )}

      {/* MODE 2: Module Mastery Test Selector */}
      {mode === 'module-test' && !examActive && !examFinished && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modules.map((m) => {
            const count = Math.min(18, questions.filter((q) => q.moduleId === m.id).length);
            const best = progress.quizzes.moduleBestScore[m.id];
            return (
              <div
                key={m.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono-code text-xs font-bold px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-primary)]">
                      {m.shortLabel} Mastery
                    </span>
                    {best !== undefined && (
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          best >= 80
                            ? 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
                            : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                        }`}
                      >
                        Best: {best}% {best >= 80 ? '✓ Passed' : ''}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-[var(--ink-primary)] mb-1">{m.title}</h3>
                  <p className="text-xs text-[var(--ink-secondary)]">
                    {count} randomized scenario questions · 25 min timer · 80% pass bar
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startModuleMasteryTest(m.id)}
                  className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Launch Module Test
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* MODE 3: Spaced Repetition Weak-Area Review */}
      {mode === 'weak-review' && (
        <div className="space-y-5">
          {weakQuestions.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
              <Sparkles className="w-8 h-8 text-[var(--accent-sage)] mx-auto mb-3" />
              <h3 className="text-base font-semibold text-[var(--ink-primary)] mb-1">
                Review Queue Clear!
              </h3>
              <p className="text-sm text-[var(--ink-secondary)] max-w-md mx-auto">
                Any question you miss or flag appears here automatically until you answer it correctly twice in a row.
              </p>
            </div>
          ) : (
            weakQuestions.map((q, idx) => (
              <QuestionCard
                key={q.id}
                question={q}
                index={idx + 1}
                total={weakQuestions.length}
                progress={progress.quizzes.byQuestionId[q.id]}
                onAnswer={(ok) => onRecordAnswer(q.id, ok)}
                onToggleFlag={() => onToggleFlag(q.id)}
                onJumpToLesson={onJumpToLesson}
                onLaunchLab={onLaunchLab}
              />
            ))
          )}
        </div>
      )}

      {/* MODE 4: Mock Exam Intro / History (when not currently active) */}
      {mode === 'mock-exam' && !examActive && !examFinished && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-lg font-semibold text-[var(--ink-primary)] mb-2">
              Claude Certified Developer — Full Mock Exam
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed mb-4">
              Simulates a full certification exam: <strong>60 scenario-based questions</strong> weighted proportionally across all 5 modules (M1: 6, M2: 15, M3: 12, M4: 15, M5: 12) with a 90-minute countdown timer and domain readiness breakdown.
            </p>
            <button
              type="button"
              onClick={startCertificationMock}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-sm font-semibold cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Begin Timed Mock Exam
            </button>
          </div>

          {progress.quizzes.mockExams.length > 0 && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h3 className="text-sm font-semibold text-[var(--ink-primary)] mb-3">Past Mock Exam Attempts</h3>
              <div className="divide-y divide-[var(--border-subtle)]">
                {progress.quizzes.mockExams.map((att) => (
                  <div key={att.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--ink-secondary)]">
                      {new Date(att.completedAt).toLocaleString()} · {att.correctCount}/{att.totalQuestions} correct
                    </span>
                    <span
                      className={`font-mono-code font-bold px-2.5 py-0.5 rounded-full ${
                        att.scorePercent >= 80
                          ? 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
                          : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                      }`}
                    >
                      {att.scorePercent}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ACTIVE EXAM RUNNER (Module Test or 60-Q Mock Exam) */}
      {(mode === 'mock-exam' || mode === 'module-test') && examActive && examQuestions[examIdx] && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="font-mono-code text-xs font-bold px-2.5 py-1 rounded-lg bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]">
                {examTargetModule ? `${examTargetModule.toUpperCase()} Mastery Test` : 'Certification Mock Exam'}
              </span>
              <span className="text-xs text-[var(--ink-secondary)]">
                Answered {Object.keys(examResults).length} / {examQuestions.length}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono-code text-sm font-semibold text-[var(--ink-primary)]">
                <Clock className="w-4 h-4 text-[var(--accent-terracotta)]" />
                {formatTimer(secondsLeft)}
              </span>
              <button
                type="button"
                onClick={finishExam}
                className="px-3.5 py-1.5 rounded-lg bg-[var(--ink-primary)] text-[var(--bg-canvas)] text-xs font-semibold cursor-pointer"
              >
                Finish &amp; Grade
              </button>
            </div>
          </div>

          {/* Question Navigator Dots */}
          <div className="flex flex-wrap gap-1.5">
            {examQuestions.map((eq, i) => {
              const answered = eq.id in examResults;
              const flagged = progress.quizzes.byQuestionId[eq.id]?.flagged;
              return (
                <button
                  key={eq.id}
                  type="button"
                  onClick={() => setExamIdx(i)}
                  className={`w-8 h-8 rounded-lg font-mono-code text-xs font-semibold border transition-colors cursor-pointer ${
                    i === examIdx
                      ? 'border-[var(--accent-terracotta)] bg-[var(--accent-terracotta)] text-white'
                      : flagged
                        ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                        : answered
                          ? 'border-[var(--accent-sage)]/50 bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]'
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          <QuestionCard
            question={examQuestions[examIdx]}
            index={examIdx + 1}
            total={examQuestions.length}
            progress={progress.quizzes.byQuestionId[examQuestions[examIdx].id]}
            examMode
            onAnswer={(ok) => {
              const qId = examQuestions[examIdx].id;
              setExamResults((prev) => ({ ...prev, [qId]: ok }));
              onRecordAnswer(qId, ok);
            }}
            onToggleFlag={() => onToggleFlag(examQuestions[examIdx].id)}
          />

          <div className="flex justify-between">
            <button
              type="button"
              disabled={examIdx === 0}
              onClick={() => setExamIdx((i) => Math.max(0, i - 1))}
              className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] disabled:opacity-40 text-xs font-medium cursor-pointer"
            >
              Previous Question
            </button>
            {examIdx < examQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() => setExamIdx((i) => i + 1)}
                className="px-4 py-2 rounded-xl bg-[var(--ink-primary)] text-[var(--bg-canvas)] text-xs font-semibold cursor-pointer"
              >
                Next Question
              </button>
            ) : (
              <button
                type="button"
                onClick={finishExam}
                className="px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] text-white text-xs font-semibold cursor-pointer"
              >
                Submit Exam
              </button>
            )}
          </div>
        </div>
      )}

      {/* EXAM RESULTS REPORT */}
      {(mode === 'mock-exam' || mode === 'module-test') && examFinished && (
        <div className="space-y-6">
          {(() => {
            const total = examQuestions.length;
            const correct = examQuestions.filter((q) => examResults[q.id]).length;
            const pct = Math.round((correct / Math.max(1, total)) * 100);
            const passed = pct >= 80;
            return (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                  <div>
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full mb-2 ${
                        passed
                          ? 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]'
                          : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {passed ? 'Certification Bar Cleared (≥ 80%)' : 'Keep Drilling — Target ≥ 80%'}
                    </div>
                    <h2 className="font-serif-display text-3xl text-[var(--ink-primary)]">
                      Score: {pct}% ({correct}/{total})
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      examTargetModule
                        ? startModuleMasteryTest(examTargetModule)
                        : startCertificationMock()
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Retake
                  </button>
                </div>

                {/* Per-module breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 mb-6">
                  {modules.map((m) => {
                    const mQs = examQuestions.filter((q) => q.moduleId === m.id);
                    if (mQs.length === 0) return null;
                    const mRight = mQs.filter((q) => examResults[q.id]).length;
                    const mPct = Math.round((mRight / mQs.length) * 100);
                    return (
                      <div key={m.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                        <div className="font-mono-code text-xs font-bold text-[var(--ink-primary)]">
                          {m.shortLabel}
                        </div>
                        <div className="text-lg font-bold text-[var(--accent-terracotta)] mt-0.5">
                          {mPct}%
                        </div>
                        <div className="text-[11px] text-[var(--ink-muted)]">
                          {mRight}/{mQs.length} correct
                        </div>
                      </div>
                    );
                  })}
                </div>

                <h3 className="text-sm font-semibold text-[var(--ink-primary)] mb-3">
                  Missed Questions Review ({total - correct})
                </h3>
                <div className="space-y-4">
                  {examQuestions
                    .filter((q) => !examResults[q.id])
                    .map((q, idx) => (
                      <QuestionCard
                        key={q.id}
                        question={q}
                        index={idx + 1}
                        progress={progress.quizzes.byQuestionId[q.id]}
                        onAnswer={(ok) => onRecordAnswer(q.id, ok)}
                        onToggleFlag={() => onToggleFlag(q.id)}
                        onJumpToLesson={onJumpToLesson}
                        onLaunchLab={onLaunchLab}
                      />
                    ))}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};

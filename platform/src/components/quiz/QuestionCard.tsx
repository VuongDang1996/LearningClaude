import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Flag,
  HelpCircle,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import type { QuizQuestion } from '../../types/quiz';
import type { QuestionProgress } from '../../types/progress';
import { CodeBlock } from '../shared/CodeBlock';

interface QuestionCardProps {
  question: QuizQuestion;
  index?: number;
  total?: number;
  progress?: QuestionProgress;
  examMode?: boolean;
  onAnswer: (isCorrect: boolean) => void;
  onToggleFlag?: () => void;
  onJumpToLesson?: (moduleId: string, screenId: string) => void;
  onLaunchLab?: (labId: string) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  index,
  total,
  progress,
  examMode = false,
  onAnswer,
  onToggleFlag,
  onJumpToLesson,
  onLaunchLab,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [matchSelections, setMatchSelections] = useState<Record<number, string>>({});
  const [blankSelections, setBlankSelections] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  useEffect(() => {
    setSelectedIds([]);
    setMatchSelections({});
    setBlankSelections({});
    setSubmitted(false);
    setIsCorrect(false);
  }, [question.id]);

  const canSubmit = (() => {
    if (question.format === 'single-choice') return selectedIds.length === 1;
    if (question.format === 'multi-choice') return selectedIds.length >= 1;
    if (question.format === 'match-pairs') {
      return (question.matchPairs?.length ?? 0) > 0 &&
        Object.keys(matchSelections).length === (question.matchPairs?.length ?? 0);
    }
    if (question.format === 'fill-blank-code') {
      return (question.codeBlanks?.length ?? 0) > 0 &&
        Object.keys(blankSelections).length === (question.codeBlanks?.length ?? 0);
    }
    return false;
  })();

  const handleOptionClick = (optId: string) => {
    if (submitted && !examMode) return;
    if (question.format === 'single-choice') {
      setSelectedIds([optId]);
    } else if (question.format === 'multi-choice') {
      setSelectedIds((prev) =>
        prev.includes(optId) ? prev.filter((id) => id !== optId) : [...prev, optId]
      );
    }
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    let passed = false;

    if (question.format === 'single-choice' || question.format === 'multi-choice') {
      const expected = [...(question.correctOptionIds ?? [])].sort();
      const actual = [...selectedIds].sort();
      passed = expected.length === actual.length && expected.every((v, i) => v === actual[i]);
    } else if (question.format === 'match-pairs') {
      passed = (question.matchPairs ?? []).every(
        (pair, idx) => matchSelections[idx] === pair.correctTarget
      );
    } else if (question.format === 'fill-blank-code') {
      passed = (question.codeBlanks ?? []).every(
        (b) => blankSelections[b.id] === b.correctOption
      );
    }

    setIsCorrect(passed);
    setSubmitted(true);
    onAnswer(passed);
  };

  const handleReset = () => {
    setSelectedIds([]);
    setMatchSelections({});
    setBlankSelections({});
    setSubmitted(false);
    setIsCorrect(false);
  };

  const diffStyle = {
    foundational: 'bg-[var(--accent-sage-soft)] text-[var(--accent-sage)]',
    applied: 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]',
    'production-edge': 'bg-[var(--accent-rose-soft)] text-[var(--accent-rose)]',
  }[question.difficulty];

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-xs">
      {/* Meta header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {index !== undefined && (
            <span className="font-mono-code text-xs font-bold text-[var(--ink-primary)]">
              Q{index}
              {total ? `/${total}` : ''}
            </span>
          )}
          <span className="font-mono-code text-[10px] font-semibold px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-secondary)]">
            {question.moduleId.toUpperCase()}
          </span>
          <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${diffStyle}`}>
            {question.difficulty.replace('-', ' ')}
          </span>
          {question.isNativeCourseItem && (
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]">
              Official Checkpoint
            </span>
          )}
          {question.format === 'multi-choice' && (
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full border border-[var(--border-strong)] text-[var(--ink-muted)]">
              Select {question.correctOptionIds?.length ?? 'multiple'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {progress && progress.attempts > 0 && !examMode && (
            <span className="text-[11px] font-mono-code text-[var(--ink-muted)]">
              {progress.correctCount}/{progress.attempts} right
            </span>
          )}
          {onToggleFlag && (
            <button
              type="button"
              onClick={onToggleFlag}
              title="Flag for spaced-repetition review"
              className={`p-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                progress?.flagged
                  ? 'border-[var(--accent-amber)] bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                  : 'border-[var(--border-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Flag className={`w-3.5 h-3.5 ${progress?.flagged ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Prompt */}
      <h3 className="text-[15.5px] font-medium text-[var(--ink-primary)] leading-relaxed mb-4">
        {question.prompt}
      </h3>

      {question.codeSnippet && (
        <CodeBlock
          code={question.codeSnippet.code}
          language={question.codeSnippet.language}
          filename={question.codeSnippet.filename}
          compact
        />
      )}

      {/* Single / Multi Choice Options */}
      {(question.format === 'single-choice' || question.format === 'multi-choice') && question.options && (
        <div className="space-y-2.5 my-4">
          {question.options.map((opt) => {
            const isSelected = selectedIds.includes(opt.id);
            const isExpected = (question.correctOptionIds ?? []).includes(opt.id);

            let cardStyle =
              'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 hover:border-[var(--border-strong)]';
            if (submitted && !examMode) {
              if (isExpected) {
                cardStyle = 'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)]/60';
              } else if (isSelected && !isExpected) {
                cardStyle = 'border-[var(--accent-rose)] bg-[var(--accent-rose-soft)]/55';
              }
            } else if (isSelected) {
              cardStyle = 'border-[var(--accent-terracotta)] bg-[var(--accent-clay-soft)]/60';
            }

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleOptionClick(opt.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${cardStyle}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 shrink-0 w-6 h-6 rounded-lg font-mono-code text-xs font-bold flex items-center justify-center border ${
                      submitted && !examMode && isExpected
                        ? 'bg-[var(--accent-sage)] text-white border-transparent'
                        : submitted && !examMode && isSelected && !isExpected
                          ? 'bg-[var(--accent-rose)] text-white border-transparent'
                          : isSelected
                            ? 'bg-[var(--accent-terracotta)] text-white border-transparent'
                            : 'bg-[var(--bg-surface)] text-[var(--ink-secondary)] border-[var(--border-strong)]'
                    }`}
                  >
                    {opt.id}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-[var(--ink-primary)] leading-relaxed">{opt.text}</div>
                    {submitted && !examMode && (
                      <div
                        className={`mt-2 pt-2 border-t text-xs leading-relaxed ${
                          isExpected
                            ? 'border-[var(--accent-sage)]/25 text-[var(--accent-sage)]'
                            : 'border-[var(--border-subtle)] text-[var(--ink-secondary)]'
                        }`}
                      >
                        <strong className="font-semibold">
                          {isExpected ? 'Correct: ' : 'Why not: '}
                        </strong>
                        {opt.rationale}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Match Pairs Format */}
      {question.format === 'match-pairs' && question.matchPairs && question.matchTargets && (
        <div className="space-y-3 my-4">
          {question.matchPairs.map((pair, pIdx) => {
            const chosen = matchSelections[pIdx] ?? '';
            const right = chosen === pair.correctTarget;
            return (
              <div
                key={pIdx}
                className={`p-3.5 rounded-xl border ${
                  submitted && !examMode
                    ? right
                      ? 'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)]/50'
                      : 'border-[var(--accent-rose)] bg-[var(--accent-rose-soft)]/45'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-sm text-[var(--ink-primary)] leading-relaxed flex-1">
                    {pair.prompt}
                  </div>
                  <select
                    disabled={submitted && !examMode}
                    value={chosen}
                    onChange={(e) =>
                      setMatchSelections((prev) => ({ ...prev, [pIdx]: e.target.value }))
                    }
                    className="sm:w-64 px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-terracotta)]"
                  >
                    <option value="">Select match…</option>
                    {question.matchTargets?.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                {submitted && !examMode && (
                  <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--ink-secondary)]">
                    <strong className={right ? 'text-[var(--accent-sage)]' : 'text-[var(--accent-rose)]'}>
                      {right ? 'Matched ✓' : `Expected: ${pair.correctTarget}`}
                    </strong>{' '}
                    — {pair.rationale}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Fill-in-the-blank Code Format */}
      {question.format === 'fill-blank-code' && question.codeBlanks && (
        <div className="space-y-3 my-4">
          {question.codeBlanks.map((blank) => {
            const chosen = blankSelections[blank.id] ?? '';
            const right = chosen === blank.correctOption;
            return (
              <div
                key={blank.id}
                className={`p-3.5 rounded-xl border ${
                  submitted && !examMode
                    ? right
                      ? 'border-[var(--accent-sage)] bg-[var(--accent-sage-soft)]/50'
                      : 'border-[var(--accent-rose)] bg-[var(--accent-rose-soft)]/45'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60'
                }`}
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2">
                  {blank.label}
                </div>
                <div className="flex flex-wrap gap-2">
                  {blank.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted && !examMode}
                      onClick={() =>
                        setBlankSelections((prev) => ({ ...prev, [blank.id]: opt }))
                      }
                      className={`px-3 py-1.5 rounded-lg border text-xs font-mono-code transition-all cursor-pointer ${
                        chosen === opt
                          ? 'bg-[var(--accent-terracotta)] text-white border-transparent'
                          : 'bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-strong)] hover:border-[var(--accent-terracotta)]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {submitted && !examMode && (
                  <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--ink-secondary)]">
                    <strong className={right ? 'text-[var(--accent-sage)]' : 'text-[var(--accent-rose)]'}>
                      {right ? 'Correct ✓' : `Expected: ${blank.correctOption}`}
                    </strong>{' '}
                    — {blank.rationale}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          {!submitted ? (
            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleSubmit}
              className="px-4 py-2 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {examMode ? 'Lock Answer' : 'Check Answer'}
            </button>
          ) : (
            !examMode && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-canvas)] text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Try Again
              </button>
            )
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onJumpToLesson && !examMode && (
            <button
              type="button"
              onClick={() => onJumpToLesson(question.moduleId, question.screenId)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--accent-terracotta)] transition-colors cursor-pointer"
            >
              Review Lesson
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
          {question.relatedLabId && onLaunchLab && !examMode && (
            <button
              type="button"
              onClick={() => onLaunchLab(question.relatedLabId!)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#18181B] text-[#F29D80] text-[11px] font-medium hover:bg-[#27272A] cursor-pointer"
            >
              <Terminal className="w-3 h-3" />
              Practice Lab
            </button>
          )}
        </div>
      </div>

      {/* Post-submission Summary Banner */}
      {submitted && !examMode && (
        <div
          className={`mt-4 p-4 rounded-xl border ${
            isCorrect
              ? 'border-[var(--accent-sage)]/35 bg-[var(--accent-sage-soft)]/50'
              : 'border-[var(--accent-rose)]/35 bg-[var(--accent-rose-soft)]/45'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-1">
            {isCorrect ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[var(--accent-sage)]" />
                <span className="text-[var(--accent-sage)]">Correct Engineering Judgment</span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 text-[var(--accent-rose)]" />
                <span className="text-[var(--accent-rose)]">Review the Engineering Principle</span>
              </>
            )}
          </div>
          <p className="text-xs sm:text-[13px] text-[var(--ink-primary)] leading-relaxed flex items-start gap-2">
            <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 text-[var(--accent-terracotta)]" />
            <span>{question.explanation}</span>
          </p>
        </div>
      )}
    </div>
  );
};

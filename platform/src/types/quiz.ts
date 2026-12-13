export type QuestionFormat = 'single-choice' | 'multi-choice' | 'match-pairs' | 'fill-blank-code';

export interface QuizOption {
  id: string;         // "A", "B", "C", "D"
  text: string;
  rationale: string;  // Why this option is right or why it is a trap
}

export interface MatchPair {
  prompt: string;
  correctTarget: string;
  rationale: string;
}

export interface CodeBlank {
  id: string;
  label: string;
  options: string[];
  correctOption: string;
  rationale: string;
}

export interface QuizQuestion {
  id: string;               // e.g. "m1-s02-q1" or "m3-native-cp1"
  moduleId: string;         // "m1" .. "m5"
  screenId: string;         // Source lesson screen ID, e.g. "m3-s02"
  topicCluster: string;     // Topic cluster title
  isNativeCourseItem?: boolean; // True if digitized directly from Skilljar quiz/checkpoint
  difficulty: 'foundational' | 'applied' | 'production-edge';
  format: QuestionFormat;
  prompt: string;
  codeSnippet?: {
    language: string;
    code: string;
    filename?: string;
  };
  // For single-choice & multi-choice
  options?: QuizOption[];
  correctOptionIds?: string[];
  // For match-pairs
  matchTargets?: string[];
  matchPairs?: MatchPair[];
  // For fill-blank-code
  codeBlanks?: CodeBlank[];
  explanation: string;      // Big-picture engineering takeaway
  relatedLabId?: string;    // Deep-link into Claude Code Studio
}

export interface MockExamAttempt {
  id: string;
  startedAt: string;
  completedAt: string;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  durationSec: number;
  byModule: Record<string, { correct: number; total: number }>;
  missedQuestionIds: string[];
}

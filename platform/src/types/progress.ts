import { MockExamAttempt } from './quiz';
import { PermissionMode } from './studio';

export type HighlightColor = 'yellow' | 'terracotta' | 'mint' | 'sky';

export interface TextHighlight {
  id: string;
  screenId: string;
  text: string;
  color: HighlightColor;
  note?: string;
  createdAt: string;
}

export interface QuestionProgress {
  attempts: number;
  correctCount: number;
  consecutiveCorrect: number;
  lastAnsweredAt: string;
  flagged: boolean;
}

export interface UserProgressState {
  version: 1;
  theme: 'editorial-light' | 'dark';
  lastRoute: {
    tab: 'dashboard' | 'study' | 'quiz' | 'studio' | 'reference';
    moduleId?: string;
    screenId?: string;
    labId?: string;
  };
  reading: {
    completedScreenIds: string[];
    bookmarkedScreenIds: string[];
    notesByScreenId: Record<string, string>;
    highlightsByScreenId: Record<string, TextHighlight[]>;
  };
  quizzes: {
    byQuestionId: Record<string, QuestionProgress>;
    moduleBestScore: Record<string, number>;
    mockExams: MockExamAttempt[];
  };
  labs: {
    completedLabIds: string[];
    fileOverridesByLabId: Record<string, Record<string, string>>;
    lastModeByLabId: Record<string, PermissionMode>;
  };
  studio: {
    liveApiEnabled: boolean;
    preferredModel: string;
  };
}

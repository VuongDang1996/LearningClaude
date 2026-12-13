import type { QuizQuestion } from '../../types/quiz';
import { M1_QUIZZES } from './m1-quizzes';
import { M2_QUIZZES } from './m2-quizzes';
import { M3_QUIZZES } from './m3-quizzes';
import { M4_QUIZZES } from './m4-quizzes';
import { M5_QUIZZES } from './m5-quizzes';

export const ALL_QUIZZES: QuizQuestion[] = [
  ...M1_QUIZZES,
  ...M2_QUIZZES,
  ...M3_QUIZZES,
  ...M4_QUIZZES,
  ...M5_QUIZZES,
];

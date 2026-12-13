import { describe, expect, it } from 'vitest';
import curriculumRaw from '../generated/curriculum.json';
import type { CurriculumData } from '../../types/curriculum';
import { ALL_QUIZZES } from '../quizzes';
import { ALL_LABS } from '../labs';

const curriculum = curriculumRaw as CurriculumData;

describe('Quiz Bank Structural & Curriculum Integrity', () => {
  it('contains >= 160 unique questions spanning all 5 modules', () => {
    expect(ALL_QUIZZES.length).toBeGreaterThanOrEqual(160);
    const ids = new Set(ALL_QUIZZES.map((q) => q.id));
    expect(ids.size).toBe(ALL_QUIZZES.length);

    for (const modId of ['m1', 'm2', 'm3', 'm4', 'm5']) {
      const count = ALL_QUIZZES.filter((q) => q.moduleId === modId).length;
      expect(count).toBeGreaterThanOrEqual(15);
    }
  });

  it('links every question to valid screenIds, valid labIds, and valid answer keys', () => {
    const validScreenIds = new Set(curriculum.modules.flatMap((m) => m.screens.map((s) => s.id)));
    const validLabIds = new Set(ALL_LABS.map((l) => l.id));

    for (const q of ALL_QUIZZES) {
      expect(validScreenIds.has(q.screenId), `Invalid screenId "${q.screenId}" on ${q.id}`).toBe(true);
      if (q.relatedLabId) {
        expect(validLabIds.has(q.relatedLabId), `Invalid relatedLabId "${q.relatedLabId}" on ${q.id}`).toBe(true);
      }

      if (q.format === 'single-choice' || q.format === 'multi-choice') {
        expect(q.options && q.options.length >= 2, `Missing options on ${q.id}`).toBe(true);
        const optIds = new Set((q.options ?? []).map((o) => o.id));
        expect(q.correctOptionIds && q.correctOptionIds.length >= 1, `Missing correctOptionIds on ${q.id}`).toBe(true);
        for (const cid of q.correctOptionIds ?? []) {
          expect(optIds.has(cid), `Correct option "${cid}" missing on ${q.id}`).toBe(true);
        }
      } else if (q.format === 'match-pairs') {
        const targets = new Set(q.matchTargets ?? []);
        expect((q.matchPairs ?? []).length).toBeGreaterThan(0);
        for (const pair of q.matchPairs ?? []) {
          expect(targets.has(pair.correctTarget), `Target "${pair.correctTarget}" missing on ${q.id}`).toBe(true);
        }
      } else if (q.format === 'fill-blank-code') {
        expect((q.codeBlanks ?? []).length).toBeGreaterThan(0);
        for (const b of q.codeBlanks ?? []) {
          expect(b.options.includes(b.correctOption), `Blank "${b.id}" correctOption missing on ${q.id}`).toBe(true);
        }
      }
    }
  });
});

import { useCallback, useEffect, useState } from 'react';
import type { HighlightColor, TextHighlight, UserProgressState } from '../types/progress';
import type { MockExamAttempt } from '../types/quiz';
import type { PermissionMode } from '../types/studio';

const STORAGE_KEY = 'ccdf_platform_v1';

const DEFAULT_STATE: UserProgressState = {
  version: 1,
  theme: 'editorial-light',
  lastRoute: {
    tab: 'dashboard',
    moduleId: 'm1',
    screenId: 'm1-s01',
    labId: 'lab-09',
  },
  reading: {
    completedScreenIds: [],
    bookmarkedScreenIds: [],
    notesByScreenId: {},
    highlightsByScreenId: {},
  },
  quizzes: {
    byQuestionId: {},
    moduleBestScore: {},
    mockExams: [],
  },
  labs: {
    completedLabIds: [],
    fileOverridesByLabId: {},
    lastModeByLabId: {},
  },
  studio: {
    liveApiEnabled: false,
    preferredModel: 'claude-sonnet-4-6',
  },
};

function loadState(): UserProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.version === 1) {
      return {
        ...DEFAULT_STATE,
        ...parsed,
        reading: { ...DEFAULT_STATE.reading, ...parsed.reading },
        quizzes: { ...DEFAULT_STATE.quizzes, ...parsed.quizzes },
        labs: { ...DEFAULT_STATE.labs, ...parsed.labs },
        studio: { ...DEFAULT_STATE.studio, ...parsed.studio },
        lastRoute: { ...DEFAULT_STATE.lastRoute, ...parsed.lastRoute },
      };
    }
  } catch {
    // fallback to default
  }
  return DEFAULT_STATE;
}

export function useProgressStore() {
  const [state, setState] = useState<UserProgressState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'editorial-light' : 'dark',
    }));
  }, []);

  const setLastRoute = useCallback((patch: Partial<UserProgressState['lastRoute']>) => {
    setState((prev) => ({
      ...prev,
      lastRoute: { ...prev.lastRoute, ...patch },
    }));
  }, []);

  const toggleScreenComplete = useCallback((screenId: string, forceValue?: boolean) => {
    setState((prev) => {
      const exists = prev.reading.completedScreenIds.includes(screenId);
      const shouldBeComplete = forceValue !== undefined ? forceValue : !exists;
      if (shouldBeComplete === exists) return prev;
      const next = shouldBeComplete
        ? [...prev.reading.completedScreenIds, screenId]
        : prev.reading.completedScreenIds.filter((id) => id !== screenId);
      return { ...prev, reading: { ...prev.reading, completedScreenIds: next } };
    });
  }, []);

  const toggleBookmark = useCallback((screenId: string) => {
    setState((prev) => {
      const exists = prev.reading.bookmarkedScreenIds.includes(screenId);
      const next = exists
        ? prev.reading.bookmarkedScreenIds.filter((id) => id !== screenId)
        : [...prev.reading.bookmarkedScreenIds, screenId];
      return { ...prev, reading: { ...prev.reading, bookmarkedScreenIds: next } };
    });
  }, []);

  const saveNote = useCallback((screenId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      reading: {
        ...prev.reading,
        notesByScreenId: { ...prev.reading.notesByScreenId, [screenId]: note },
      },
    }));
  }, []);

  const addHighlight = useCallback(
    (screenId: string, rawText: string, color: HighlightColor = 'yellow', note?: string) => {
      const text = rawText.trim();
      if (!text) return;
      setState((prev) => {
        const existing = prev.reading.highlightsByScreenId[screenId] ?? [];
        // If identical snippet already highlighted, update its color/note instead of duplicating
        const dupIdx = existing.findIndex((h) => h.text === text);
        let nextList: TextHighlight[];
        if (dupIdx >= 0) {
          nextList = existing.map((h, i) =>
            i === dupIdx ? { ...h, color, note: note !== undefined ? note : h.note } : h
          );
        } else {
          const item: TextHighlight = {
            id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            screenId,
            text,
            color,
            note,
            createdAt: new Date().toISOString(),
          };
          nextList = [item, ...existing];
        }
        return {
          ...prev,
          reading: {
            ...prev.reading,
            highlightsByScreenId: {
              ...prev.reading.highlightsByScreenId,
              [screenId]: nextList,
            },
          },
        };
      });
    },
    []
  );

  const removeHighlight = useCallback((screenId: string, highlightId: string) => {
    setState((prev) => {
      const existing = prev.reading.highlightsByScreenId[screenId] ?? [];
      return {
        ...prev,
        reading: {
          ...prev.reading,
          highlightsByScreenId: {
            ...prev.reading.highlightsByScreenId,
            [screenId]: existing.filter((h) => h.id !== highlightId),
          },
        },
      };
    });
  }, []);

  const updateHighlight = useCallback(
    (screenId: string, highlightId: string, patch: { color?: HighlightColor; note?: string }) => {
      setState((prev) => {
        const existing = prev.reading.highlightsByScreenId[screenId] ?? [];
        return {
          ...prev,
          reading: {
            ...prev.reading,
            highlightsByScreenId: {
              ...prev.reading.highlightsByScreenId,
              [screenId]: existing.map((h) => (h.id === highlightId ? { ...h, ...patch } : h)),
            },
          },
        };
      });
    },
    []
  );

  const recordQuestionAttempt = useCallback((questionId: string, isCorrect: boolean) => {
    setState((prev) => {
      const existing = prev.quizzes.byQuestionId[questionId] ?? {
        attempts: 0,
        correctCount: 0,
        consecutiveCorrect: 0,
        lastAnsweredAt: '',
        flagged: false,
      };
      return {
        ...prev,
        quizzes: {
          ...prev.quizzes,
          byQuestionId: {
            ...prev.quizzes.byQuestionId,
            [questionId]: {
              ...existing,
              attempts: existing.attempts + 1,
              correctCount: existing.correctCount + (isCorrect ? 1 : 0),
              consecutiveCorrect: isCorrect ? existing.consecutiveCorrect + 1 : 0,
              lastAnsweredAt: new Date().toISOString(),
            },
          },
        },
      };
    });
  }, []);

  const toggleQuestionFlag = useCallback((questionId: string) => {
    setState((prev) => {
      const existing = prev.quizzes.byQuestionId[questionId] ?? {
        attempts: 0,
        correctCount: 0,
        consecutiveCorrect: 0,
        lastAnsweredAt: '',
        flagged: false,
      };
      return {
        ...prev,
        quizzes: {
          ...prev.quizzes,
          byQuestionId: {
            ...prev.quizzes.byQuestionId,
            [questionId]: { ...existing, flagged: !existing.flagged },
          },
        },
      };
    });
  }, []);

  const recordModuleExamScore = useCallback((moduleId: string, scorePercent: number) => {
    setState((prev) => ({
      ...prev,
      quizzes: {
        ...prev.quizzes,
        moduleBestScore: {
          ...prev.quizzes.moduleBestScore,
          [moduleId]: Math.max(prev.quizzes.moduleBestScore[moduleId] ?? 0, scorePercent),
        },
      },
    }));
  }, []);

  const recordMockExam = useCallback((attempt: MockExamAttempt) => {
    setState((prev) => ({
      ...prev,
      quizzes: {
        ...prev.quizzes,
        mockExams: [attempt, ...prev.quizzes.mockExams].slice(0, 20),
      },
    }));
  }, []);

  const markLabCompleted = useCallback((labId: string) => {
    setState((prev) => {
      if (prev.labs.completedLabIds.includes(labId)) return prev;
      return {
        ...prev,
        labs: { ...prev.labs, completedLabIds: [...prev.labs.completedLabIds, labId] },
      };
    });
  }, []);

  const saveLabFiles = useCallback((labId: string, files: Record<string, string>) => {
    setState((prev) => ({
      ...prev,
      labs: {
        ...prev.labs,
        fileOverridesByLabId: { ...prev.labs.fileOverridesByLabId, [labId]: files },
      },
    }));
  }, []);

  const resetLabFiles = useCallback((labId: string) => {
    setState((prev) => {
      const copy = { ...prev.labs.fileOverridesByLabId };
      delete copy[labId];
      return { ...prev, labs: { ...prev.labs, fileOverridesByLabId: copy } };
    });
  }, []);

  const setLabMode = useCallback((labId: string, mode: PermissionMode) => {
    setState((prev) => ({
      ...prev,
      labs: {
        ...prev.labs,
        lastModeByLabId: { ...prev.labs.lastModeByLabId, [labId]: mode },
      },
    }));
  }, []);

  const setLiveApiEnabled = useCallback((enabled: boolean) => {
    setState((prev) => ({
      ...prev,
      studio: { ...prev.studio, liveApiEnabled: enabled },
    }));
  }, []);

  const exportProgressJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importProgressJson = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed && parsed.version === 1) {
        setState({
          ...DEFAULT_STATE,
          ...parsed,
          reading: { ...DEFAULT_STATE.reading, ...parsed.reading },
          quizzes: { ...DEFAULT_STATE.quizzes, ...parsed.quizzes },
          labs: { ...DEFAULT_STATE.labs, ...parsed.labs },
          studio: { ...DEFAULT_STATE.studio, ...parsed.studio },
        });
        return true;
      }
    } catch {
      // invalid JSON
    }
    return false;
  }, []);

  const resetAllProgress = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  return {
    state,
    toggleTheme,
    setLastRoute,
    toggleScreenComplete,
    toggleBookmark,
    saveNote,
    addHighlight,
    removeHighlight,
    updateHighlight,
    recordQuestionAttempt,
    toggleQuestionFlag,
    recordModuleExamScore,
    recordMockExam,
    markLabCompleted,
    saveLabFiles,
    resetLabFiles,
    setLabMode,
    setLiveApiEnabled,
    exportProgressJson,
    importProgressJson,
    resetAllProgress,
  };
}

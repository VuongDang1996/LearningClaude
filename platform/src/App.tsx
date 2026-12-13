import React, { useEffect, useMemo, useState } from 'react';
import curriculumRaw from './data/generated/curriculum.json';
import glossaryRaw from './data/generated/glossary.json';
import tablesRaw from './data/generated/tables.json';
import type { CurriculumData, GlossaryEntry, ReferenceTableEntry } from './types/curriculum';
import { ALL_QUIZZES } from './data/quizzes';
import { ALL_LABS } from './data/labs';
import { useProgressStore } from './store/useProgressStore';
import { TopNav, type NavTab } from './components/layout/TopNav';
import { CommandPalette } from './components/layout/CommandPalette';
import { DashboardView } from './components/dashboard/DashboardView';
import { StudyHubView } from './components/reader/StudyHubView';
import { QuizHubView } from './components/quiz/QuizHubView';
import { StudioView } from './components/studio/StudioView';
import { ReferenceLibraryView } from './components/reference/ReferenceLibraryView';

const curriculum = curriculumRaw as CurriculumData;
const glossary = glossaryRaw as GlossaryEntry[];
const tables = tablesRaw as ReferenceTableEntry[];

export function App() {
  const store = useProgressStore();
  const [activeTab, setActiveTab] = useState<NavTab>(store.state.lastRoute.tab ?? 'dashboard');
  const [activeModuleId, setActiveModuleId] = useState<string>(store.state.lastRoute.moduleId ?? 'm1');
  const [activeScreenId, setActiveScreenId] = useState<string>(store.state.lastRoute.screenId ?? 'm1-s01');
  const [activeLabId, setActiveLabId] = useState<string>(store.state.lastRoute.labId ?? 'lab-09');
  const [quizModuleFilter, setQuizModuleFilter] = useState<string>('all');
  const [autoStartMock, setAutoStartMock] = useState<boolean>(false);
  const [referenceSearch, setReferenceSearch] = useState<string>('');
  const [searchOpen, setSearchOpen] = useState<boolean>(false);

  // Global Ctrl+K / Cmd+K search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigateTab = (tab: NavTab) => {
    setAutoStartMock(false);
    setActiveTab(tab);
    store.setLastRoute({ tab });
  };

  const openLesson = (moduleId: string, screenId?: string) => {
    const mod = curriculum.modules.find((m) => m.id === moduleId) ?? curriculum.modules[0];
    const targetScreen =
      screenId && mod.screens.some((s) => s.id === screenId)
        ? screenId
        : mod.screens[0]?.id ?? 'm1-s01';
    setActiveModuleId(mod.id);
    setActiveScreenId(targetScreen);
    setActiveTab('study');
    store.setLastRoute({ tab: 'study', moduleId: mod.id, screenId: targetScreen });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLab = (labId: string) => {
    setActiveLabId(labId);
    setActiveTab('studio');
    store.setLastRoute({ tab: 'studio', labId });
  };

  const openModuleQuiz = (moduleId: string) => {
    setQuizModuleFilter(moduleId);
    setAutoStartMock(false);
    setActiveTab('quiz');
    store.setLastRoute({ tab: 'quiz', moduleId });
  };

  const openMockExam = () => {
    setQuizModuleFilter('all');
    setAutoStartMock(true);
    setActiveTab('quiz');
    store.setLastRoute({ tab: 'quiz' });
  };

  const overallCompletionPct = useMemo(() => {
    const readRatio = store.state.reading.completedScreenIds.length / Math.max(1, curriculum.totalScreens);
    const quizMastered = ALL_QUIZZES.filter(
      (q) => (store.state.quizzes.byQuestionId[q.id]?.correctCount ?? 0) > 0
    ).length;
    const quizRatio = quizMastered / Math.max(1, ALL_QUIZZES.length);
    const labRatio = store.state.labs.completedLabIds.length / Math.max(1, ALL_LABS.length);
    return Math.round(((readRatio + quizRatio + labRatio) / 3) * 100);
  }, [store.state]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <TopNav
        activeTab={activeTab}
        onChangeTab={navigateTab}
        onOpenSearch={() => setSearchOpen(true)}
        theme={store.state.theme}
        onToggleTheme={store.toggleTheme}
        overallCompletionPct={overallCompletionPct}
        onExportJson={store.exportProgressJson}
        onImportJson={store.importProgressJson}
        onResetProgress={store.resetAllProgress}
      />

      <div className="flex-1">
        {activeTab === 'dashboard' && (
          <DashboardView
            modules={curriculum.modules}
            questions={ALL_QUIZZES}
            labs={ALL_LABS}
            progress={store.state}
            onOpenModule={openLesson}
            onOpenModuleQuiz={openModuleQuiz}
            onOpenMockExam={openMockExam}
            onOpenStudioLab={openLab}
          />
        )}

        {activeTab === 'study' && (
          <StudyHubView
            modules={curriculum.modules}
            activeModuleId={activeModuleId}
            activeScreenId={activeScreenId}
            questions={ALL_QUIZZES}
            labs={ALL_LABS}
            progress={store.state}
            onSelectScreen={(modId, scrId) => openLesson(modId, scrId)}
            onToggleComplete={store.toggleScreenComplete}
            onToggleBookmark={store.toggleBookmark}
            onSaveNote={store.saveNote}
            onAddHighlight={store.addHighlight}
            onRemoveHighlight={store.removeHighlight}
            onUpdateHighlight={store.updateHighlight}
            onRecordAnswer={store.recordQuestionAttempt}
            onToggleFlag={store.toggleQuestionFlag}
            onOpenLab={openLab}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizHubView
            modules={curriculum.modules}
            questions={ALL_QUIZZES}
            progress={store.state}
            initialModuleFilter={quizModuleFilter}
            autoStartMock={autoStartMock}
            onRecordAnswer={store.recordQuestionAttempt}
            onToggleFlag={store.toggleQuestionFlag}
            onRecordModuleExam={store.recordModuleExamScore}
            onRecordMockExam={store.recordMockExam}
            onJumpToLesson={openLesson}
            onLaunchLab={openLab}
          />
        )}

        {activeTab === 'studio' && (
          <StudioView
            labs={ALL_LABS}
            activeLabId={activeLabId}
            completedLabIds={store.state.labs.completedLabIds}
            savedFileOverrides={store.state.labs.fileOverridesByLabId}
            savedModeByLab={store.state.labs.lastModeByLabId}
            liveApiEnabled={store.state.studio.liveApiEnabled}
            onSelectLab={(id) => {
              setActiveLabId(id);
              store.setLastRoute({ labId: id });
            }}
            onSaveLabFiles={store.saveLabFiles}
            onResetLabFiles={store.resetLabFiles}
            onSetLabMode={store.setLabMode}
            onMarkLabComplete={store.markLabCompleted}
            onSetLiveApiEnabled={store.setLiveApiEnabled}
            onJumpToLesson={openLesson}
          />
        )}

        {activeTab === 'reference' && (
          <ReferenceLibraryView
            glossary={glossary}
            tables={tables}
            initialSearch={referenceSearch}
            onJumpToLesson={openLesson}
          />
        )}
      </div>

      <CommandPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        modules={curriculum.modules}
        glossary={glossary}
        labs={ALL_LABS}
        questions={ALL_QUIZZES}
        onSelectLesson={(mId, sId) => openLesson(mId, sId)}
        onSelectLab={(labId) => openLab(labId)}
        onSelectQuiz={(mId) => openModuleQuiz(mId)}
        onSelectGlossary={(term) => {
          setReferenceSearch(term);
          setActiveTab('reference');
        }}
      />
    </div>
  );
}

export default App;

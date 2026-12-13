import React, { useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  GraduationCap,
  LayoutDashboard,
  Library,
  Moon,
  RotateCcw,
  Search,
  Settings,
  Sun,
  Terminal,
  Upload,
  X,
} from 'lucide-react';

export type NavTab = 'dashboard' | 'study' | 'quiz' | 'studio' | 'reference';

interface TopNavProps {
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  onOpenSearch: () => void;
  theme: 'editorial-light' | 'dark';
  onToggleTheme: () => void;
  overallCompletionPct: number;
  onExportJson: () => string;
  onImportJson: (raw: string) => boolean;
  onResetProgress: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'study', label: 'Study Hub', icon: BookOpen },
  { id: 'quiz', label: 'Quizzes', icon: GraduationCap },
  { id: 'studio', label: 'Claude Code Studio', icon: Terminal },
  { id: 'reference', label: 'Glossary & Tables', icon: Library },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onChangeTab,
  onOpenSearch,
  theme,
  onToggleTheme,
  overallCompletionPct,
  onExportJson,
  onImportJson,
  onResetProgress,
}) => {
  const [showDataModal, setShowDataModal] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadBackup = () => {
    const data = onExportJson();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `claude-dev-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportJson(String(reader.result ?? ''));
      setImportStatus(ok ? 'Progress restored successfully!' : 'Invalid progress backup file.');
      setTimeout(() => setImportStatus(null), 3500);
    };
    reader.readAsText(file);
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur supports-[backdrop-filter]:bg-[var(--bg-surface)]/85">
        <div className="max-w-[1600px] mx-auto h-full px-4 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onChangeTab('dashboard')}
            className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[#D97757] text-white flex items-center justify-center font-mono-code font-bold text-sm shadow-xs">
              ✻
            </div>
            <div className="hidden xl:block leading-tight">
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                Anthropic Prep
              </div>
              <div className="text-[13px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-terracotta)] transition-colors">
                Claude Dev Foundations
              </div>
            </div>
          </button>

          {/* Primary Navigation */}
          <nav className="flex items-center gap-1 py-1 min-w-0 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? item.id === 'studio'
                        ? 'bg-[#18181B] text-[#F29D80] shadow-xs'
                        : 'bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              title="Search everything (Ctrl+K)"
              className="hidden lg:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden 2xl:inline">Search notes, quizzes, labs…</span>
              <span className="2xl:hidden">Search</span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono-code rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              className="lg:hidden p-2 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            <div
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--ink-secondary)]"
              title="Overall reading, quiz, and lab progress"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-sage)]" />
              <span>{overallCompletionPct}% Ready</span>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              title="Toggle light/dark mode"
              className="p-2 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setShowDataModal(true)}
              title="Backup & Progress Settings"
              className="p-2 rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Progress Export/Import Modal */}
      {showDataModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[var(--ink-primary)]">Progress & Data Backup</h2>
              <button
                type="button"
                onClick={() => setShowDataModal(false)}
                className="p-1 rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[var(--ink-secondary)] mb-5 leading-relaxed">
              Your reading progress, personal study notes, quiz mastery history, and Claude Code lab edits are stored locally in your browser. Export a JSON snapshot anytime to back up or transfer devices.
            </p>
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export Progress JSON
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-canvas)] text-[var(--ink-primary)] text-sm font-medium transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Import Progress Backup
              </button>

              {importStatus && (
                <div className="text-xs text-center font-medium text-[var(--accent-sage)] py-1">
                  {importStatus}
                </div>
              )}

              <div className="pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Reset all reading progress, quiz history, notes, and lab overrides?')) {
                      onResetProgress();
                      setShowDataModal(false);
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-[var(--accent-rose)] hover:bg-[var(--accent-rose-soft)] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset All Local Progress
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

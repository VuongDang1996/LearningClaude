import React, { useEffect, useState } from 'react';
import {
  Download,
  Maximize2,
  Network,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ChapterMindMap } from '../../data/mindmaps';

interface MindMapLightboxProps {
  mindMap: ChapterMindMap | null;
  onClose: () => void;
}

export const MindMapLightbox: React.FC<MindMapLightboxProps> = ({ mindMap, onClose }) => {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setZoom(1);
  }, [mindMap?.moduleId]);

  useEffect(() => {
    if (!mindMap) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))));
      else if (e.key === '-') setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))));
      else if (e.key === '0') setZoom(1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mindMap, onClose]);

  if (!mindMap) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex flex-col p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[1440px] mx-auto flex-1 flex flex-col rounded-2xl border border-zinc-700 bg-[#141416] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Lightbox Controls */}
        <div className="px-4 py-3 bg-[#1B1B20] border-b border-zinc-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-mono-code text-xs font-bold px-2 py-0.5 rounded bg-[#D97757]/20 text-[#F29D80]">
              {mindMap.shortLabel}
            </span>
            <h3 className="text-sm font-semibold text-zinc-100 truncate">
              {mindMap.title} — Visual Mind Map
            </h3>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
              title="Zoom out (-)"
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="font-mono-code text-xs text-zinc-300 w-12 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
              title="Zoom in (+)"
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              title="Reset zoom (0)"
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <a
              href={mindMap.imagePath}
              download={mindMap.downloadName}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D97757] hover:bg-[#C46343] text-white text-xs font-semibold ml-1"
            >
              <Download className="w-3.5 h-3.5" />
              Download JPG
            </a>
            <button
              type="button"
              onClick={onClose}
              title="Close (Esc)"
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white cursor-pointer ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Zoom Canvas */}
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-[#0F0F12]">
          <img
            src={mindMap.imagePath}
            alt={`${mindMap.title} Mind Map`}
            style={{ width: `${zoom * 100}%`, maxWidth: zoom === 1 ? '100%' : 'none' }}
            className="rounded-xl shadow-lg transition-all duration-150 select-none"
          />
        </div>
      </div>
    </div>
  );
};

interface MindMapCardProps {
  mindMap: ChapterMindMap;
  compact?: boolean;
  onJumpToModule?: (moduleId: string) => void;
}

export const MindMapCard: React.FC<MindMapCardProps> = ({
  mindMap,
  compact = false,
  onJumpToModule,
}) => {
  const [zoom, setZoom] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);

  return (
    <>
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-xs">
        <div className="px-4 py-3 bg-[var(--bg-subtle)]/70 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 font-mono-code text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--accent-clay-soft)] text-[var(--accent-terracotta)]">
              <Network className="w-3 h-3" />
              {mindMap.shortLabel}
            </span>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)] truncate">
              {mindMap.title}
            </h3>
          </div>

          <div className="flex items-center gap-1.5">
            {!compact && (
              <>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
                  className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                  title="Zoom out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono-code text-[11px] text-[var(--ink-muted)] w-10 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
                  className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                  title="Zoom in"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setFullscreen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Full Screen
            </button>

            <a
              href={mindMap.imagePath}
              download={mindMap.downloadName}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--accent-terracotta)] hover:bg-[var(--accent-terracotta-hover)] text-white text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" />
              JPG
            </a>
          </div>
        </div>

        <div className="p-4 bg-[#FAF9F5] dark:bg-[#161614] overflow-auto">
          <img
            src={mindMap.imagePath}
            alt={`${mindMap.title} Mind Map`}
            onClick={() => setFullscreen(true)}
            style={{ width: `${zoom * 100}%`, maxWidth: zoom === 1 ? '100%' : 'none' }}
            className="mx-auto rounded-xl border border-[var(--border-subtle)] cursor-zoom-in transition-all duration-150"
          />
        </div>

        <div className="px-4 py-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 bg-[var(--bg-surface)]">
          <div className="flex flex-wrap gap-1.5">
            {mindMap.keyBranches.map((br) => (
              <span
                key={br}
                className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--ink-secondary)]"
              >
                {br}
              </span>
            ))}
          </div>
          {onJumpToModule && (
            <button
              type="button"
              onClick={() => onJumpToModule(mindMap.moduleId)}
              className="text-xs font-semibold text-[var(--accent-terracotta)] hover:underline cursor-pointer shrink-0"
            >
              Open Module →
            </button>
          )}
        </div>
      </div>

      <MindMapLightbox mindMap={fullscreen ? mindMap : null} onClose={() => setFullscreen(false)} />
    </>
  );
};

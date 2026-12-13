# Claude Certified Developer Foundations — Learning & Practice Platform

Interactive local-first web platform generated directly from your 5 course markdown files (`01-*.md` to `05-*.md`).

## Quick Start (Windows)

Double-click `start-platform.bat` in the parent `course-notes/` folder, or run in PowerShell:

```powershell
$env:Path = "$env:LOCALAPPDATA\Programs\nodejs;$env:Path"
cd platform
npm.cmd run dev
```

Then open **http://localhost:5173**.

## What’s Included

1. **Study Hub (108 Screens)**: Full parsed curriculum with clean tables, interactive permission-mode tabs, 3D flip cards, Watch Out incident traces, syntax-highlighted code blocks, personal auto-saved notes, bookmarks, and `Ctrl+K` fuzzy search.
2. **Quizzes & Certification Mock Exams**: Per-section scenario MCQs, digitized official checkpoints & matching/code-blank exercises, module mastery tests (80% pass bar), a timed 60-question Certification Mock Exam, and a spaced-repetition review deck.
3. **Claude Code Studio (21 Hands-On Labs)**: Authentic dark CLI + CodeMirror 6 virtual file workspace + unified diff viewer, `Shift+Tab` 6-mode permission switcher, 4-level settings hierarchy (`Enterprise > Local > Project > User`), `PreToolUse` exit-code-2 hooks, slash commands (`/init`, `/permissions`, `/hooks`, `/mcp`, `/context`, `/compact`, `/model`, `/agents`, `/skills`, `/eval`, `/verify`), live Context/Cost meter, Wire/Trace inspector, and optional Live Anthropic API (BYOK) toggle.
4. **Reference Library**: Master Glossary + all 36 engineering decision tables searchable in one place.

## Useful Commands

- `npm.cmd run build:data` — Re-parse `01-*.md`..`05-*.md` into structured JSON
- `npm.cmd run verify:data` — Confirm 108/108 screens & 36/36 tables parsed cleanly
- `npm.cmd test` — Run Vitest unit & quiz-integrity tests
- `npm.cmd run build` — Strict TypeScript check + static production bundle (`dist/`)

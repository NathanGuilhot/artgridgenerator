# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- **Dev server:** `yarn dev` (Vite with HMR)
- **Build:** `yarn build` (TypeScript type-check + Vite build)
- **Lint:** `yarn lint` (ESLint with React hooks + TypeScript rules)
- **Preview:** `yarn preview` (serve built output)

No test framework is configured.

## Tech Stack

React 19 + TypeScript + Vite 8 + Tailwind CSS 4. No external state management — uses `useReducer` with a custom `gridReducer`. Client-side only, no backend.

## Architecture

**App flow:** Upload view → Editor view. `App.tsx` owns all state via `useGridState` hook (wraps `useReducer`). State and dispatch flow down as props.

**Grid model:** 9 cells in a 3x3 grid. Position 4 is the fixed center. The 8 surrounding positions form a "ring" (order: `[0, 1, 2, 5, 8, 7, 6, 3]`) used for auto-sort by hue. Types defined in `src/types.ts`.

**Key hooks:**
- `useGridState` — reducer-based grid state management
- `useImageUpload` — file validation, resize if >4000px, color analysis on upload
- `useZoomPan` — wheel/pointer/pinch zoom and drag pan per cell
- `useDragReorder` — drag-to-swap between cells (long-press on mobile)
- `useExport` — renders 3000x3000 PNG export via offscreen canvas

**Key utils:**
- `colorAnalysis.ts` — samples 50x50 canvas to extract dominant HSL color and luminance
- `autoSort.ts` — sorts surrounding images by hue in ring order, finds optimal rotation to minimize color transitions
- `loadImage.ts` — Promise wrapper for HTMLImageElement loading

**Responsive:** Mobile (<768px) uses touch gestures and bottom sheets; desktop uses popovers and mouse interactions. Tailwind `md:` breakpoint.

## Styling

Dark theme with custom CSS variables in `src/index.css`. All styling via Tailwind utility classes. Custom theme colors: `--color-bg: #0a0a0a`, `--color-accent: #6366f1` (indigo).

## Build Status

Phases 1–7 are complete (setup, types, upload, grid editor, zoom/pan, auto-sort, drag reorder). Phases 8–10 (per-cell adjustments, export, polish) are in progress — see `.llm/todo.md` for details.

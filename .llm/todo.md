# Art Grid Generator — Todo

## Phase 1: Project Setup
- [ ] Initialize Vite project with React + TypeScript template using yarn
- [ ] Install and configure Tailwind CSS
- [ ] Set up project structure (components/, hooks/, utils/, types.ts)
- [ ] Configure dark theme base styles and typography (Inter font)
- [ ] Set up index.html with proper meta tags (viewport, title, favicon)

## Phase 2: Core Types & Data Model
- [ ] Define TypeScript types (GridImage, GridState, etc.) in types.ts
- [ ] Implement grid state management with useReducer (add, remove, swap, update image)

## Phase 3: Upload Flow
- [ ] Build DropZone component (drag-and-drop + file picker)
- [ ] Build UploadView with 3x3 empty grid layout (center slot distinguished)
- [ ] Implement useImageUpload hook (file validation, object URL creation, resize if > 4000px)
- [ ] Add upload progress indicator (X/9 images uploaded)
- [ ] Handle bulk upload (auto-assign center + 8 surrounding)
- [ ] Smooth transition from upload view to editor view

## Phase 4: Grid Display & Editor
- [ ] Build GridEditor component (3x3 responsive grid layout)
- [ ] Build GridCell component (clipped image container with CSS transforms)
- [ ] Make grid responsive (fills viewport width on mobile, centered with max-width on desktop)
- [ ] Add cell selection state (subtle highlight on selected cell)

## Phase 5: Zoom & Pan
- [ ] Implement useZoomPan hook with pointer events
- [ ] Desktop: mouse wheel to zoom, click-drag to pan
- [ ] Mobile: pinch-to-zoom, touch-drag to pan
- [ ] Constrain so image always covers the cell (no empty space visible)
- [ ] Smooth transform animations

## Phase 6: Color Analysis & Auto-Sort
- [ ] Implement colorAnalysis.ts — extract dominant color (HSL) and average luminance via canvas pixel sampling
- [ ] Implement autoSort.ts — sort 8 artworks by hue into a ring pattern around the center for visual coherence
- [ ] Run auto-sort automatically when all 9 images are uploaded
- [ ] Add "Re-sort" button in editor

## Phase 7: Drag to Reorder
- [ ] Implement useDragReorder hook with pointer events
- [ ] Visual feedback: lifted cell with drop shadow, drop target highlight
- [ ] Swap positions on drop with smooth animation
- [ ] Mobile: long-press to initiate drag

## Phase 8: Per-Cell Adjustments
- [ ] Build ImageAdjuster component (brightness + saturation sliders)
- [ ] Desktop: show controls as popover on cell click/selection
- [ ] Mobile: show controls below grid or in bottom sheet on cell tap
- [ ] Apply CSS filter for real-time preview
- [ ] Add per-cell reset button
- [ ] Add replace image option per cell

## Phase 9: Export
- [ ] Implement useExport hook — render 9 cells to offscreen canvas (3000x3000)
- [ ] Apply zoom/pan transforms and brightness/saturation filters per cell on canvas
- [ ] Render 2px dark gaps between cells
- [ ] Download as PNG via canvas.toBlob()
- [ ] Show export progress/loading state

## Phase 10: Polish & Mobile
- [ ] Fine-tune responsive breakpoints and touch targets (min 44px)
- [ ] Add smooth transitions and micro-animations throughout
- [ ] Sticky download button bar on mobile
- [ ] Test and fix touch gesture conflicts (zoom vs pan vs drag-reorder)
- [ ] Hover states on desktop
- [ ] Empty state and error handling (invalid file types, oversized files)
- [ ] Final visual polish — spacing, shadows, colors, consistency

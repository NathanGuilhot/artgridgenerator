# Art Grid Generator — Specification

## Overview
A browser-based tool for artists to create "Art vs Artist" grid images. The artist uploads 8 artworks and 1 central picture (typically a self-portrait or avatar) into a 3x3 grid. The app automatically arranges the artworks for visual coherence, and provides tools to fine-tune the result before exporting as a single square image.

No login. No backend. Everything runs in the browser.

## User Flow

### 1. Landing / Upload
- User arrives on a clean dark page with a 3x3 grid of empty slots
- The center slot is visually distinct, labeled "Your Photo" or "Artist"
- The 8 surrounding slots are labeled "Artwork"
- User can:
  - Click any slot to open a file picker
  - Drag and drop images onto slots
  - Upload all 9 at once (auto-assigns center + 8 surrounding)
- Accepted formats: JPEG, PNG, WebP
- Images are processed client-side (resized if extremely large to prevent memory issues)
- As images are added, thumbnails appear in their slots
- A progress indicator shows how many of 9 images are uploaded

### 2. Auto-Arrangement
- Once all 9 images are uploaded, the app transitions to the editor view
- The 8 surrounding artworks are automatically sorted by color/luminance for visual harmony
- The center image stays fixed
- Sorting strategy: analyze dominant color (hue) and average luminance of each artwork, then arrange in a ring pattern so adjacent cells have similar tones, creating a natural gradient flow

### 3. Grid Editor
- Full 3x3 grid displayed, filling available space
- Each cell shows the image with its current zoom/pan/adjustments
- Available actions:
  - **Zoom & Pan** (per cell): pinch or scroll to zoom, drag to pan within the cell. Image always covers the cell completely (no empty space).
  - **Drag to Reorder**: drag an image from one cell to another to swap their positions
  - **Brightness & Saturation** (per cell): tap/click a cell to reveal compact sliders. Range: brightness 50%–150%, saturation 0%–200%. Defaults at 100%.
  - **Reset**: reset a single cell's adjustments to defaults
  - **Re-sort**: button to re-run the auto-sort algorithm
  - **Replace Image**: option to replace a single image without resetting everything

### 4. Export
- "Download" button generates the final image
- Renders all 9 cells to an offscreen canvas at high resolution (3000x3000px)
- Each cell rendered with its zoom, pan, brightness, and saturation applied
- Thin gap between cells (2px dark line) for clean separation
- Output: PNG file, downloaded directly to the user's device
- No watermark, no branding — clean grid only

## Visual Design

### Theme: Dark Minimal
- Background: near-black (#0a0a0a or similar)
- UI elements: subtle grays, low contrast against background
- Accent: single subtle accent color for interactive elements
- Typography: clean sans-serif (system font stack or Inter)
- The artwork is always the visual focus — UI recedes

### Grid Appearance
- Square aspect ratio for the overall grid
- Minimal gap between cells (2px)
- Cells have no borders or rounded corners — clean edge-to-edge images
- Selected cell has a subtle highlight (thin accent border or slight glow)

### Animations
- Smooth transitions when images are added
- Drag-and-drop: lifted cell with shadow, smooth swap animation
- Sliders respond immediately with no lag
- Editor view transition from upload view is polished

## Responsive Design

### Mobile (< 768px)
- Grid fills viewport width with appropriate padding
- Tap cell to select → controls appear below the grid or in a bottom sheet
- Pinch-to-zoom and drag-to-pan via touch gestures
- Long-press to initiate drag-reorder
- Download button always accessible (sticky bottom bar)
- Controls are touch-friendly (minimum 44px tap targets)

### Desktop (>= 768px)
- Grid centered with max width, generous whitespace
- Hover states on cells
- Mouse wheel to zoom, click-drag to pan
- Click-drag between cells to reorder
- Controls appear as a popover or side panel on cell selection
- Keyboard shortcuts (optional): arrow keys to navigate cells, +/- to zoom

## Technical Details

### Image Processing
- All processing uses the Canvas API
- Uploaded images are read as object URLs for display
- For color analysis: image drawn to 50x50 canvas, all pixels sampled
- Dominant color extracted via HSL frequency binning
- Average luminance computed from pixel data

### Performance
- Images resized on upload if larger than 4000px on any side
- Canvas operations run on main thread (Web Workers if needed for large images)
- CSS filters used for real-time brightness/saturation preview
- Canvas filters applied only during export

### State Model
```typescript
interface GridImage {
  id: string
  file: File
  url: string          // object URL
  position: number     // 0-8, center is 4
  zoom: number         // 1.0 = fit, > 1.0 = zoomed in
  panX: number         // -1 to 1, normalized
  panY: number         // -1 to 1, normalized
  brightness: number   // 0.5 to 1.5, default 1.0
  saturation: number   // 0 to 2.0, default 1.0
  dominantColor: { h: number; s: number; l: number }
  avgLuminance: number
}
```

### Browser Support
- Modern browsers: Chrome, Firefox, Safari, Edge (latest 2 versions)
- Mobile: iOS Safari, Chrome for Android
- No IE support

## Out of Scope
- User accounts / login
- Server-side processing
- Image storage / persistence between sessions
- Social sharing integrations
- Multiple grid layouts (always 3x3)
- Video support
- Undo/redo history

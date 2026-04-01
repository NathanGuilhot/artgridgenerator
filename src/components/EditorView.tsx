import { useCallback, useEffect, useRef, useState } from "react"
import { GridEditor } from "./GridEditor"
import { AdjusterPopover } from "./AdjusterPopover"
import { AdjusterBottomSheet } from "./AdjusterBottomSheet"
import { Portal } from "./Portal"
import { useExport } from "../hooks/useExport"
import type { ExportState } from "../hooks/useExport"
import type { GridImage, GridSlot } from "../types"

interface EditorViewProps {
  images: GridSlot[]
  selectedCell: number | null
  onSelectCell: (position: number | null) => void
  onUpdateImage: (position: number, updates: Partial<GridImage>) => void
  onSwapImages: (from: number, to: number) => void
  onResort: () => void
  onReplaceImage: (position: number, file: File) => void
}

function getIsMobile() {
  return typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(getIsMobile)

  useEffect(() => {
    const mql = window.matchMedia("(max-width: 767px)")
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mql.addEventListener("change", handler)
    return () => mql.removeEventListener("change", handler)
  }, [])

  return isMobile
}

function ResortIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  )
}

function DownloadButtonContent({ exportState }: { exportState: ExportState }) {
  if (exportState.isExporting) {
    return (
      <>
        <svg
          className="animate-spin"
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
        {exportState.progress}%
      </>
    )
  }

  return (
    <>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" x2="12" y1="15" y2="3" />
      </svg>
      Download
    </>
  )
}

export function EditorView({
  images,
  selectedCell,
  onSelectCell,
  onUpdateImage,
  onSwapImages,
  onResort,
  onReplaceImage,
}: EditorViewProps) {
  const isMobile = useIsMobile()
  const gridContainerRef = useRef<HTMLDivElement>(null)
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null)
  const { exportGrid, exportState } = useExport(images)

  const selectedImage =
    selectedCell !== null ? images[selectedCell] : null

  const computeAnchorRect = useCallback(() => {
    if (selectedCell === null || isMobile) return null
    const container = gridContainerRef.current
    if (!container) return null
    const cellEl = container.querySelector<HTMLDivElement>(
      `[data-cell-position="${selectedCell}"]`,
    )
    return cellEl ? cellEl.getBoundingClientRect() : null
  }, [selectedCell, isMobile])

  useEffect(() => {
    if (selectedCell === null || isMobile) {
      return
    }

    const updateRect = () => setAnchorRect(computeAnchorRect())

    updateRect()

    window.addEventListener("resize", updateRect)
    window.addEventListener("scroll", updateRect, true)
    return () => {
      setAnchorRect(null)
      window.removeEventListener("resize", updateRect)
      window.removeEventListener("scroll", updateRect, true)
    }
  }, [selectedCell, isMobile, computeAnchorRect])

  const handleClose = useCallback(() => {
    onSelectCell(null)
  }, [onSelectCell])

  const handleUpdate = useCallback(
    (updates: Partial<GridImage>) => {
      if (selectedCell !== null) {
        onUpdateImage(selectedCell, updates)
      }
    },
    [selectedCell, onUpdateImage],
  )

  const handleReplaceImage = useCallback(
    (file: File) => {
      if (selectedCell !== null) {
        onReplaceImage(selectedCell, file)
      }
    },
    [selectedCell, onReplaceImage],
  )

  return (
    <div className="w-full flex flex-col gap-4 px-3 md:px-0 pb-20 md:pb-0">
      <div
        ref={gridContainerRef}
        className="w-full max-w-[min(calc(100dvh-12rem),calc(100dvw-1.5rem))] md:max-w-[min(calc(100dvh-10rem),600px)] mx-auto"
      >
        <GridEditor
          images={images}
          selectedCell={selectedCell}
          onSelectCell={onSelectCell}
          onUpdateImage={onUpdateImage}
          onSwapImages={onSwapImages}
        />
      </div>

      <div className="hidden md:flex justify-center gap-3 animate-slide-up" style={{ animationDelay: "100ms" }}>
        <button
          type="button"
          onClick={onResort}
          className="group flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-text-secondary bg-surface hover:bg-surface-hover active:scale-[0.97] border border-border hover:border-border-hover rounded-lg transition-all duration-150 cursor-pointer"
        >
          <ResortIcon className="transition-transform duration-300 group-hover:rotate-180" />
          Re-sort
        </button>
        <button
          type="button"
          onClick={exportGrid}
          disabled={exportState.isExporting}
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-accent hover:bg-accent-hover active:scale-[0.97] rounded-lg transition-all duration-150 cursor-pointer shadow-md shadow-accent/20 hover:shadow-lg hover:shadow-accent/30 disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none disabled:active:scale-100"
        >
          <DownloadButtonContent exportState={exportState} />
        </button>
      </div>

      <Portal>
        <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden safe-bottom bg-bg/90 backdrop-blur-md border-t border-border">
          <div className="flex items-center gap-3 px-4 py-3">
            <button
              type="button"
              onClick={onResort}
              className="flex items-center justify-center gap-2 min-h-[44px] px-4 flex-1 text-sm font-medium text-text-secondary bg-surface active:bg-surface-hover border border-border rounded-lg transition-colors duration-150 cursor-pointer"
            >
              <ResortIcon />
              Re-sort
            </button>
            <button
              type="button"
              onClick={exportGrid}
              disabled={exportState.isExporting}
              className="flex items-center justify-center gap-2 min-h-[44px] px-4 flex-1 text-sm font-medium text-white bg-accent active:bg-accent-muted rounded-lg transition-colors duration-150 cursor-pointer shadow-md shadow-accent/20 disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-none"
            >
              <DownloadButtonContent exportState={exportState} />
            </button>
          </div>
        </div>
      </Portal>

      {selectedImage && !isMobile && (
        <Portal>
          <AdjusterPopover
            image={selectedImage}
            anchorRect={anchorRect}
            onUpdate={handleUpdate}
            onReplaceImage={handleReplaceImage}
            onClose={handleClose}
          />
        </Portal>
      )}

      {selectedImage && isMobile && (
        <Portal>
          <AdjusterBottomSheet
            image={selectedImage}
            onUpdate={handleUpdate}
            onReplaceImage={handleReplaceImage}
            onClose={handleClose}
          />
        </Portal>
      )}
    </div>
  )
}

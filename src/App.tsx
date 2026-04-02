import { useCallback, useEffect, useRef, useState } from "react"
import { useGridState } from "./hooks/useGridState"
import { useImageUpload } from "./hooks/useImageUpload"
import { UploadView } from "./components/UploadView"
import { EditorView } from "./components/EditorView"
import { ViewTransition } from "./components/ViewTransition"
import { ErrorToast } from "./components/ErrorToast"
import { CENTER_POSITION, GRID_SIZE } from "./types"
import type { GridSlot } from "./types"
import { autoSortImages } from "./utils/autoSort"

const TRANSITION_DELAY = 600

function getEmptyPositions(
  images: GridSlot[],
  centerFirst: boolean,
): number[] {
  const empty: number[] = []
  for (let i = 0; i < GRID_SIZE; i++) {
    if (!images[i]) empty.push(i)
  }
  if (!centerFirst) return empty
  const centerIdx = empty.indexOf(CENTER_POSITION)
  if (centerIdx > 0) {
    empty.splice(centerIdx, 1)
    empty.unshift(CENTER_POSITION)
  }
  return empty
}

function App() {
  const { state, addImage, swapImages, updateImage, setImages, setView, selectCell, reset, filledCount } = useGridState()
  const { processFiles } = useImageUpload()
  const hasSortedRef = useRef(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  useEffect(() => {
    if (
      filledCount !== GRID_SIZE ||
      state.view !== "upload" ||
      hasSortedRef.current
    ) {
      return
    }

    hasSortedRef.current = true
    const sorted = autoSortImages(state.images)
    setImages(sorted)
  }, [filledCount, setImages, state.images, state.view])

  useEffect(() => {
    if (
      !hasSortedRef.current ||
      filledCount !== GRID_SIZE ||
      state.view !== "upload"
    ) {
      return
    }

    const timer = setTimeout(() => {
      setView("editor")
    }, TRANSITION_DELAY)
    return () => clearTimeout(timer)
  }, [filledCount, setView, state.view])

  const showErrors = useCallback((uploadErrors: Array<{ reason: string }>) => {
    if (uploadErrors.length === 0) return
    const messages = uploadErrors.map((e) => e.reason)
    const unique = [...new Set(messages)]
    setToastMessage(unique.join(". "))
  }, [])

  const handleReset = useCallback(() => {
    reset()
    hasSortedRef.current = false
  }, [reset])

  const handleReplaceImage = useCallback(
    async (position: number, file: File) => {
      const { results, errors } = await processFiles([file], [position])
      showErrors(errors)
      if (results.length > 0) {
        const existing = state.images[position]
        if (existing) URL.revokeObjectURL(existing.url)
        const { position: _, ...updates } = results[0]
        void _
        updateImage(position, updates)
      }
    },
    [processFiles, state.images, updateImage, showErrors],
  )

  const handleFilesDropped = useCallback(
    async (files: File[], position: number) => {
      let positions: number[]
      const isBulkDrop = position === -1

      if (files.length === 1 && !isBulkDrop) {
        positions = [position]
      } else {
        positions = getEmptyPositions(state.images, isBulkDrop)
      }

      const { results, errors } = await processFiles(files, positions)
      showErrors(errors)
      for (const image of results) {
        addImage(image)
      }
    },
    [processFiles, addImage, state.images, showErrors],
  )

  return (
    <div className={`min-h-dvh bg-bg text-text-primary flex flex-col items-center gap-5 py-6 md:py-8 md:gap-6 ${state.view === "upload" ? "justify-center" : "justify-start md:justify-center"}`}>
      <h1 className="text-base md:text-lg font-medium text-text-secondary tracking-wide uppercase animate-slide-up">
        Art Grid Generator
      </h1>
      <ViewTransition viewKey={state.view}>
        {state.view === "upload" ? (
          <UploadView
            images={state.images}
            filledCount={filledCount}
            onFilesDropped={handleFilesDropped}
          />
        ) : (
          <EditorView
            images={state.images}
            selectedCell={state.selectedCell}
            onSelectCell={selectCell}
            onUpdateImage={updateImage}
            onSwapImages={swapImages}
            onReset={handleReset}
            onReplaceImage={handleReplaceImage}
          />
        )}
      </ViewTransition>
      {toastMessage && (
        <ErrorToast
          message={toastMessage}
          onDismiss={() => setToastMessage(null)}
        />
      )}
    </div>
  )
}

export default App

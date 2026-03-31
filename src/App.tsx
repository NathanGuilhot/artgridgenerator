import { useCallback, useEffect, useRef } from "react"
import { useGridState } from "./hooks/useGridState"
import { useImageUpload } from "./hooks/useImageUpload"
import { UploadView } from "./components/UploadView"
import { EditorView } from "./components/EditorView"
import { ViewTransition } from "./components/ViewTransition"
import { CENTER_POSITION, GRID_SIZE } from "./types"
import type { GridSlot } from "./types"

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
  const { state, addImage, setView, selectCell, filledCount } = useGridState()
  const { processFiles } = useImageUpload()
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (filledCount === GRID_SIZE && state.view === "upload") {
      transitionTimerRef.current = setTimeout(() => {
        setView("editor")
      }, TRANSITION_DELAY)
    }
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current)
        transitionTimerRef.current = null
      }
    }
  }, [filledCount, state.view, setView])

  const handleFilesDropped = useCallback(
    async (files: File[], position: number) => {
      let positions: number[]

      if (files.length === 1) {
        positions = [position]
      } else {
        const isBulkDrop = position === -1
        positions = getEmptyPositions(state.images, isBulkDrop)
      }

      const images = await processFiles(files, positions)
      for (const image of images) {
        addImage(image)
      }
    },
    [processFiles, addImage, state.images],
  )

  return (
    <div className="min-h-dvh bg-bg text-text-primary flex flex-col items-center justify-center gap-6 py-8">
      <h1 className="text-lg font-medium text-text-secondary tracking-wide uppercase">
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
          />
        )}
      </ViewTransition>
    </div>
  )
}

export default App

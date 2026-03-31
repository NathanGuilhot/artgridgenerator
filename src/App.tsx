import { useCallback } from "react"
import { useGridState } from "./hooks/useGridState"
import { UploadView } from "./components/UploadView"

function App() {
  const { state, addImage } = useGridState()

  const handleFilesDropped = useCallback(
    (files: File[], position: number) => {
      const file = files[0]
      if (!file) return

      addImage({
        id: crypto.randomUUID(),
        file,
        url: URL.createObjectURL(file),
        position,
        zoom: 1.0,
        panX: 0,
        panY: 0,
        brightness: 1.0,
        saturation: 1.0,
        dominantColor: { h: 0, s: 0, l: 0 },
        avgLuminance: 0,
      })
    },
    [addImage],
  )

  return (
    <div className="min-h-dvh bg-bg text-text-primary flex flex-col items-center justify-center gap-6 py-8">
      <h1 className="text-lg font-medium text-text-secondary tracking-wide uppercase">
        Art Grid Generator
      </h1>
      {state.view === "upload" && (
        <UploadView
          images={state.images}
          onFilesDropped={handleFilesDropped}
        />
      )}
    </div>
  )
}

export default App

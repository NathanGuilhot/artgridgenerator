import { useEffect } from "react"
import type { GridImage } from "../types"
import { ImageAdjuster } from "./ImageAdjuster"

interface AdjusterBottomSheetProps {
  image: GridImage
  onUpdate: (updates: Partial<GridImage>) => void
  onReplaceImage: (file: File) => void
  onClose: () => void
}

export function AdjusterBottomSheet({
  image,
  onUpdate,
  onReplaceImage,
  onClose,
}: AdjusterBottomSheetProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-end"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 animate-fade-in" />
      <div
        className="relative w-full bg-surface border-t border-border rounded-t-2xl animate-sheet-up safe-bottom"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1.5 rounded-full bg-border" />
        </div>
        <ImageAdjuster
          image={image}
          onUpdate={onUpdate}
          onReplaceImage={onReplaceImage}
          onClose={onClose}
        />
      </div>
    </div>
  )
}

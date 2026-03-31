import { CENTER_POSITION, GRID_SIZE } from "../types"
import type { GridSlot } from "../types"

interface EditorViewProps {
  images: GridSlot[]
}

export function EditorView({ images }: EditorViewProps) {
  const slots = Array.from({ length: GRID_SIZE }, (_, i) => i)

  return (
    <div className="w-full max-w-2xl mx-auto px-4 flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-0.5">
        {slots.map((position) => {
          const image = images[position]
          const isCenter = position === CENTER_POSITION
          return (
            <div
              key={position}
              className="aspect-square overflow-hidden relative bg-surface"
            >
              {image && (
                <img
                  src={image.url}
                  alt={isCenter ? "Your photo" : `Artwork ${position + 1}`}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

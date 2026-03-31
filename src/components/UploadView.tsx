import { useCallback } from "react"
import { DropZone } from "./DropZone"
import { CENTER_POSITION, GRID_SIZE } from "../types"
import type { GridSlot } from "../types"

interface UploadViewProps {
  images: GridSlot[]
  onFilesDropped: (files: File[], position: number) => void
}

function SlotLabel({ position }: { position: number }) {
  const isCenter = position === CENTER_POSITION

  return (
    <div className="flex flex-col items-center justify-center gap-1.5">
      {isCenter ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-accent"
        >
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-text-muted"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      )}
      <span
        className={`text-xs font-medium ${isCenter ? "text-accent" : "text-text-muted"}`}
      >
        {isCenter ? "Your Photo" : "Artwork"}
      </span>
    </div>
  )
}

function GridSlotCell({
  position,
  image,
  onFiles,
}: {
  position: number
  image: GridSlot
  onFiles: (files: File[]) => void
}) {
  const isCenter = position === CENTER_POSITION

  return (
    <DropZone
      onFiles={onFiles}
      multiple={false}
      className={`
        aspect-square rounded-sm overflow-hidden
        ${isCenter ? "ring-1 ring-accent/40 bg-accent/5" : "bg-surface"}
        hover:bg-surface-hover transition-colors duration-150
      `}
    >
      {image ? (
        <img
          src={image.url}
          alt={isCenter ? "Your photo" : `Artwork ${position + 1}`}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <SlotLabel position={position} />
        </div>
      )}
    </DropZone>
  )
}

export function UploadView({ images, onFilesDropped }: UploadViewProps) {
  const handleSlotFiles = useCallback(
    (position: number) => (files: File[]) => {
      onFilesDropped(files, position)
    },
    [onFilesDropped],
  )

  const slots = Array.from({ length: GRID_SIZE }, (_, i) => i)

  return (
    <div className="w-full max-w-lg mx-auto px-4">
      <div className="grid grid-cols-3 gap-0.5">
        {slots.map((position) => (
          <GridSlotCell
            key={position}
            position={position}
            image={images[position]}
            onFiles={handleSlotFiles(position)}
          />
        ))}
      </div>
    </div>
  )
}

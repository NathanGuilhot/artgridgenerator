import { useCallback } from "react"
import { DropZone } from "./DropZone"
import { CENTER_POSITION, GRID_SIZE } from "../types"
import type { GridSlot } from "../types"

interface UploadViewProps {
  images: GridSlot[]
  filledCount: number
  onFilesDropped: (files: File[], position: number) => void
}

function SlotLabel({ position }: { position: number }) {
  const isCenter = position === CENTER_POSITION

  return (
    <div className="flex flex-col items-center justify-center gap-1">
      {isCenter ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-accent md:w-6 md:h-6"
        >
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-text-muted md:w-6 md:h-6"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      )}
      <span
        className={`text-[10px] md:text-xs font-medium ${isCenter ? "text-accent" : "text-text-muted"}`}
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

  if (image) {
    return (
      <div
        className={`
          relative aspect-square rounded-sm overflow-hidden bg-surface
          ${isCenter ? "ring-1 ring-accent/40" : ""}
        `}
      >
        <img
          src={image.url}
          alt={isCenter ? "Your photo" : `Artwork ${position + 1}`}
          className="absolute inset-0 w-full h-full object-cover animate-[fadeScaleIn_300ms_ease-out_both]"
        />
      </div>
    )
  }

  return (
    <DropZone
      onFiles={onFiles}
      multiple={false}
      className={`
        aspect-square rounded-sm overflow-hidden
        ${isCenter ? "ring-1 ring-accent/40 bg-accent/5" : "bg-surface"}
        hover:bg-surface-hover active:bg-surface-hover transition-colors duration-150
      `}
    >
      <div className="absolute inset-0 flex items-center justify-center min-h-[44px] min-w-[44px]">
        <SlotLabel position={position} />
      </div>
    </DropZone>
  )
}

function ProgressIndicator({ filled, total }: { filled: number; total: number }) {
  if (filled === 0) return null

  const isComplete = filled === total
  const percentage = (filled / total) * 100

  return (
    <div className="flex flex-col items-center gap-2.5 w-full animate-slide-up">
      <div className="w-full h-1.5 bg-surface rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${isComplete ? "bg-success" : "bg-accent"}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="text-text-secondary text-sm">
        {isComplete ? (
          <span className="text-success font-medium">All images uploaded</span>
        ) : (
          <>
            <span className="text-text-primary font-medium">{filled}</span>
            <span className="text-text-muted"> / </span>
            <span className="text-text-primary font-medium">{total}</span>
            <span className="text-text-muted"> images uploaded</span>
          </>
        )}
      </p>
    </div>
  )
}

export function UploadView({ images, filledCount, onFilesDropped }: UploadViewProps) {
  const handleSlotFiles = useCallback(
    (position: number) => (files: File[]) => {
      onFilesDropped(files, position)
    },
    [onFilesDropped],
  )

  const handleBulkFiles = useCallback(
    (files: File[]) => {
      onFilesDropped(files, -1)
    },
    [onFilesDropped],
  )

  const slots = Array.from({ length: GRID_SIZE }, (_, i) => i)

  return (
    <div className="w-full max-w-lg mx-auto px-3 md:px-4 flex flex-col gap-4">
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
      <ProgressIndicator filled={filledCount} total={GRID_SIZE} />
      {filledCount < GRID_SIZE && (
        <DropZone onFiles={handleBulkFiles} multiple className="mt-1" />
      )}
    </div>
  )
}

import { CENTER_POSITION } from "../types"
import type { GridSlot } from "../types"

interface GridCellProps {
  position: number
  image: GridSlot
  isSelected: boolean
  onSelect: (position: number) => void
}

export function GridCell({ position, image, isSelected, onSelect }: GridCellProps) {
  const isCenter = position === CENTER_POSITION

  const imgStyle = image
    ? {
        transform: `scale(${image.zoom}) translate(${image.panX * 100}%, ${image.panY * 100}%)`,
        filter: `brightness(${image.brightness}) saturate(${image.saturation})`,
        transformOrigin: "center center" as const,
      }
    : undefined

  return (
    <div
      className={`
        relative aspect-square overflow-hidden cursor-pointer
        bg-surface transition-shadow duration-150
        ${isSelected ? "ring-2 ring-accent ring-inset" : ""}
      `}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(position)
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onSelect(position)
        }
      }}
      aria-label={isCenter ? "Center photo" : `Artwork cell ${position + 1}`}
      aria-pressed={isSelected}
    >
      {image ? (
        <img
          src={image.url}
          alt={isCenter ? "Your photo" : `Artwork ${position + 1}`}
          className="absolute inset-0 w-full h-full object-cover will-change-transform"
          style={imgStyle}
          draggable={false}
        />
      ) : (
        <div className="absolute inset-0 bg-surface" />
      )}
    </div>
  )
}

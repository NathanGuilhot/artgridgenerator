import { useCallback, useRef } from "react"
import { CENTER_POSITION } from "../types"
import type { GridImage, GridSlot } from "../types"
import { useZoomPan } from "../hooks/useZoomPan"

interface GridCellProps {
  position: number
  image: GridSlot
  isSelected: boolean
  onSelect: (position: number) => void
  onUpdateImage: (position: number, updates: Partial<GridImage>) => void
}

export function GridCell({
  position,
  image,
  isSelected,
  onSelect,
  onUpdateImage,
}: GridCellProps) {
  const isCenter = position === CENTER_POSITION
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null)

  const handleZoomPanChange = useCallback(
    (updates: Partial<{ zoom: number; panX: number; panY: number }>) => {
      onUpdateImage(position, updates)
    },
    [position, onUpdateImage],
  )

  const { elementRef } = useZoomPan({
    zoom: image?.zoom ?? 1,
    panX: image?.panX ?? 0,
    panY: image?.panY ?? 0,
    onChange: handleZoomPanChange,
    enabled: !!image,
  })

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY }
  }, [])

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      if (pointerDownPos.current) {
        const dx = Math.abs(e.clientX - pointerDownPos.current.x)
        const dy = Math.abs(e.clientY - pointerDownPos.current.y)
        if (dx > 4 || dy > 4) return
      }
      onSelect(position)
    },
    [onSelect, position],
  )

  const imgStyle = image
    ? {
        transform: `scale(${image.zoom}) translate(${image.panX * 100}%, ${image.panY * 100}%)`,
        filter: `brightness(${image.brightness}) saturate(${image.saturation})`,
        transformOrigin: "center center" as const,
        transition: "transform 0.08s ease-out",
      }
    : undefined

  return (
    <div
      ref={elementRef}
      className={`
        relative aspect-square overflow-hidden cursor-pointer
        bg-surface select-none
        ${isSelected ? "ring-2 ring-accent ring-inset" : ""}
      `}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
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
      style={{ touchAction: "none" }}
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

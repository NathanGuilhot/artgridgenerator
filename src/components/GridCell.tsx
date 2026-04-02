import { useCallback, useRef, useState } from "react"
import { CENTER_POSITION } from "../types"
import type { GridSlot } from "../types"
import { clampPan, clampZoom, getCoverDimensions } from "../utils/imageTransform"

const loadedImageIds = new Set<string>()

interface GridCellProps {
  position: number
  image: GridSlot
  isSelected: boolean
  isDragSource: boolean
  isDropTarget: boolean
  isDragActive: boolean
  isSwapHidden?: boolean
  dragOffset?: { x: number; y: number }
  onSelect: (position: number) => void
  onDragPointerDown: (position: number, e: React.PointerEvent) => void
  onDragPointerMove: (e: React.PointerEvent) => void
  onDragPointerUp: () => void
  onDragPointerCancel: () => void
}

export function GridCell({
  position,
  image,
  isSelected,
  isDragSource,
  isDropTarget,
  isDragActive,
  isSwapHidden = false,
  dragOffset,
  onSelect,
  onDragPointerDown,
  onDragPointerMove,
  onDragPointerUp,
  onDragPointerCancel,
}: GridCellProps) {
  const isCenter = position === CENTER_POSITION
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [, setLoadVersion] = useState(0)

  const normalizedZoom = image ? clampZoom(image.zoom) : 1
  const normalizedPanX = image
    ? clampPan(image.panX, image.width, image.height, normalizedZoom, "x")
    : 0
  const normalizedPanY = image
    ? clampPan(image.panY, image.width, image.height, normalizedZoom, "y")
    : 0

  const coverDimensions = image
    ? getCoverDimensions(image.width, image.height)
    : null
  const isLoaded = !image || loadedImageIds.has(image.id)

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      pointerDownPos.current = { x: e.clientX, y: e.clientY }
      if (image) {
        onDragPointerDown(position, e)
      }
    },
    [image, position, onDragPointerDown],
  )

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      if (isDragSource || isDragActive) return
      if (pointerDownPos.current) {
        const dx = Math.abs(e.clientX - pointerDownPos.current.x)
        const dy = Math.abs(e.clientY - pointerDownPos.current.y)
        if (dx > 4 || dy > 4) return
      }
      onSelect(position)
    },
    [onSelect, position, isDragSource, isDragActive],
  )

  const imgStyle = image
    ? {
        width: `${coverDimensions!.width * normalizedZoom * 100}%`,
        height: `${coverDimensions!.height * normalizedZoom * 100}%`,
        left: `calc(50% + ${normalizedPanX * normalizedZoom * 100}%)`,
        top: `calc(50% + ${normalizedPanY * normalizedZoom * 100}%)`,
        transform: "translate(-50%, -50%)",
        filter: `brightness(${image.brightness}) saturate(${image.saturation})`,
        transition: isSwapHidden
          ? "none"
          : "width 0.08s ease-out, height 0.08s ease-out, left 0.08s ease-out, top 0.08s ease-out, filter 0.15s ease",
        opacity: isLoaded ? 1 : 0,
      }
    : undefined

  let cellStyle: React.CSSProperties
  if (isDragSource && dragOffset) {
    cellStyle = {
      transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) scale(1.06)`,
      zIndex: 50,
      boxShadow: "0 20px 56px rgba(0,0,0,0.6), 0 4px 16px rgba(0,0,0,0.4)",
      transition: "box-shadow 0.2s ease, transform 0s",
    }
  } else if (isSwapHidden) {
    cellStyle = {
      transition: "none",
    }
  } else {
    cellStyle = {
      transition: "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease",
    }
  }

  const showHoverOverlay = isHovered && !isDragActive && !isSelected && !!image

  return (
    <div
      data-cell-position={position}
      className={`
        relative aspect-square overflow-hidden cursor-pointer
        bg-surface select-none
        ${isSelected && !isDragSource ? "ring-2 ring-accent ring-inset" : ""}
        ${isDropTarget ? "ring-2 ring-accent-hover ring-inset scale-[1.02]" : ""}
        ${isSwapHidden ? "opacity-0" : ""}
        ${isDragActive && !isDragSource && !isDropTarget && !isSwapHidden ? "opacity-50" : ""}
      `}
      onPointerDown={handlePointerDown}
      onPointerMove={onDragPointerMove}
      onPointerUp={onDragPointerUp}
      onPointerCancel={onDragPointerCancel}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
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
      style={cellStyle}
    >
      {image ? (
        <>
          <img
            src={image.url}
            alt={isCenter ? "Your photo" : `Artwork ${position + 1}`}
            className="absolute will-change-[width,height,left,top] transition-opacity duration-300 pointer-events-none select-none max-w-none"
            style={imgStyle}
            draggable={false}
            onLoad={() => {
              if (!loadedImageIds.has(image.id)) {
                loadedImageIds.add(image.id)
                setLoadVersion((version) => version + 1)
              }
            }}
          />
          {showHoverOverlay && (
            <div className="absolute inset-0 bg-white/5 pointer-events-none transition-opacity duration-150" />
          )}
        </>
      ) : (
        <div className="absolute inset-0 bg-surface" />
      )}
    </div>
  )
}

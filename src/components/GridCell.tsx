import { useCallback, useRef, useState } from "react"
import { CENTER_POSITION } from "../types"
import type { GridImage, GridSlot } from "../types"
import { useZoomPan } from "../hooks/useZoomPan"

interface GridCellProps {
  position: number
  image: GridSlot
  isSelected: boolean
  isDragSource: boolean
  isDropTarget: boolean
  isDragActive: boolean
  dragOffset?: { x: number; y: number }
  onSelect: (position: number) => void
  onUpdateImage: (position: number, updates: Partial<GridImage>) => void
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
  dragOffset,
  onSelect,
  onUpdateImage,
  onDragPointerDown,
  onDragPointerMove,
  onDragPointerUp,
  onDragPointerCancel,
}: GridCellProps) {
  const isCenter = position === CENTER_POSITION
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const prevUrlRef = useRef(image?.url)

  if (image?.url !== prevUrlRef.current) {
    prevUrlRef.current = image?.url
    if (image) {
      setIsLoaded(false)
    }
  }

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
    enabled: !!image && !isDragActive,
  })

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
        transform: `scale(${image.zoom}) translate(${image.panX * 100}%, ${image.panY * 100}%)`,
        filter: `brightness(${image.brightness}) saturate(${image.saturation})`,
        transformOrigin: "center center" as const,
        transition: "transform 0.08s ease-out, filter 0.15s ease",
        opacity: isLoaded ? 1 : 0,
      }
    : undefined

  const cellStyle: React.CSSProperties = isDragSource && dragOffset
    ? {
        transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) scale(1.06)`,
        zIndex: 50,
        boxShadow: "0 20px 56px rgba(0,0,0,0.6), 0 4px 16px rgba(0,0,0,0.4)",
        transition: "box-shadow 0.2s ease, transform 0s",
      }
    : {
        transition: "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease, opacity 0.2s ease",
      }

  const showHoverOverlay = isHovered && !isDragActive && !isSelected && !!image

  return (
    <div
      ref={elementRef}
      data-cell-position={position}
      className={`
        relative aspect-square overflow-hidden cursor-pointer
        bg-surface select-none
        ${isSelected && !isDragSource ? "ring-2 ring-accent ring-inset" : ""}
        ${isDropTarget ? "ring-2 ring-accent-hover ring-inset scale-[1.02]" : ""}
        ${isDragActive && !isDragSource && !isDropTarget ? "opacity-50" : ""}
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
      style={{ touchAction: "none", ...cellStyle }}
    >
      {image ? (
        <>
          <img
            src={image.url}
            alt={isCenter ? "Your photo" : `Artwork ${position + 1}`}
            className="absolute inset-0 w-full h-full object-cover will-change-transform transition-opacity duration-300"
            style={imgStyle}
            draggable={false}
            onLoad={() => setIsLoaded(true)}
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

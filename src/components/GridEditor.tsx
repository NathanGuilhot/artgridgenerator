import { useCallback, useRef } from "react"
import { GridCell } from "./GridCell"
import { GRID_SIZE, CELL_GAP } from "../types"
import type { GridSlot } from "../types"
import { useDragReorder } from "../hooks/useDragReorder"
import { Portal } from "./Portal"
import { clampPan, clampZoom, getCoverDimensions } from "../utils/imageTransform"

interface GridEditorProps {
  images: GridSlot[]
  selectedCell: number | null
  onSelectCell: (position: number | null) => void
  onSwapImages: (from: number, to: number) => void
}

const slots = Array.from({ length: GRID_SIZE }, (_, i) => i)

export function GridEditor({
  images,
  selectedCell,
  onSelectCell,
  onSwapImages,
}: GridEditorProps) {
  const backgroundRef = useRef<HTMLDivElement>(null)

  const {
    dragState,
    containerRef,
    handleCellPointerDown,
    handleCellPointerMove,
    handleCellPointerUp,
    handleCellPointerCancel,
  } = useDragReorder({
    onSwap: onSwapImages,
    images,
    enabled: true,
  })

  const handleBackgroundClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === backgroundRef.current) {
        onSelectCell(null)
      }
    },
    [onSelectCell],
  )

  const swapAnimation = dragState.swapAnimation
  const fromImage = swapAnimation?.fromImage ?? null
  const toImage = swapAnimation?.toImage ?? null

  return (
    <>
      <div
        ref={backgroundRef}
        className="w-full aspect-square"
        onClick={handleBackgroundClick}
      >
        <div
          ref={containerRef}
          className="grid grid-cols-3 w-full h-full bg-bg relative shadow-xl shadow-black/30 md:shadow-2xl md:shadow-black/40"
          style={{ gap: `${CELL_GAP}px` }}
        >
          {slots.map((position) => (
            <GridCell
              key={position}
              position={position}
              image={images[position]}
              isSelected={selectedCell === position}
              isDragSource={dragState.dragIndex === position && dragState.isDragging}
              isDropTarget={dragState.dropTarget === position}
              isDragActive={dragState.isDragging}
              isSwapHidden={
                swapAnimation !== null &&
                (swapAnimation.from === position || swapAnimation.to === position)
              }
              dragOffset={
                dragState.dragIndex === position
                  ? dragState.dragOffset
                  : undefined
              }
              onSelect={onSelectCell}
              onDragPointerDown={handleCellPointerDown}
              onDragPointerMove={handleCellPointerMove}
              onDragPointerUp={handleCellPointerUp}
              onDragPointerCancel={handleCellPointerCancel}
            />
          ))}
        </div>
      </div>

      {swapAnimation && fromImage && toImage && (
        <Portal>
          <>
            <AnimatedSwapImage
              image={fromImage}
              rect={swapAnimation.fromRect}
              destination={swapAnimation.toRect}
              phase={swapAnimation.phase}
            />
            <AnimatedSwapImage
              image={toImage}
              rect={swapAnimation.toRect}
              destination={swapAnimation.fromRect}
              phase={swapAnimation.phase}
            />
          </>
        </Portal>
      )}
    </>
  )
}

interface AnimatedSwapImageProps {
  image: NonNullable<GridSlot>
  rect: {
    left: number
    top: number
    width: number
    height: number
  }
  destination: {
    left: number
    top: number
    width: number
    height: number
  }
  phase: "prepare" | "animate"
}

function AnimatedSwapImage({
  image,
  rect,
  destination,
  phase,
}: AnimatedSwapImageProps) {
  const normalizedZoom = clampZoom(image.zoom)
  const normalizedPanX = clampPan(
    image.panX,
    image.width,
    image.height,
    normalizedZoom,
    "x",
  )
  const normalizedPanY = clampPan(
    image.panY,
    image.width,
    image.height,
    normalizedZoom,
    "y",
  )
  const coverDimensions = getCoverDimensions(image.width, image.height)
  const translateX = destination.left - rect.left
  const translateY = destination.top - rect.top

  return (
    <div
      className="fixed overflow-hidden pointer-events-none z-[70] shadow-[0_20px_56px_rgba(0,0,0,0.6),0_4px_16px_rgba(0,0,0,0.4)]"
      style={{
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        transform:
          phase === "prepare"
            ? "translate(0px, 0px)"
            : `translate(${translateX}px, ${translateY}px)`,
        transition:
          phase === "prepare"
            ? "none"
            : "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      <img
        src={image.url}
        alt=""
        draggable={false}
        className="absolute pointer-events-none select-none max-w-none"
        style={{
          width: `${coverDimensions.width * normalizedZoom * 100}%`,
          height: `${coverDimensions.height * normalizedZoom * 100}%`,
          left: `calc(50% + ${normalizedPanX * normalizedZoom * 100}%)`,
          top: `calc(50% + ${normalizedPanY * normalizedZoom * 100}%)`,
          transform: "translate(-50%, -50%)",
          filter: `brightness(${image.brightness}) saturate(${image.saturation})`,
        }}
      />
    </div>
  )
}

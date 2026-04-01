import { useCallback, useRef } from "react"
import { GridCell } from "./GridCell"
import { GRID_SIZE, CELL_GAP } from "../types"
import type { GridImage, GridSlot } from "../types"
import { useDragReorder } from "../hooks/useDragReorder"

interface GridEditorProps {
  images: GridSlot[]
  selectedCell: number | null
  onSelectCell: (position: number | null) => void
  onUpdateImage: (position: number, updates: Partial<GridImage>) => void
  onSwapImages: (from: number, to: number) => void
}

const slots = Array.from({ length: GRID_SIZE }, (_, i) => i)

export function GridEditor({
  images,
  selectedCell,
  onSelectCell,
  onUpdateImage,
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

  return (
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
            dragOffset={
              dragState.dragIndex === position
                ? dragState.dragOffset
                : undefined
            }
            onSelect={onSelectCell}
            onUpdateImage={onUpdateImage}
            onDragPointerDown={handleCellPointerDown}
            onDragPointerMove={handleCellPointerMove}
            onDragPointerUp={handleCellPointerUp}
            onDragPointerCancel={handleCellPointerCancel}
          />
        ))}
      </div>
    </div>
  )
}

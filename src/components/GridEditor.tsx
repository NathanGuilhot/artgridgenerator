import { useCallback, useRef } from "react"
import { GridCell } from "./GridCell"
import { GRID_SIZE, CELL_GAP } from "../types"
import type { GridSlot } from "../types"

interface GridEditorProps {
  images: GridSlot[]
  selectedCell: number | null
  onSelectCell: (position: number | null) => void
}

const slots = Array.from({ length: GRID_SIZE }, (_, i) => i)

export function GridEditor({ images, selectedCell, onSelectCell }: GridEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  const handleSelect = useCallback(
    (position: number) => {
      onSelectCell(position)
    },
    [onSelectCell],
  )

  const handleBackgroundClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === containerRef.current) {
        onSelectCell(null)
      }
    },
    [onSelectCell],
  )

  return (
    <div
      ref={containerRef}
      className="w-full aspect-square"
      onClick={handleBackgroundClick}
    >
      <div
        className="grid grid-cols-3 w-full h-full bg-bg"
        style={{ gap: `${CELL_GAP}px` }}
      >
        {slots.map((position) => (
          <GridCell
            key={position}
            position={position}
            image={images[position]}
            isSelected={selectedCell === position}
            onSelect={handleSelect}
          />
        ))}
      </div>
    </div>
  )
}

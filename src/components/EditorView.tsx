import { GridEditor } from "./GridEditor"
import type { GridSlot } from "../types"

interface EditorViewProps {
  images: GridSlot[]
  selectedCell: number | null
  onSelectCell: (position: number | null) => void
}

export function EditorView({ images, selectedCell, onSelectCell }: EditorViewProps) {
  return (
    <div className="w-full flex flex-col gap-4 px-4 md:px-0">
      <div className="w-full max-w-[min(calc(100dvh-10rem),calc(100dvw-2rem))] md:max-w-[min(calc(100dvh-10rem),600px)] mx-auto">
        <GridEditor
          images={images}
          selectedCell={selectedCell}
          onSelectCell={onSelectCell}
        />
      </div>
    </div>
  )
}

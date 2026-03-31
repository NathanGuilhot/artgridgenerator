import { GridEditor } from "./GridEditor"
import type { GridImage, GridSlot } from "../types"

interface EditorViewProps {
  images: GridSlot[]
  selectedCell: number | null
  onSelectCell: (position: number | null) => void
  onUpdateImage: (position: number, updates: Partial<GridImage>) => void
  onResort: () => void
}

export function EditorView({
  images,
  selectedCell,
  onSelectCell,
  onUpdateImage,
  onResort,
}: EditorViewProps) {
  return (
    <div className="w-full flex flex-col gap-4 px-4 md:px-0">
      <div className="w-full max-w-[min(calc(100dvh-10rem),calc(100dvw-2rem))] md:max-w-[min(calc(100dvh-10rem),600px)] mx-auto">
        <GridEditor
          images={images}
          selectedCell={selectedCell}
          onSelectCell={onSelectCell}
          onUpdateImage={onUpdateImage}
        />
      </div>
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onResort}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-text-secondary bg-surface hover:bg-surface-hover border border-border rounded-lg transition-colors duration-150 cursor-pointer"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
            <path d="M3 21v-5h5" />
          </svg>
          Re-sort
        </button>
      </div>
    </div>
  )
}

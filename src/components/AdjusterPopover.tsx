import { useEffect, useRef, useState, useCallback } from "react"
import type { GridImage } from "../types"
import { ImageAdjuster } from "./ImageAdjuster"

interface AdjusterPopoverProps {
  image: GridImage
  anchorRect: DOMRect | null
  onUpdate: (updates: Partial<GridImage>) => void
  onReplaceImage: (file: File) => void
  onClose: () => void
}

export function AdjusterPopover({
  image,
  anchorRect,
  onUpdate,
  onReplaceImage,
  onClose,
}: AdjusterPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  })

  const computePosition = useCallback(() => {
    if (!anchorRect || !popoverRef.current) return

    const popoverRect = popoverRef.current.getBoundingClientRect()
    const padding = 12
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight

    let top = anchorRect.top + anchorRect.height / 2 - popoverRect.height / 2
    let left = anchorRect.right + padding

    if (left + popoverRect.width > viewportWidth - padding) {
      left = anchorRect.left - popoverRect.width - padding
    }

    if (left < padding) {
      left = anchorRect.left + anchorRect.width / 2 - popoverRect.width / 2
      top = anchorRect.bottom + padding

      if (top + popoverRect.height > viewportHeight - padding) {
        top = anchorRect.top - popoverRect.height - padding
      }
    }

    top = Math.max(padding, Math.min(top, viewportHeight - popoverRect.height - padding))
    left = Math.max(padding, Math.min(left, viewportWidth - popoverRect.width - padding))

    setPosition({ top, left })
  }, [anchorRect])

  useEffect(() => {
    computePosition()
  }, [computePosition])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        const target = e.target as HTMLElement
        if (target.closest("[data-cell-position]")) return
        onClose()
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [onClose])

  if (!anchorRect) return null

  return (
    <div
      ref={popoverRef}
      className="fixed z-50 w-60 bg-surface border border-border rounded-xl shadow-2xl shadow-black/50 animate-popover-in"
      style={{ top: position.top, left: position.left }}
    >
      <ImageAdjuster
        image={image}
        onUpdate={onUpdate}
        onReplaceImage={onReplaceImage}
        onClose={onClose}
      />
    </div>
  )
}

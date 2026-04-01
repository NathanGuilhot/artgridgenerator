import { useCallback, useRef, useState, useEffect } from "react"

const LONG_PRESS_DURATION = 400
const DRAG_THRESHOLD = 6
const SWAP_ANIMATION_DURATION = 200

export interface DragState {
  isDragging: boolean
  dragIndex: number | null
  dropTarget: number | null
  dragOffset: { x: number; y: number }
}

const IDLE_STATE: DragState = {
  isDragging: false,
  dragIndex: null,
  dropTarget: null,
  dragOffset: { x: 0, y: 0 },
}

interface UseDragReorderOptions {
  onSwap: (from: number, to: number) => void
  enabled?: boolean
}

export function useDragReorder({ onSwap, enabled = true }: UseDragReorderOptions) {
  const [dragState, setDragState] = useState<DragState>(IDLE_STATE)
  const cellRectsRef = useRef<Map<number, DOMRect>>(new Map())
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pointerStartRef = useRef<{ x: number; y: number; position: number; pointerId: number } | null>(null)
  const dragOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)
  const dragActiveRef = useRef(false)
  const swapAnimatingRef = useRef(false)
  const docListenersRef = useRef<{
    move: (e: PointerEvent) => void
    up: () => void
    cancel: () => void
  } | null>(null)

  const clearLongPress = useCallback(() => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
  }, [])

  const refreshRects = useCallback(() => {
    const container = containerRef.current
    if (!container) return
    const cells = container.querySelectorAll<HTMLDivElement>("[data-cell-position]")
    cells.forEach((cell) => {
      const pos = parseInt(cell.dataset.cellPosition!, 10)
      cellRectsRef.current.set(pos, cell.getBoundingClientRect())
    })
  }, [])

  const getDropTarget = useCallback((clientX: number, clientY: number, dragIndex: number): number | null => {
    for (const [position, rect] of cellRectsRef.current.entries()) {
      if (position === dragIndex) continue
      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        return position
      }
    }
    return null
  }, [])

  const removeDocumentListeners = useCallback(() => {
    if (docListenersRef.current) {
      document.removeEventListener("pointermove", docListenersRef.current.move)
      document.removeEventListener("pointerup", docListenersRef.current.up)
      document.removeEventListener("pointercancel", docListenersRef.current.cancel)
      docListenersRef.current = null
    }
  }, [])

  const pendingSwapRef = useRef<{ from: number; to: number } | null>(null)

  const finishDrag = useCallback(() => {
    clearLongPress()
    removeDocumentListeners()
    const wasActive = dragActiveRef.current
    dragActiveRef.current = false
    pointerStartRef.current = null

    if (!wasActive) {
      setDragState(IDLE_STATE)
      return
    }

    setDragState((prev) => {
      if (prev.dragIndex !== null && prev.dropTarget !== null) {
        pendingSwapRef.current = { from: prev.dragIndex, to: prev.dropTarget }
        return { ...prev, isDragging: false }
      }
      return IDLE_STATE
    })
  }, [clearLongPress, removeDocumentListeners])

  const startDrag = useCallback((position: number, clientX: number, clientY: number) => {
    refreshRects()
    dragActiveRef.current = true
    dragOriginRef.current = { x: clientX, y: clientY }
    setDragState({
      isDragging: true,
      dragIndex: position,
      dropTarget: null,
      dragOffset: { x: 0, y: 0 },
    })

    const onMove = (e: PointerEvent) => {
      if (!dragActiveRef.current) return
      const start = pointerStartRef.current
      if (!start) return
      const offsetX = e.clientX - dragOriginRef.current.x
      const offsetY = e.clientY - dragOriginRef.current.y
      const dropTarget = getDropTarget(e.clientX, e.clientY, start.position)
      setDragState((prev) => ({
        ...prev,
        dragOffset: { x: offsetX, y: offsetY },
        dropTarget,
      }))
    }

    const onUp = () => {
      finishDrag()
    }

    const onCancel = () => {
      removeDocumentListeners()
      clearLongPress()
      dragActiveRef.current = false
      pointerStartRef.current = null
      setDragState(IDLE_STATE)
    }

    docListenersRef.current = { move: onMove, up: onUp, cancel: onCancel }
    document.addEventListener("pointermove", onMove)
    document.addEventListener("pointerup", onUp)
    document.addEventListener("pointercancel", onCancel)
  }, [refreshRects, getDropTarget, finishDrag, removeDocumentListeners, clearLongPress])

  const handleCellPointerDown = useCallback(
    (position: number, e: React.PointerEvent) => {
      if (!enabled || swapAnimatingRef.current) return

      pointerStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        position,
        pointerId: e.pointerId,
      }

      if (e.pointerType === "touch") {
        longPressTimerRef.current = setTimeout(() => {
          if (pointerStartRef.current && pointerStartRef.current.position === position) {
            startDrag(position, pointerStartRef.current.x, pointerStartRef.current.y)
          }
        }, LONG_PRESS_DURATION)
      }
    },
    [enabled, startDrag],
  )

  const handleCellPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!enabled || swapAnimatingRef.current) return
      const start = pointerStartRef.current
      if (!start) return

      // Document-level listener handles movement once drag is active
      if (dragActiveRef.current) return

      if (e.pointerType === "touch") {
        // Cancel long press if finger moved too much before drag started
        const dx = Math.abs(e.clientX - start.x)
        const dy = Math.abs(e.clientY - start.y)
        if (dx > DRAG_THRESHOLD || dy > DRAG_THRESHOLD) {
          clearLongPress()
          pointerStartRef.current = null
        }
        return
      }

      // Mouse/pen: start drag after threshold
      const dx = Math.abs(e.clientX - start.x)
      const dy = Math.abs(e.clientY - start.y)
      if (dx > DRAG_THRESHOLD || dy > DRAG_THRESHOLD) {
        startDrag(start.position, start.x, start.y)
      }
    },
    [enabled, startDrag, clearLongPress],
  )

  useEffect(() => {
    if (!dragState.isDragging && pendingSwapRef.current) {
      const { from, to } = pendingSwapRef.current
      pendingSwapRef.current = null
      swapAnimatingRef.current = true
      const timer = setTimeout(() => {
        onSwap(from, to)
        swapAnimatingRef.current = false
        setDragState(IDLE_STATE)
      }, SWAP_ANIMATION_DURATION)
      return () => clearTimeout(timer)
    }
  }, [dragState.isDragging, onSwap])

  const handleCellPointerUp = useCallback(() => {
    // If drag is active, the document-level listener handles it
    if (dragActiveRef.current) return
    clearLongPress()
    pointerStartRef.current = null
  }, [clearLongPress])

  const handleCellPointerCancel = useCallback(() => {
    if (dragActiveRef.current) {
      removeDocumentListeners()
    }
    clearLongPress()
    dragActiveRef.current = false
    pointerStartRef.current = null
    setDragState(IDLE_STATE)
  }, [clearLongPress, removeDocumentListeners])

  useEffect(() => {
    return () => {
      clearLongPress()
      removeDocumentListeners()
    }
  }, [clearLongPress, removeDocumentListeners])

  return {
    dragState,
    containerRef,
    handleCellPointerDown,
    handleCellPointerMove,
    handleCellPointerUp,
    handleCellPointerCancel,
  }
}

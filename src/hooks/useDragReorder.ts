import { useCallback, useRef, useState, useEffect } from "react"
import type { GridSlot } from "../types"

const LONG_PRESS_DURATION = 400
const DRAG_THRESHOLD = 6
const SWAP_ANIMATION_DURATION = 250

interface CellRect {
  left: number
  top: number
  width: number
  height: number
}

export interface DragState {
  isDragging: boolean
  dragIndex: number | null
  dropTarget: number | null
  dragOffset: { x: number; y: number }
  swapAnimation: {
    id: number
    from: number
    to: number
    fromImage: GridSlot
    toImage: GridSlot
    fromRect: CellRect
    toRect: CellRect
    phase: "prepare" | "animate"
  } | null
}

const IDLE_STATE: DragState = {
  isDragging: false,
  dragIndex: null,
  dropTarget: null,
  dragOffset: { x: 0, y: 0 },
  swapAnimation: null,
}

interface UseDragReorderOptions {
  onSwap: (from: number, to: number) => void
  images: GridSlot[]
  enabled?: boolean
}

export function useDragReorder({
  onSwap,
  images,
  enabled = true,
}: UseDragReorderOptions) {
  const [dragState, setDragState] = useState<DragState>(IDLE_STATE)
  const dragStateRef = useRef(IDLE_STATE)
  const cellRectsRef = useRef<Map<number, DOMRect>>(new Map())
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pointerStartRef = useRef<{ x: number; y: number; position: number; pointerId: number } | null>(null)
  const dragOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)
  const dragActiveRef = useRef(false)
  const swapAnimatingRef = useRef(false)
  const swapAnimationIdRef = useRef(0)
  const animationFrame1Ref = useRef<number | null>(null)
  const animationFrame2Ref = useRef<number | null>(null)
  const swapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const docListenersRef = useRef<{
    move: (e: PointerEvent) => void
    up: () => void
    cancel: () => void
  } | null>(null)

  const updateDragState = useCallback(
    (nextState: DragState | ((prev: DragState) => DragState)) => {
      setDragState((prev) => {
        const next =
          typeof nextState === "function"
            ? nextState(prev)
            : nextState
        dragStateRef.current = next
        return next
      })
    },
    [],
  )

  const clearLongPress = useCallback(() => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
  }, [])

  const clearSwapAnimation = useCallback(() => {
    if (animationFrame1Ref.current !== null) {
      cancelAnimationFrame(animationFrame1Ref.current)
      animationFrame1Ref.current = null
    }
    if (animationFrame2Ref.current !== null) {
      cancelAnimationFrame(animationFrame2Ref.current)
      animationFrame2Ref.current = null
    }
    if (swapTimerRef.current) {
      clearTimeout(swapTimerRef.current)
      swapTimerRef.current = null
    }
    swapAnimatingRef.current = false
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

  const finishDrag = useCallback(() => {
    clearLongPress()
    removeDocumentListeners()
    const wasActive = dragActiveRef.current
    dragActiveRef.current = false
    pointerStartRef.current = null

    if (!wasActive) {
      updateDragState(IDLE_STATE)
      return
    }

    const { dragIndex, dropTarget } = dragStateRef.current
    if (dragIndex === null || dropTarget === null) {
      updateDragState(IDLE_STATE)
      return
    }

    const fromImage = images[dragIndex]
    const toImage = images[dropTarget]
    const fromRect = cellRectsRef.current.get(dragIndex)
    const toRect = cellRectsRef.current.get(dropTarget)

    if (!fromRect || !toRect) {
      onSwap(dragIndex, dropTarget)
      updateDragState(IDLE_STATE)
      return
    }

    clearSwapAnimation()
    const animationId = swapAnimationIdRef.current + 1
    swapAnimationIdRef.current = animationId
    swapAnimatingRef.current = true

    updateDragState({
      isDragging: false,
      dragIndex: null,
      dropTarget: null,
      dragOffset: { x: 0, y: 0 },
      swapAnimation: {
        id: animationId,
        from: dragIndex,
        to: dropTarget,
        fromImage,
        toImage,
        fromRect: {
          left: fromRect.left,
          top: fromRect.top,
          width: fromRect.width,
          height: fromRect.height,
        },
        toRect: {
          left: toRect.left,
          top: toRect.top,
          width: toRect.width,
          height: toRect.height,
        },
        phase: "prepare",
      },
    })

    animationFrame1Ref.current = requestAnimationFrame(() => {
      animationFrame1Ref.current = null
      animationFrame2Ref.current = requestAnimationFrame(() => {
        animationFrame2Ref.current = null
        if (swapAnimationIdRef.current !== animationId) return
        updateDragState((prev) => {
          if (
            !prev.swapAnimation ||
            prev.swapAnimation.id !== animationId ||
            prev.swapAnimation.phase !== "prepare"
          ) {
            return prev
          }

          return {
            ...prev,
            swapAnimation: {
              ...prev.swapAnimation,
              phase: "animate",
            },
          }
        })
      })
    })

    swapTimerRef.current = setTimeout(() => {
      if (swapAnimationIdRef.current !== animationId) return
      swapTimerRef.current = null
      onSwap(dragIndex, dropTarget)

      animationFrame1Ref.current = requestAnimationFrame(() => {
        animationFrame1Ref.current = null
        animationFrame2Ref.current = requestAnimationFrame(() => {
          animationFrame2Ref.current = null
          if (swapAnimationIdRef.current !== animationId) return
          clearSwapAnimation()
          updateDragState(IDLE_STATE)
        })
      })
    }, SWAP_ANIMATION_DURATION)
  }, [
    clearLongPress,
    clearSwapAnimation,
    images,
    onSwap,
    removeDocumentListeners,
    updateDragState,
  ])

  const startDrag = useCallback((position: number, clientX: number, clientY: number) => {
    refreshRects()
    dragActiveRef.current = true
    dragOriginRef.current = { x: clientX, y: clientY }
    updateDragState({
      isDragging: true,
      dragIndex: position,
      dropTarget: null,
      dragOffset: { x: 0, y: 0 },
      swapAnimation: null,
    })

    const onMove = (e: PointerEvent) => {
      if (!dragActiveRef.current) return
      const start = pointerStartRef.current
      if (!start) return
      const offsetX = e.clientX - dragOriginRef.current.x
      const offsetY = e.clientY - dragOriginRef.current.y
      const dropTarget = getDropTarget(e.clientX, e.clientY, start.position)
      updateDragState((prev) => ({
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
      clearSwapAnimation()
      updateDragState(IDLE_STATE)
    }

    docListenersRef.current = { move: onMove, up: onUp, cancel: onCancel }
    document.addEventListener("pointermove", onMove)
    document.addEventListener("pointerup", onUp)
    document.addEventListener("pointercancel", onCancel)
  }, [refreshRects, getDropTarget, finishDrag, removeDocumentListeners, clearLongPress, clearSwapAnimation, updateDragState])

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
    clearSwapAnimation()
    dragActiveRef.current = false
    pointerStartRef.current = null
    updateDragState(IDLE_STATE)
  }, [clearLongPress, clearSwapAnimation, removeDocumentListeners, updateDragState])

  useEffect(() => {
    return () => {
      clearLongPress()
      clearSwapAnimation()
      removeDocumentListeners()
    }
  }, [clearLongPress, clearSwapAnimation, removeDocumentListeners])

  return {
    dragState,
    containerRef,
    handleCellPointerDown,
    handleCellPointerMove,
    handleCellPointerUp,
    handleCellPointerCancel,
  }
}

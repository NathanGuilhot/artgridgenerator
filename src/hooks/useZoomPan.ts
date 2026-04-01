import { useCallback, useRef, useEffect } from "react"

const MIN_ZOOM = 1.0
const MAX_ZOOM = 5.0
const ZOOM_WHEEL_FACTOR = 0.002

interface ZoomPanState {
  zoom: number
  panX: number
  panY: number
}

interface UseZoomPanOptions {
  zoom: number
  panX: number
  panY: number
  onChange: (updates: Partial<ZoomPanState>) => void
  enabled?: boolean
}

function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))
}

function clampPan(pan: number, zoom: number): number {
  if (zoom <= 1) return 0
  const maxPan = (zoom - 1) / (2 * zoom)
  return Math.min(maxPan, Math.max(-maxPan, pan))
}

function getDistance(t1: Touch, t2: Touch): number {
  const dx = t1.clientX - t2.clientX
  const dy = t1.clientY - t2.clientY
  return Math.sqrt(dx * dx + dy * dy)
}

export function useZoomPan({
  zoom,
  panX,
  panY,
  onChange,
  enabled = true,
}: UseZoomPanOptions) {
  const elementRef = useRef<HTMLDivElement>(null)
  const stateRef = useRef({ zoom, panX, panY })
  const isDragging = useRef(false)
  const dragStart = useRef({ x: 0, y: 0 })
  const panStart = useRef({ x: 0, y: 0 })
  const pinchStartDistance = useRef(0)
  const pinchStartZoom = useRef(1)
  const gestureActive = useRef(false)

  useEffect(() => {
    stateRef.current = { zoom, panX, panY }
  }, [zoom, panX, panY])

  const applyUpdate = useCallback(
    (updates: Partial<ZoomPanState>) => {
      const next = { ...stateRef.current, ...updates }
      next.zoom = clampZoom(next.zoom)
      next.panX = clampPan(next.panX, next.zoom)
      next.panY = clampPan(next.panY, next.zoom)

      if (
        next.zoom !== stateRef.current.zoom ||
        next.panX !== stateRef.current.panX ||
        next.panY !== stateRef.current.panY
      ) {
        stateRef.current = next
        onChange(next)
      }
    },
    [onChange],
  )

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      if (!enabled) return
      e.preventDefault()

      const { zoom: currentZoom } = stateRef.current
      const delta = -e.deltaY * ZOOM_WHEEL_FACTOR
      const newZoom = clampZoom(currentZoom * (1 + delta))

      if (newZoom === currentZoom) return

      const rect = elementRef.current?.getBoundingClientRect()
      if (!rect) return

      const pointerX = (e.clientX - rect.left) / rect.width - 0.5
      const pointerY = (e.clientY - rect.top) / rect.height - 0.5

      const { panX: px, panY: py } = stateRef.current
      const zoomRatio = newZoom / currentZoom
      const newPanX = px + pointerX * (1 - zoomRatio) / newZoom
      const newPanY = py + pointerY * (1 - zoomRatio) / newZoom

      applyUpdate({ zoom: newZoom, panX: newPanX, panY: newPanY })
    },
    [enabled, applyUpdate],
  )

  const handlePointerDown = useCallback(
    (e: PointerEvent) => {
      if (!enabled) return
      if (e.pointerType === "touch") return

      if (stateRef.current.zoom <= 1) return

      isDragging.current = true
      dragStart.current = { x: e.clientX, y: e.clientY }
      panStart.current = { x: stateRef.current.panX, y: stateRef.current.panY }

      const el = elementRef.current
      if (el) {
        el.setPointerCapture(e.pointerId)
      }
    },
    [enabled],
  )

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!isDragging.current) return
      if (e.pointerType === "touch") return

      const rect = elementRef.current?.getBoundingClientRect()
      if (!rect) return

      const dx = (e.clientX - dragStart.current.x) / rect.width
      const dy = (e.clientY - dragStart.current.y) / rect.height

      const { zoom: currentZoom } = stateRef.current
      const newPanX = panStart.current.x + dx / currentZoom
      const newPanY = panStart.current.y + dy / currentZoom

      applyUpdate({ panX: newPanX, panY: newPanY })
    },
    [applyUpdate],
  )

  const handlePointerUp = useCallback(
    (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      isDragging.current = false
      const el = elementRef.current
      if (el && el.hasPointerCapture(e.pointerId)) {
        el.releasePointerCapture(e.pointerId)
      }
    },
    [],
  )

  const handleTouchStart = useCallback(
    (e: TouchEvent) => {
      if (!enabled) return

      if (e.touches.length === 2) {
        e.preventDefault()
        e.stopPropagation()
        gestureActive.current = true
        isDragging.current = false
        const d = getDistance(e.touches[0], e.touches[1])
        pinchStartDistance.current = d
        pinchStartZoom.current = stateRef.current.zoom
        panStart.current = { x: stateRef.current.panX, y: stateRef.current.panY }

        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2
        dragStart.current = { x: midX, y: midY }
        return
      }

      if (e.touches.length === 1 && stateRef.current.zoom > 1) {
        e.preventDefault()
        gestureActive.current = true
        const touch = e.touches[0]
        dragStart.current = { x: touch.clientX, y: touch.clientY }
        panStart.current = { x: stateRef.current.panX, y: stateRef.current.panY }
        isDragging.current = true
      }
    },
    [enabled],
  )

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (!gestureActive.current) return

      if (e.touches.length === 2) {
        e.preventDefault()
        e.stopPropagation()
        const d = getDistance(e.touches[0], e.touches[1])
        const scale = d / pinchStartDistance.current
        const newZoom = clampZoom(pinchStartZoom.current * scale)

        const rect = elementRef.current?.getBoundingClientRect()
        if (!rect) return

        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2

        const dx = (midX - dragStart.current.x) / rect.width
        const dy = (midY - dragStart.current.y) / rect.height

        const newPanX = panStart.current.x + dx / newZoom
        const newPanY = panStart.current.y + dy / newZoom

        applyUpdate({ zoom: newZoom, panX: newPanX, panY: newPanY })
        return
      }

      if (e.touches.length === 1 && isDragging.current) {
        e.preventDefault()
        const touch = e.touches[0]
        const rect = elementRef.current?.getBoundingClientRect()
        if (!rect) return

        const dx = (touch.clientX - dragStart.current.x) / rect.width
        const dy = (touch.clientY - dragStart.current.y) / rect.height

        const { zoom: currentZoom } = stateRef.current
        const newPanX = panStart.current.x + dx / currentZoom
        const newPanY = panStart.current.y + dy / currentZoom

        applyUpdate({ panX: newPanX, panY: newPanY })
      }
    },
    [applyUpdate],
  )

  const handleTouchEnd = useCallback(
    (e: TouchEvent) => {
      if (e.touches.length === 0) {
        isDragging.current = false
        gestureActive.current = false
      }

      if (e.touches.length === 1 && gestureActive.current) {
        const touch = e.touches[0]
        dragStart.current = { x: touch.clientX, y: touch.clientY }
        panStart.current = { x: stateRef.current.panX, y: stateRef.current.panY }
        isDragging.current = stateRef.current.zoom > 1
      }
    },
    [],
  )

  useEffect(() => {
    const el = elementRef.current
    if (!el || !enabled) return

    el.addEventListener("wheel", handleWheel, { passive: false })
    el.addEventListener("pointerdown", handlePointerDown)
    el.addEventListener("pointermove", handlePointerMove)
    el.addEventListener("pointerup", handlePointerUp)
    el.addEventListener("pointercancel", handlePointerUp)
    el.addEventListener("touchstart", handleTouchStart, { passive: false })
    el.addEventListener("touchmove", handleTouchMove, { passive: false })
    el.addEventListener("touchend", handleTouchEnd)
    el.addEventListener("touchcancel", handleTouchEnd)

    return () => {
      el.removeEventListener("wheel", handleWheel)
      el.removeEventListener("pointerdown", handlePointerDown)
      el.removeEventListener("pointermove", handlePointerMove)
      el.removeEventListener("pointerup", handlePointerUp)
      el.removeEventListener("pointercancel", handlePointerUp)
      el.removeEventListener("touchstart", handleTouchStart)
      el.removeEventListener("touchmove", handleTouchMove)
      el.removeEventListener("touchend", handleTouchEnd)
      el.removeEventListener("touchcancel", handleTouchEnd)
    }
  }, [
    enabled,
    handleWheel,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  ])

  return { elementRef }
}

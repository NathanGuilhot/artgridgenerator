export const MIN_ZOOM = 1
export const MAX_ZOOM = 10

type PanAxis = "x" | "y"

export interface CoverDimensions {
  width: number
  height: number
}

export function getCoverDimensions(
  imageWidth: number,
  imageHeight: number,
): CoverDimensions {
  if (imageWidth <= 0 || imageHeight <= 0) {
    return { width: 1, height: 1 }
  }

  const aspectRatio = imageWidth / imageHeight

  return {
    width: Math.max(1, aspectRatio),
    height: Math.max(1, 1 / aspectRatio),
  }
}

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))
}

export function getMaxPan(
  imageWidth: number,
  imageHeight: number,
  zoom: number,
  axis: PanAxis,
): number {
  const normalizedZoom = clampZoom(zoom)
  const cover = getCoverDimensions(imageWidth, imageHeight)
  const zoomedSize =
    (axis === "x" ? cover.width : cover.height) * normalizedZoom

  return Math.max(0, (zoomedSize - 1) / (2 * normalizedZoom))
}

export function clampPan(
  pan: number,
  imageWidth: number,
  imageHeight: number,
  zoom: number,
  axis: PanAxis,
): number {
  const maxPan = getMaxPan(imageWidth, imageHeight, zoom, axis)
  return Math.min(maxPan, Math.max(-maxPan, pan))
}

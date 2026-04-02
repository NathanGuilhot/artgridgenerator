import { useCallback, useState } from "react"
import type { GridSlot } from "../types"
import { EXPORT_SIZE, CELL_GAP, GRID_COLS, GRID_SIZE } from "../types"
import { loadImage } from "../utils/loadImage"
import { clampPan, clampZoom, getCoverDimensions } from "../utils/imageTransform"

export interface ExportState {
  isExporting: boolean
  progress: number
}

function drawCellToCanvas(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cellX: number,
  cellY: number,
  cellSize: number,
  zoom: number,
  panX: number,
  panY: number,
  brightness: number,
  saturation: number,
) {
  ctx.save()

  ctx.beginPath()
  ctx.rect(cellX, cellY, cellSize, cellSize)
  ctx.clip()

  ctx.filter = `brightness(${brightness}) saturate(${saturation})`

  const imgW = img.naturalWidth
  const imgH = img.naturalHeight
  const cover = getCoverDimensions(imgW, imgH)
  const normalizedZoom = clampZoom(zoom)
  const normalizedPanX = clampPan(panX, imgW, imgH, normalizedZoom, "x")
  const normalizedPanY = clampPan(panY, imgW, imgH, normalizedZoom, "y")

  const drawW = cellSize * cover.width * normalizedZoom
  const drawH = cellSize * cover.height * normalizedZoom

  const centerX = cellX + cellSize / 2
  const centerY = cellY + cellSize / 2

  const drawX = centerX - drawW / 2 + normalizedPanX * cellSize * normalizedZoom
  const drawY = centerY - drawH / 2 + normalizedPanY * cellSize * normalizedZoom

  ctx.drawImage(img, drawX, drawY, drawW, drawH)

  ctx.restore()
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function useExport(images: GridSlot[]) {
  const [exportState, setExportState] = useState<ExportState>({
    isExporting: false,
    progress: 0,
  })

  const exportGrid = useCallback(async () => {
    const filledImages = images.filter(Boolean)
    if (filledImages.length !== GRID_SIZE) return

    setExportState({ isExporting: true, progress: 0 })

    try {
      const canvas = document.createElement("canvas")
      canvas.width = EXPORT_SIZE
      canvas.height = EXPORT_SIZE

      const ctx = canvas.getContext("2d")
      if (!ctx) throw new Error("Failed to get canvas context")

      ctx.fillStyle = "#0a0a0a"
      ctx.fillRect(0, 0, EXPORT_SIZE, EXPORT_SIZE)

      const totalGap = CELL_GAP * (GRID_COLS - 1)
      const cellSize = (EXPORT_SIZE - totalGap) / GRID_COLS

      for (let i = 0; i < GRID_SIZE; i++) {
        const image = images[i]
        if (!image) continue

        const row = Math.floor(i / GRID_COLS)
        const col = i % GRID_COLS

        const cellX = col * (cellSize + CELL_GAP)
        const cellY = row * (cellSize + CELL_GAP)

        const img = await loadImage(image.url)

        drawCellToCanvas(
          ctx,
          img,
          cellX,
          cellY,
          cellSize,
          image.zoom,
          image.panX,
          image.panY,
          image.brightness,
          image.saturation,
        )

        setExportState({
          isExporting: true,
          progress: Math.round(((i + 1) / GRID_SIZE) * 100),
        })
      }

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => {
            if (b) resolve(b)
            else reject(new Error("Failed to create PNG blob"))
          },
          "image/png",
        )
      })

      downloadBlob(blob, "art-grid.png")
    } finally {
      setExportState({ isExporting: false, progress: 0 })
    }
  }, [images])

  return { exportGrid, exportState }
}

import { useCallback } from "react"
import type { GridImage } from "../types"
import {
  ACCEPTED_FORMATS,
  DEFAULT_BRIGHTNESS,
  DEFAULT_PAN,
  DEFAULT_SATURATION,
  DEFAULT_ZOOM,
  MAX_IMAGE_DIMENSION,
} from "../types"
import { analyzeImageColors } from "../utils/colorAnalysis"
import { loadImage } from "../utils/loadImage"

const MAX_FILE_SIZE = 50 * 1024 * 1024

interface UploadError {
  file: File
  reason: string
}

interface ProcessResult {
  results: GridImage[]
  errors: UploadError[]
}

interface UseImageUploadReturn {
  processFiles: (files: File[], positions: number[]) => Promise<ProcessResult>
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
}

function validateFile(file: File): string | null {
  if (!ACCEPTED_FORMATS.includes(file.type)) {
    const ext = file.name.split(".").pop()?.toUpperCase() || "Unknown"
    return `${ext} files are not supported. Use JPEG, PNG, or WebP.`
  }
  if (file.size > MAX_FILE_SIZE) {
    return `File too large (${formatFileSize(file.size)}). Maximum size is ${formatFileSize(MAX_FILE_SIZE)}.`
  }
  if (file.size === 0) {
    return "File appears to be empty."
  }
  return null
}

function resizeImage(
  img: HTMLImageElement,
  maxDimension: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const { naturalWidth, naturalHeight } = img
    const scale = Math.min(maxDimension / naturalWidth, maxDimension / naturalHeight)
    const width = Math.round(naturalWidth * scale)
    const height = Math.round(naturalHeight * scale)

    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height

    const ctx = canvas.getContext("2d")
    if (!ctx) {
      reject(new Error("Failed to get canvas context"))
      return
    }

    ctx.drawImage(img, 0, 0, width, height)

    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob)
        } else {
          reject(new Error("Failed to create resized blob"))
        }
      },
      "image/jpeg",
      0.92,
    )
  })
}

async function processFile(
  file: File,
): Promise<{ file: File; url: string; width: number; height: number }> {
  const originalUrl = URL.createObjectURL(file)

  let img: HTMLImageElement
  try {
    img = await loadImage(originalUrl)
  } catch {
    URL.revokeObjectURL(originalUrl)
    throw new Error("Failed to load image. The file may be corrupted.")
  }

  const needsResize =
    img.naturalWidth > MAX_IMAGE_DIMENSION ||
    img.naturalHeight > MAX_IMAGE_DIMENSION

  if (!needsResize) {
    return {
      file,
      url: originalUrl,
      width: img.naturalWidth,
      height: img.naturalHeight,
    }
  }

  URL.revokeObjectURL(originalUrl)

  const scale = Math.min(
    MAX_IMAGE_DIMENSION / img.naturalWidth,
    MAX_IMAGE_DIMENSION / img.naturalHeight,
  )
  const width = Math.round(img.naturalWidth * scale)
  const height = Math.round(img.naturalHeight * scale)
  const blob = await resizeImage(img, MAX_IMAGE_DIMENSION)
  const resizedFile = new File([blob], file.name, {
    type: "image/jpeg",
    lastModified: Date.now(),
  })
  const resizedUrl = URL.createObjectURL(resizedFile)

  return { file: resizedFile, url: resizedUrl, width, height }
}

export function useImageUpload(): UseImageUploadReturn {
  const processFiles = useCallback(
    async (files: File[], positions: number[]): Promise<ProcessResult> => {
      const results: GridImage[] = []
      const errors: UploadError[] = []
      let positionIndex = 0

      for (const file of files) {
        if (positionIndex >= positions.length) break

        const validationError = validateFile(file)

        if (validationError) {
          errors.push({ file, reason: validationError })
          continue
        }

        try {
          const { file: processedFile, url, width, height } = await processFile(file)
          const position = positions[positionIndex]
          positionIndex++

          let dominantColor = { h: 0, s: 0, l: 0 }
          let avgLuminance = 0
          try {
            const analysis = await analyzeImageColors(url)
            dominantColor = analysis.dominantColor
            avgLuminance = analysis.avgLuminance
          } catch {
            /* color analysis is non-critical */
          }

          results.push({
            id: crypto.randomUUID(),
            file: processedFile,
            url,
            position,
            width,
            height,
            zoom: DEFAULT_ZOOM,
            panX: DEFAULT_PAN,
            panY: DEFAULT_PAN,
            brightness: DEFAULT_BRIGHTNESS,
            saturation: DEFAULT_SATURATION,
            dominantColor,
            avgLuminance,
          })
        } catch (err) {
          const message = err instanceof Error ? err.message : "Failed to process image"
          errors.push({ file, reason: message })
        }
      }

      return { results, errors }
    },
    [],
  )

  return { processFiles }
}

import { useCallback, useState } from "react"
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

interface UploadError {
  file: File
  reason: string
}

interface UseImageUploadReturn {
  processFiles: (files: File[], positions: number[]) => Promise<GridImage[]>
  isProcessing: boolean
  errors: UploadError[]
  clearErrors: () => void
}

function validateFile(file: File): string | null {
  if (!ACCEPTED_FORMATS.includes(file.type)) {
    return `Unsupported format: ${file.type}. Use JPEG, PNG, or WebP.`
  }
  return null
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("Failed to load image"))
    img.src = url
  })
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

async function processFile(file: File): Promise<{ file: File; url: string }> {
  const originalUrl = URL.createObjectURL(file)
  const img = await loadImage(originalUrl)

  const needsResize =
    img.naturalWidth > MAX_IMAGE_DIMENSION ||
    img.naturalHeight > MAX_IMAGE_DIMENSION

  if (!needsResize) {
    return { file, url: originalUrl }
  }

  URL.revokeObjectURL(originalUrl)

  const blob = await resizeImage(img, MAX_IMAGE_DIMENSION)
  const resizedFile = new File([blob], file.name, {
    type: "image/jpeg",
    lastModified: Date.now(),
  })
  const resizedUrl = URL.createObjectURL(resizedFile)

  return { file: resizedFile, url: resizedUrl }
}

export function useImageUpload(): UseImageUploadReturn {
  const [isProcessing, setIsProcessing] = useState(false)
  const [errors, setErrors] = useState<UploadError[]>([])

  const clearErrors = useCallback(() => {
    setErrors([])
  }, [])

  const processFiles = useCallback(
    async (files: File[], positions: number[]): Promise<GridImage[]> => {
      setIsProcessing(true)
      setErrors([])

      const results: GridImage[] = []
      const newErrors: UploadError[] = []
      let positionIndex = 0

      for (const file of files) {
        if (positionIndex >= positions.length) break

        const validationError = validateFile(file)

        if (validationError) {
          newErrors.push({ file, reason: validationError })
          continue
        }

        try {
          const { file: processedFile, url } = await processFile(file)
          const position = positions[positionIndex]
          positionIndex++

          let dominantColor = { h: 0, s: 0, l: 0 }
          let avgLuminance = 0
          try {
            const analysis = await analyzeImageColors(url)
            dominantColor = analysis.dominantColor
            avgLuminance = analysis.avgLuminance
          } catch {
            /* non-critical */
          }

          results.push({
            id: crypto.randomUUID(),
            file: processedFile,
            url,
            position,
            zoom: DEFAULT_ZOOM,
            panX: DEFAULT_PAN,
            panY: DEFAULT_PAN,
            brightness: DEFAULT_BRIGHTNESS,
            saturation: DEFAULT_SATURATION,
            dominantColor,
            avgLuminance,
          })
        } catch {
          newErrors.push({ file, reason: "Failed to process image" })
        }
      }

      if (newErrors.length > 0) {
        setErrors(newErrors)
      }

      setIsProcessing(false)
      return results
    },
    [],
  )

  return { processFiles, isProcessing, errors, clearErrors }
}

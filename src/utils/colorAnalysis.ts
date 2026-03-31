import type { HSL } from "../types"

const SAMPLE_SIZE = 50
const HUE_BINS = 36
const SATURATION_THRESHOLD = 0.1
const LIGHTNESS_LOW = 0.05
const LIGHTNESS_HIGH = 0.95

interface ColorAnalysisResult {
  dominantColor: HSL
  avgLuminance: number
}

function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255
  g /= 255
  b /= 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  let h = 0
  let s = 0

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }

  return { h: h * 360, s, l }
}

function relativeLuminance(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
}

export function analyzeImageColors(url: string): Promise<ColorAnalysisResult> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas")
        canvas.width = SAMPLE_SIZE
        canvas.height = SAMPLE_SIZE

        const ctx = canvas.getContext("2d", { willReadFrequently: true })
        if (!ctx) {
          reject(new Error("Failed to get canvas context"))
          return
        }

        ctx.drawImage(img, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE)
        const imageData = ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE)
        const pixels = imageData.data

        const hueBins = new Float64Array(HUE_BINS)
        let totalLuminance = 0
        let pixelCount = 0
        let chromaPixelCount = 0

        for (let i = 0; i < pixels.length; i += 4) {
          const r = pixels[i]
          const g = pixels[i + 1]
          const b = pixels[i + 2]

          totalLuminance += relativeLuminance(r, g, b)
          pixelCount++

          const hsl = rgbToHsl(r, g, b)

          if (
            hsl.s > SATURATION_THRESHOLD &&
            hsl.l > LIGHTNESS_LOW &&
            hsl.l < LIGHTNESS_HIGH
          ) {
            const binIndex = Math.floor((hsl.h / 360) * HUE_BINS) % HUE_BINS
            hueBins[binIndex] += hsl.s
            chromaPixelCount++
          }
        }

        const avgLuminance = pixelCount > 0 ? totalLuminance / pixelCount : 0

        let dominantColor: HSL

        if (chromaPixelCount === 0) {
          dominantColor = { h: 0, s: 0, l: avgLuminance }
        } else {
          let maxBin = 0
          let maxWeight = 0
          for (let i = 0; i < HUE_BINS; i++) {
            if (hueBins[i] > maxWeight) {
              maxWeight = hueBins[i]
              maxBin = i
            }
          }

          const binDegrees = 360 / HUE_BINS
          let hueSum = 0
          let satSum = 0
          let lightSum = 0
          let weightSum = 0

          for (let j = 0; j < pixels.length; j += 4) {
            const r = pixels[j]
            const g = pixels[j + 1]
            const b = pixels[j + 2]
            const hsl = rgbToHsl(r, g, b)

            if (
              hsl.s > SATURATION_THRESHOLD &&
              hsl.l > LIGHTNESS_LOW &&
              hsl.l < LIGHTNESS_HIGH
            ) {
              const binIndex =
                Math.floor((hsl.h / 360) * HUE_BINS) % HUE_BINS
              const dist = Math.min(
                Math.abs(binIndex - maxBin),
                HUE_BINS - Math.abs(binIndex - maxBin),
              )
              if (dist <= 2) {
                const weight = hsl.s
                hueSum += hsl.h * weight
                satSum += hsl.s * weight
                lightSum += hsl.l * weight
                weightSum += weight
              }
            }
          }

          if (weightSum > 0) {
            dominantColor = {
              h: hueSum / weightSum,
              s: satSum / weightSum,
              l: lightSum / weightSum,
            }
          } else {
            dominantColor = {
              h: maxBin * binDegrees + binDegrees / 2,
              s: 0.5,
              l: avgLuminance,
            }
          }
        }

        resolve({ dominantColor, avgLuminance })
      } catch (err) {
        reject(err)
      }
    }

    img.onerror = () => reject(new Error("Failed to load image for analysis"))
    img.src = url
  })
}

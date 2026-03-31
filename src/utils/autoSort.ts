import type { GridSlot } from "../types"
import { CENTER_POSITION, GRID_SIZE } from "../types"

const RING_ORDER = [0, 1, 2, 5, 8, 7, 6, 3]

function hueDifference(a: number, b: number): number {
  const diff = Math.abs(a - b)
  return Math.min(diff, 360 - diff)
}

function findBestStartingIndex(sorted: GridSlot[]): number {
  const n = sorted.length
  if (n <= 1) return 0

  let bestIndex = 0
  let bestCost = Infinity

  for (let start = 0; start < n; start++) {
    let cost = 0
    for (let i = 0; i < n; i++) {
      const current = sorted[(start + i) % n]
      const next = sorted[(start + i + 1) % n]
      if (current && next) {
        cost += hueDifference(current.dominantColor.h, next.dominantColor.h)
      }
    }
    if (cost < bestCost) {
      bestCost = cost
      bestIndex = start
    }
  }

  return bestIndex
}

export function autoSortImages(images: GridSlot[]): GridSlot[] {
  const result: GridSlot[] = Array(GRID_SIZE).fill(null)

  const center = images[CENTER_POSITION]
  if (center) {
    result[CENTER_POSITION] = { ...center, position: CENTER_POSITION }
  }

  const surrounding: GridSlot[] = []
  for (let i = 0; i < GRID_SIZE; i++) {
    if (i === CENTER_POSITION) continue
    if (images[i]) {
      surrounding.push(images[i])
    }
  }

  if (surrounding.length === 0) return result

  surrounding.sort((a, b) => {
    if (!a || !b) return 0
    return a.dominantColor.h - b.dominantColor.h
  })

  const startIndex = findBestStartingIndex(surrounding)

  for (let i = 0; i < surrounding.length; i++) {
    const img = surrounding[(startIndex + i) % surrounding.length]
    const position = RING_ORDER[i]
    if (img) {
      result[position] = { ...img, position }
    }
  }

  return result
}

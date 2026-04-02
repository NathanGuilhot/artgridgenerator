import { useReducer, useCallback } from "react"
import type { GridImage, GridSlot } from "../types"
import { gridReducer, initialGridState } from "../utils/gridReducer"

export function useGridState() {
  const [state, dispatch] = useReducer(gridReducer, initialGridState)

  const addImage = useCallback((image: GridImage) => {
    dispatch({ type: "ADD_IMAGE", payload: image })
  }, [])

  const removeImage = useCallback(
    (position: number) => {
      const existing = state.images[position]
      if (existing) URL.revokeObjectURL(existing.url)
      dispatch({ type: "REMOVE_IMAGE", payload: { position } })
    },
    [state.images],
  )

  const swapImages = useCallback((from: number, to: number) => {
    dispatch({ type: "SWAP_IMAGES", payload: { from, to } })
  }, [])

  const updateImage = useCallback(
    (position: number, updates: Partial<GridImage>) => {
      dispatch({ type: "UPDATE_IMAGE", payload: { position, updates } })
    },
    [],
  )

  const setImages = useCallback((images: GridSlot[]) => {
    dispatch({ type: "SET_IMAGES", payload: images })
  }, [])

  const selectCell = useCallback((position: number | null) => {
    dispatch({ type: "SELECT_CELL", payload: position })
  }, [])

  const setView = useCallback((view: "upload" | "editor") => {
    dispatch({ type: "SET_VIEW", payload: view })
  }, [])

  const reset = useCallback(() => {
    for (const img of state.images) {
      if (img) URL.revokeObjectURL(img.url)
    }
    dispatch({ type: "RESET" })
  }, [state.images])

  const filledCount = state.images.filter(Boolean).length

  return {
    state,
    dispatch,
    addImage,
    removeImage,
    swapImages,
    updateImage,
    setImages,
    selectCell,
    setView,
    reset,
    filledCount,
  }
}

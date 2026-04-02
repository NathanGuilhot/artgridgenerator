import type { GridState, GridAction } from "../types"
import { GRID_SIZE } from "../types"

export const initialGridState: GridState = {
  images: Array(GRID_SIZE).fill(null),
  selectedCell: null,
  view: "upload",
}

export function gridReducer(state: GridState, action: GridAction): GridState {
  switch (action.type) {
    case "ADD_IMAGE": {
      const { position } = action.payload
      if (position < 0 || position >= GRID_SIZE) return state
      const images = [...state.images]
      images[position] = action.payload
      return { ...state, images }
    }

    case "REMOVE_IMAGE": {
      const { position } = action.payload
      if (position < 0 || position >= GRID_SIZE) return state
      if (!state.images[position]) return state
      const images = [...state.images]
      images[position] = null
      return {
        ...state,
        images,
        selectedCell: state.selectedCell === position ? null : state.selectedCell,
      }
    }

    case "SWAP_IMAGES": {
      const { from, to } = action.payload
      if (from < 0 || from >= GRID_SIZE || to < 0 || to >= GRID_SIZE) return state
      if (from === to) return state
      const images = [...state.images]
      const fromImage = images[from]
      const toImage = images[to]
      images[from] = toImage ? { ...toImage, position: from } : null
      images[to] = fromImage ? { ...fromImage, position: to } : null
      return { ...state, images }
    }

    case "UPDATE_IMAGE": {
      const { position, updates } = action.payload
      if (position < 0 || position >= GRID_SIZE) return state
      const existing = state.images[position]
      if (!existing) return state
      const images = [...state.images]
      images[position] = { ...existing, ...updates }
      return { ...state, images }
    }

    case "SET_IMAGES": {
      return { ...state, images: action.payload }
    }

    case "SELECT_CELL": {
      const next = action.payload === state.selectedCell ? null : action.payload
      return { ...state, selectedCell: next }
    }

    case "SET_VIEW": {
      return { ...state, view: action.payload }
    }

    case "RESET": {
      return initialGridState
    }

    default:
      return state
  }
}

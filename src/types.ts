export interface HSL {
  h: number
  s: number
  l: number
}

export interface GridImage {
  id: string
  file: File
  url: string
  position: number
  width: number
  height: number
  zoom: number
  panX: number
  panY: number
  brightness: number
  saturation: number
  dominantColor: HSL
  avgLuminance: number
}

export type GridSlot = GridImage | null

export interface GridState {
  images: GridSlot[]
  selectedCell: number | null
  view: "upload" | "editor"
}

export type GridAction =
  | { type: "ADD_IMAGE"; payload: GridImage }
  | { type: "REMOVE_IMAGE"; payload: { position: number } }
  | { type: "SWAP_IMAGES"; payload: { from: number; to: number } }
  | { type: "UPDATE_IMAGE"; payload: { position: number; updates: Partial<GridImage> } }
  | { type: "SET_IMAGES"; payload: GridSlot[] }
  | { type: "SELECT_CELL"; payload: number | null }
  | { type: "SET_VIEW"; payload: "upload" | "editor" }
  | { type: "RESET" }

export const CENTER_POSITION = 4
export const GRID_SIZE = 9
export const GRID_COLS = 3

export const DEFAULT_ZOOM = 1.0
export const DEFAULT_PAN = 0
export const DEFAULT_BRIGHTNESS = 1.0
export const DEFAULT_SATURATION = 1.0

export const MIN_BRIGHTNESS = 0.5
export const MAX_BRIGHTNESS = 1.5
export const MIN_SATURATION = 0
export const MAX_SATURATION = 2.0

export const EXPORT_SIZE = 3000
export const CELL_GAP = 2
export const MAX_IMAGE_DIMENSION = 4000

export const ACCEPTED_FORMATS = ["image/jpeg", "image/png", "image/webp"]

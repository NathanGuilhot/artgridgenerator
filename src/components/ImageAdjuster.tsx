import { useCallback, useRef } from "react"
import type { GridImage } from "../types"
import {
  DEFAULT_BRIGHTNESS,
  DEFAULT_SATURATION,
  DEFAULT_ZOOM,
  DEFAULT_PAN,
  MIN_BRIGHTNESS,
  MAX_BRIGHTNESS,
  MIN_SATURATION,
  MAX_SATURATION,
  ACCEPTED_FORMATS,
} from "../types"
import {
  clampPan,
  clampZoom,
  getMaxPan,
  MAX_ZOOM,
  MIN_ZOOM,
} from "../utils/imageTransform"

interface ImageAdjusterProps {
  image: GridImage
  onUpdate: (updates: Partial<GridImage>) => void
  onReplaceImage: (file: File) => void
  onClose: () => void
}

const BRIGHTNESS_STEP = 0.01
const SATURATION_STEP = 0.01
const ZOOM_STEP = 0.01
const PAN_STEP = 0.01

export function ImageAdjuster({
  image,
  onUpdate,
  onReplaceImage,
  onClose,
}: ImageAdjusterProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleBrightnessChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onUpdate({ brightness: parseFloat(e.target.value) })
    },
    [onUpdate],
  )

  const handleSaturationChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onUpdate({ saturation: parseFloat(e.target.value) })
    },
    [onUpdate],
  )

  const handleZoomChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const zoom = clampZoom(parseFloat(e.target.value))
      onUpdate({
        zoom,
        panX: clampPan(image.panX, image.width, image.height, zoom, "x"),
        panY: clampPan(image.panY, image.width, image.height, zoom, "y"),
      })
    },
    [image.height, image.panX, image.panY, image.width, onUpdate],
  )

  const handlePanXChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onUpdate({
        panX: clampPan(
          parseFloat(e.target.value),
          image.width,
          image.height,
          image.zoom,
          "x",
        ),
      })
    },
    [image.height, image.width, image.zoom, onUpdate],
  )

  const handlePanYChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onUpdate({
        panY: clampPan(
          parseFloat(e.target.value),
          image.width,
          image.height,
          image.zoom,
          "y",
        ),
      })
    },
    [image.height, image.width, image.zoom, onUpdate],
  )

  const handleReset = useCallback(() => {
    onUpdate({
      brightness: DEFAULT_BRIGHTNESS,
      saturation: DEFAULT_SATURATION,
      zoom: DEFAULT_ZOOM,
      panX: DEFAULT_PAN,
      panY: DEFAULT_PAN,
    })
  }, [onUpdate])

  const handleReplaceClick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        onReplaceImage(file)
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    },
    [onReplaceImage],
  )

  const isDefault =
    image.brightness === DEFAULT_BRIGHTNESS &&
    image.saturation === DEFAULT_SATURATION &&
    image.zoom === DEFAULT_ZOOM &&
    image.panX === DEFAULT_PAN &&
    image.panY === DEFAULT_PAN
  const maxPanX = getMaxPan(image.width, image.height, image.zoom, "x")
  const maxPanY = getMaxPan(image.width, image.height, image.zoom, "y")
  const zoomPercent = Math.round(image.zoom * 100)
  const panXPercent = Math.round(image.panX * 100)
  const panYPercent = Math.round(image.panY * 100)
  const panXDisabled = maxPanX === DEFAULT_PAN
  const panYDisabled = maxPanY === DEFAULT_PAN

  return (
    <div
      className="flex flex-col gap-4 p-4 w-full"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-text-secondary uppercase tracking-wide">
          Adjustments
        </span>
        <button
          type="button"
          onClick={onClose}
          className="p-2 -m-1 min-w-[44px] min-h-[44px] flex items-center justify-center text-text-muted hover:text-text-primary active:text-text-primary transition-colors md:hidden"
          aria-label="Close adjustments"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="brightness-slider"
            className="text-xs text-text-muted"
          >
            Brightness
          </label>
          <span className="text-xs tabular-nums text-text-muted">
            {Math.round(image.brightness * 100)}%
          </span>
        </div>
        <input
          id="brightness-slider"
          type="range"
          min={MIN_BRIGHTNESS}
          max={MAX_BRIGHTNESS}
          step={BRIGHTNESS_STEP}
          value={image.brightness}
          onChange={handleBrightnessChange}
          className="slider w-full"
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="saturation-slider"
            className="text-xs text-text-muted"
          >
            Saturation
          </label>
          <span className="text-xs tabular-nums text-text-muted">
            {Math.round(image.saturation * 100)}%
          </span>
        </div>
        <input
          id="saturation-slider"
          type="range"
          min={MIN_SATURATION}
          max={MAX_SATURATION}
          step={SATURATION_STEP}
          value={image.saturation}
          onChange={handleSaturationChange}
          className="slider w-full"
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="zoom-slider"
            className="text-xs text-text-muted"
          >
            Zoom
          </label>
          <span className="text-xs tabular-nums text-text-muted">
            {zoomPercent}%
          </span>
        </div>
        <input
          id="zoom-slider"
          type="range"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={ZOOM_STEP}
          value={image.zoom}
          onChange={handleZoomChange}
          className="slider w-full"
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="pan-x-slider"
            className="text-xs text-text-muted"
          >
            Pan horizontal
          </label>
          <span className="text-xs tabular-nums text-text-muted">
            {panXPercent}%
          </span>
        </div>
        <input
          id="pan-x-slider"
          type="range"
          min={-maxPanX}
          max={maxPanX}
          step={PAN_STEP}
          value={panXDisabled ? DEFAULT_PAN : image.panX}
          onChange={handlePanXChange}
          disabled={panXDisabled}
          className="slider w-full disabled:opacity-30"
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="pan-y-slider"
            className="text-xs text-text-muted"
          >
            Pan vertical
          </label>
          <span className="text-xs tabular-nums text-text-muted">
            {panYPercent}%
          </span>
        </div>
        <input
          id="pan-y-slider"
          type="range"
          min={-maxPanY}
          max={maxPanY}
          step={PAN_STEP}
          value={panYDisabled ? DEFAULT_PAN : image.panY}
          onChange={handlePanYChange}
          disabled={panYDisabled}
          className="slider w-full disabled:opacity-30"
        />
        <span className="text-[11px] text-text-muted">
          {panXDisabled && panYDisabled
            ? "Increase zoom to enable panning."
            : "Use pan controls to reposition the crop inside the cell."}
        </span>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={handleReset}
          disabled={isDefault}
          className="flex-1 flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 text-xs font-medium text-text-secondary bg-surface hover:bg-surface-hover active:bg-surface-hover border border-border hover:border-border-hover rounded-lg transition-all duration-150 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
            <path d="M3 21v-5h5" />
          </svg>
          Reset
        </button>
        <button
          type="button"
          onClick={handleReplaceClick}
          className="flex-1 flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 text-xs font-medium text-text-secondary bg-surface hover:bg-surface-hover active:bg-surface-hover border border-border hover:border-border-hover rounded-lg transition-all duration-150 cursor-pointer"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" x2="12" y1="3" y2="15" />
          </svg>
          Replace
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_FORMATS.join(",")}
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />
    </div>
  )
}

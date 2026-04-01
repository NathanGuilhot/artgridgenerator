import { useCallback, useEffect, useRef, useState } from "react"
import type { DragEvent, ReactNode } from "react"
import { ACCEPTED_FORMATS } from "../types"

interface DropZoneProps {
  onFiles: (files: File[]) => void
  accept?: string[]
  multiple?: boolean
  disabled?: boolean
  children?: ReactNode
  className?: string
}

function filterValidImages(files: FileList | File[], accept: string[]): { valid: File[]; rejected: number } {
  const all = Array.from(files)
  const valid = all.filter((file) => accept.includes(file.type))
  return { valid, rejected: all.length - valid.length }
}

export function DropZone({
  onFiles,
  accept = ACCEPTED_FORMATS,
  multiple = true,
  disabled = false,
  children,
  className = "",
}: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [showRejected, setShowRejected] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const dragCounter = useRef(0)
  const rejectedTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (rejectedTimer.current) clearTimeout(rejectedTimer.current)
    }
  }, [])

  const flashRejected = useCallback(() => {
    setShowRejected(true)
    if (rejectedTimer.current) clearTimeout(rejectedTimer.current)
    rejectedTimer.current = setTimeout(() => setShowRejected(false), 2000)
  }, [])

  const handleDragEnter = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      if (disabled) return
      dragCounter.current += 1
      if (dragCounter.current === 1) {
        setIsDragging(true)
      }
    },
    [disabled],
  )

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    dragCounter.current -= 1
    if (dragCounter.current === 0) {
      setIsDragging(false)
    }
  }, [])

  const handleDragOver = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      if (!disabled) {
        e.dataTransfer.dropEffect = "copy"
      }
    },
    [disabled],
  )

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      dragCounter.current = 0
      setIsDragging(false)
      if (disabled) return

      const { valid, rejected } = filterValidImages(e.dataTransfer.files, accept)
      if (rejected > 0) {
        flashRejected()
      }
      if (valid.length > 0) {
        onFiles(valid)
      }
    },
    [accept, disabled, onFiles, flashRejected],
  )

  const handleClick = useCallback(() => {
    if (disabled) return
    inputRef.current?.click()
  }, [disabled])

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const fileList = e.target.files
      if (!fileList) return

      const { valid, rejected } = filterValidImages(fileList, accept)
      if (rejected > 0) {
        flashRejected()
      }
      if (valid.length > 0) {
        onFiles(valid)
      }

      e.target.value = ""
    },
    [accept, onFiles, flashRejected],
  )

  const acceptString = accept.join(",")

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleClick}
      className={`
        relative cursor-pointer select-none transition-all duration-150
        ${isDragging ? "ring-2 ring-accent bg-accent/10 scale-[1.01]" : ""}
        ${showRejected ? "ring-2 ring-danger/50 bg-danger/5" : ""}
        ${disabled ? "cursor-default opacity-50" : ""}
        ${className}
      `}
      role="button"
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          handleClick()
        }
      }}
      aria-label="Drop images here or click to browse"
    >
      <input
        ref={inputRef}
        type="file"
        accept={acceptString}
        multiple={multiple}
        onChange={handleInputChange}
        className="hidden"
        tabIndex={-1}
      />
      {children ?? (
        <div className="flex flex-col items-center justify-center gap-2 p-6 md:p-8 border-2 border-dashed border-border rounded-lg hover:border-text-muted active:border-accent transition-colors duration-150 min-h-[80px]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-text-muted"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <p className="text-text-secondary text-sm text-center">
            Drop images here or tap to browse
          </p>
          <p className="text-text-muted text-xs">JPEG, PNG, or WebP</p>
        </div>
      )}
      {isDragging && (
        <div className="absolute inset-0 flex items-center justify-center bg-accent/10 rounded-lg pointer-events-none">
          <p className="text-accent font-medium text-sm">Drop images here</p>
        </div>
      )}
      {showRejected && !isDragging && (
        <div className="absolute inset-0 flex items-center justify-center bg-danger/5 rounded-lg pointer-events-none">
          <p className="text-danger font-medium text-xs px-2 text-center">
            Only JPEG, PNG, and WebP files are supported
          </p>
        </div>
      )}
    </div>
  )
}

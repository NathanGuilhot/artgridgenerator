import { useEffect, useState } from "react"

interface ErrorToastProps {
  message: string
  onDismiss: () => void
  duration?: number
}

export function ErrorToast({ message, onDismiss, duration = 4000 }: ErrorToastProps) {
  const [isLeaving, setIsLeaving] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLeaving(true)
    }, duration)

    return () => clearTimeout(timer)
  }, [duration])

  useEffect(() => {
    if (!isLeaving) return

    const timer = setTimeout(() => {
      onDismiss()
    }, 200)

    return () => clearTimeout(timer)
  }, [isLeaving, onDismiss])

  return (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] max-w-sm w-[calc(100%-2rem)] ${isLeaving ? "animate-toast-out" : "animate-toast-in"}`}
    >
      <div className="flex items-start gap-3 px-4 py-3 bg-danger-surface border border-danger/20 rounded-xl shadow-lg shadow-black/30">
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
          className="text-danger shrink-0 mt-0.5"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" x2="12" y1="8" y2="12" />
          <line x1="12" x2="12.01" y1="16" y2="16" />
        </svg>
        <p className="text-sm text-text-primary flex-1">{message}</p>
        <button
          type="button"
          onClick={() => setIsLeaving(true)}
          className="p-1 -m-1 text-text-muted hover:text-text-primary transition-colors shrink-0"
          aria-label="Dismiss"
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
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>
    </div>
  )
}

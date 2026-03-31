import { useReducer, useEffect, useRef, useCallback, type ReactNode, type CSSProperties } from "react"

interface ViewTransitionProps {
  viewKey: string
  children: ReactNode
}

const FADE_OUT_DURATION = 300
const FADE_IN_DURATION = 400

type Phase = "visible" | "fading-out" | "swapped" | "fading-in"

interface TransitionState {
  phase: Phase
  renderedKey: string
  renderedChildren: ReactNode
}

type TransitionAction =
  | { type: "START_FADE_OUT" }
  | { type: "SWAP"; key: string; children: ReactNode }
  | { type: "START_FADE_IN" }
  | { type: "COMPLETE" }
  | { type: "UPDATE_CHILDREN"; children: ReactNode }

function transitionReducer(
  state: TransitionState,
  action: TransitionAction,
): TransitionState {
  switch (action.type) {
    case "START_FADE_OUT":
      return { ...state, phase: "fading-out" }
    case "SWAP":
      return {
        phase: "swapped",
        renderedKey: action.key,
        renderedChildren: action.children,
      }
    case "START_FADE_IN":
      return { ...state, phase: "fading-in" }
    case "COMPLETE":
      return { ...state, phase: "visible" }
    case "UPDATE_CHILDREN":
      return { ...state, renderedChildren: action.children }
    default:
      return state
  }
}

function getStyles(phase: Phase): CSSProperties {
  switch (phase) {
    case "visible":
      return {
        opacity: 1,
        transform: "translateY(0) scale(1)",
        transitionProperty: "opacity, transform",
        transitionDuration: `${FADE_IN_DURATION}ms`,
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
      }
    case "fading-out":
      return {
        opacity: 0,
        transform: "translateY(-8px) scale(0.98)",
        transitionProperty: "opacity, transform",
        transitionDuration: `${FADE_OUT_DURATION}ms`,
        transitionTimingFunction: "cubic-bezier(0.4, 0, 1, 1)",
      }
    case "swapped":
      return {
        opacity: 0,
        transform: "translateY(12px) scale(0.98)",
        transition: "none",
      }
    case "fading-in":
      return {
        opacity: 1,
        transform: "translateY(0) scale(1)",
        transitionProperty: "opacity, transform",
        transitionDuration: `${FADE_IN_DURATION}ms`,
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
      }
  }
}

export function ViewTransition({ viewKey, children }: ViewTransitionProps) {
  const [state, dispatch] = useReducer(transitionReducer, {
    phase: "visible",
    renderedKey: viewKey,
    renderedChildren: children,
  })

  const fadeOutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const fadeInTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const rafRef = useRef<number | null>(null)
  const latestChildrenRef = useRef(children)
  const latestKeyRef = useRef(viewKey)

  useEffect(() => {
    latestChildrenRef.current = children
    latestKeyRef.current = viewKey
  })

  const cleanup = useCallback(() => {
    if (fadeOutTimerRef.current) {
      clearTimeout(fadeOutTimerRef.current)
      fadeOutTimerRef.current = null
    }
    if (fadeInTimerRef.current) {
      clearTimeout(fadeInTimerRef.current)
      fadeInTimerRef.current = null
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  useEffect(() => {
    return cleanup
  }, [cleanup])

  useEffect(() => {
    if (viewKey === state.renderedKey && state.phase === "visible") {
      dispatch({ type: "UPDATE_CHILDREN", children })
    }
  }, [viewKey, children, state.renderedKey, state.phase])

  useEffect(() => {
    if (viewKey === state.renderedKey) return
    if (state.phase !== "visible") return

    cleanup()
    dispatch({ type: "START_FADE_OUT" })

    fadeOutTimerRef.current = setTimeout(() => {
      dispatch({
        type: "SWAP",
        key: latestKeyRef.current,
        children: latestChildrenRef.current,
      })
    }, FADE_OUT_DURATION)
  }, [viewKey, state.renderedKey, state.phase, cleanup])

  useEffect(() => {
    if (state.phase !== "swapped") return

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = requestAnimationFrame(() => {
        dispatch({ type: "START_FADE_IN" })

        fadeInTimerRef.current = setTimeout(() => {
          dispatch({ type: "COMPLETE" })
        }, FADE_IN_DURATION)
      })
    })
  }, [state.phase])

  return (
    <div
      className="w-full flex justify-center"
      style={getStyles(state.phase)}
    >
      {state.renderedChildren}
    </div>
  )
}

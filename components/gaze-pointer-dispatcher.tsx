"use client"

import { useEffect, useRef } from "react"

interface GazePointerDispatcherProps {
  gaze: { x: number; y: number } | null
}

/**
 * Dispatches synthetic pointermove events at gaze position.
 * This allows Spline (when same-origin) and other elements to receive
 * pointer events as if the cursor were at the gaze position.
 */
export default function GazePointerDispatcher({ gaze }: GazePointerDispatcherProps) {
  const lastTargetRef = useRef<Element | null>(null)

  useEffect(() => {
    if (!gaze) return

    const clientX = gaze.x * window.innerWidth
    const clientY = gaze.y * window.innerHeight

    const el = document.elementFromPoint(clientX, clientY)
    if (el) {
      const ev = new PointerEvent("pointermove", {
        clientX,
        clientY,
        bubbles: true,
        cancelable: true,
      })
      el.dispatchEvent(ev)
      lastTargetRef.current = el
    }
  }, [gaze?.x, gaze?.y])

  return null
}

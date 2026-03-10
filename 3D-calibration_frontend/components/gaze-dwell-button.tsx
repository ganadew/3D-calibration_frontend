"use client"

import { useState, useRef, useEffect, useCallback } from "react"

const DWELL_DURATION_MS = 2000

interface GazeDwellButtonProps {
  gaze: { x: number; y: number } | null
  onDwellComplete: () => void
  children: React.ReactNode
  className?: string
  disabled?: boolean
}

/**
 * 시선으로 2초 이상 응시하면 클릭으로 처리. 프로그레스 바 표시.
 */
export default function GazeDwellButton({
  gaze,
  onDwellComplete,
  children,
  className = "",
  disabled = false,
}: GazeDwellButtonProps) {
  const [progress, setProgress] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const dwellStartRef = useRef<number | null>(null)
  const completedRef = useRef(false)

  const isGazeOnTarget = useCallback(() => {
    if (!gaze || !containerRef.current) return false
    const rect = containerRef.current.getBoundingClientRect()
    const w = window.innerWidth
    const h = window.innerHeight
    const left = rect.left / w
    const right = rect.right / w
    const top = rect.top / h
    const bottom = rect.bottom / h
    const pad = 0.03
    return (
      gaze.x >= left - pad &&
      gaze.x <= right + pad &&
      gaze.y >= top - pad &&
      gaze.y <= bottom + pad
    )
  }, [gaze?.x, gaze?.y])

  useEffect(() => {
    if (disabled || !gaze) return

    const onTarget = isGazeOnTarget()

    if (onTarget) {
      const now = performance.now()
      if (dwellStartRef.current === null) {
        dwellStartRef.current = now
      }
      const elapsed = now - dwellStartRef.current
      const p = Math.min(elapsed / DWELL_DURATION_MS, 1)
      setProgress(p)

      if (p >= 1 && !completedRef.current) {
        completedRef.current = true
        onDwellComplete()
        dwellStartRef.current = null
        setProgress(0)
      }
    } else {
      dwellStartRef.current = null
      setProgress(0)
      completedRef.current = false
    }
  }, [gaze?.x, gaze?.y, disabled, isGazeOnTarget, onDwellComplete])

  return (
    <div
      ref={containerRef}
      className={`relative inline-flex items-center justify-center ${className}`}
    >
      {children}
      {progress > 0 && progress < 1 && (
        <div
          className="absolute -bottom-1 left-0 right-0 h-1.5 bg-[#e5e7eb] rounded-full overflow-hidden pointer-events-none z-20"
          style={{ margin: "0 4px" }}
        >
          <div
            className="h-full bg-[#0566FF] transition-all duration-75 rounded-full"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      )}
    </div>
  )
}

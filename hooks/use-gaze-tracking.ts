"use client"

import { useState, useEffect, useCallback, useRef } from "react"

const WS_URL = "ws://localhost:8765"
const RECONNECT_DELAY_MS = 3000

export interface GazePosition {
  x: number
  y: number
}

export function useGazeTracking() {
  const [gaze, setGaze] = useState<GazePosition | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return

    const ws = new WebSocket(WS_URL)
    wsRef.current = ws

    ws.onopen = () => {
      setIsConnected(true)
    }

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data)
        if (msg.type === "gaze" && typeof msg.x === "number" && typeof msg.y === "number") {
          setGaze({ x: msg.x, y: msg.y })
        }
      } catch {
        // ignore parse errors
      }
    }

    ws.onclose = () => {
      setIsConnected(false)
      setGaze(null)
      wsRef.current = null
      reconnectTimeoutRef.current = setTimeout(connect, RECONNECT_DELAY_MS)
    }

    ws.onerror = () => {
      ws.close()
    }
  }, [])

  useEffect(() => {
    connect()
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
      wsRef.current?.close()
      wsRef.current = null
    }
  }, [connect])

  const sendCalibrationStart = useCallback((screenWidth: number, screenHeight: number) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: "calibration_start",
          screenWidth,
          screenHeight,
        })
      )
    }
  }, [])

  return { gaze, isConnected, sendCalibrationStart }
}

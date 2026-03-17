"use client"

import { useState, useEffect, useCallback, useRef } from "react"

// 동일 호스트에서 연결 (localhost:3001 → localhost:8765, 172.x:3001 → 172.x:8765)
const getWsUrl = () =>
  typeof window !== "undefined"
    ? `ws://${window.location.hostname}:8765`
    : "ws://localhost:8765"
const RECONNECT_DELAY_MS = 3000

export interface GazePosition {
  x: number
  y: number
}

/** 풀스크린(크롬 전체화면) 크기 - 캘리브레이션 시작 시 1회만 캡처하여 사용 */
export type CapturedScreenSize = { width: number; height: number } | null

export function useGazeTracking(userId: number | null = null, capturedScreenSize: CapturedScreenSize = null) {
  const [gaze, setGaze] = useState<GazePosition | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [connectionError, setConnectionError] = useState<string | null>(null)
  const [webcamFrame, setWebcamFrame] = useState<string | null>(null) // base64 JPEG
  const [calibrationPoint, setCalibrationPoint] = useState<{
    index: number
    normX: number
    normY: number
  } | null>(null)
  const [calibrationComplete, setCalibrationComplete] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return

    const ws = new WebSocket(getWsUrl())
    wsRef.current = ws

    ws.onopen = () => {
      setIsConnected(true)
      setConnectionError(null)
    }

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data)
        if (msg.type === "gaze" && typeof msg.x === "number" && typeof msg.y === "number") {
          setGaze({ x: msg.x, y: msg.y })
        } else if (msg.type === "frame" && typeof msg.data === "string") {
          setWebcamFrame(msg.data)
        } else if (msg.type === "calibration_show_point" && typeof msg.index === "number") {
          setCalibrationPoint({
            index: msg.index,
            normX: Number(msg.normX) ?? 0.5,
            normY: Number(msg.normY) ?? 0.5,
          })
        } else if (msg.type === "calibration_complete") {
          setCalibrationPoint(null)
          setCalibrationComplete(true)
        }
      } catch {
        // ignore parse errors
      }
    }

    ws.onclose = () => {
      setIsConnected(false)
      setGaze(null)
      setWebcamFrame(null)
      setCalibrationPoint(null)
      wsRef.current = null
      setConnectionError("연결 끊김 (재연결 시도 중)")
      reconnectTimeoutRef.current = setTimeout(connect, RECONNECT_DELAY_MS)
    }

    ws.onerror = () => {
      setConnectionError("WebSocket 오류")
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
          userId: userId ?? undefined,
        })
      )
    }
  }, [userId])

  const sendCalibrationSamples = useCallback(
    (
      samples: { targetX: number; targetY: number; gazeX: number; gazeY: number }[],
      source: string
    ) => {
      if (samples.length === 0) return

      const screenWidth = capturedScreenSize?.width ?? (typeof window !== "undefined" ? window.innerWidth : 1920)
      const screenHeight = capturedScreenSize?.height ?? (typeof window !== "undefined" ? window.innerHeight : 1080)

      // 공통 DB에 calibration_points 저장 (Next.js API → signup과 동일 DB 연결)
      if (userId != null && userId > 0) {
        fetch("/api/calibration-samples", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            samples,
            userId,
            screenWidth,
            screenHeight,
            source,
          }),
        }).catch((err) => console.error("calibration-samples API 오류:", err))
      }

      // Python 백엔드 WebSocket (CSV 저장용)
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: "follow_target_samples",
            samples,
            source,
            screenWidth,
            screenHeight,
            userId: userId ?? undefined,
          })
        )
      }
    },
    [userId, capturedScreenSize?.width, capturedScreenSize?.height]
  )

  return {
    gaze,
    isConnected,
    connectionError,
    webcamFrame,
    calibrationPoint,
    calibrationComplete,
    sendCalibrationStart,
    sendCalibrationSamples,
    startCalibration: useCallback(() => {
      setCalibrationComplete(false)
      if (typeof window !== "undefined") {
        sendCalibrationStart(window.innerWidth, window.innerHeight)
      }
    }, [sendCalibrationStart]),
  }
}

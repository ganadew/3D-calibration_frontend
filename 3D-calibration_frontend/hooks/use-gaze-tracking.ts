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

export interface HeadPose {
  yaw: number
  pitch: number
  roll: number
}

/** 풀스크린(크롬 전체화면) 크기 - 캘리브레이션 시작 시 1회만 캡처하여 사용 */
export type CapturedScreenSize = { width: number; height: number } | null

export function useGazeTracking(userId: number | null = null, capturedScreenSize: CapturedScreenSize = null) {
  const [gaze, setGaze] = useState<GazePosition | null>(null)
  const [headPose, setHeadPose] = useState<HeadPose>({ yaw: 0, pitch: 0, roll: 0 })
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
          // mediapipe 백엔드에서 함께 내려주는 head pose (없으면 기존값 유지)
          const hy = typeof msg.head_yaw === "number" ? msg.head_yaw : null
          const hp = typeof msg.head_pitch === "number" ? msg.head_pitch : null
          const hr = typeof msg.head_roll === "number" ? msg.head_roll : null
          if (hy != null || hp != null || hr != null) {
            setHeadPose((prev) => ({
              yaw: hy ?? prev.yaw,
              pitch: hp ?? prev.pitch,
              roll: hr ?? prev.roll,
            }))
          }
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

  function toJpegDataUrlMaybe(base64OrDataUrl: string): string {
    const s = base64OrDataUrl.trim()
    if (s.startsWith("data:image/")) return s
    return `data:image/jpeg;base64,${s}`
  }

  async function computeLightingStats(frameBase64OrDataUrl: string): Promise<{ lightingLevel: number; lightingStd: number }> {
    // 출력 단위:
    // - lightingLevel: 0~255 (밝을수록 큼)
    // - lightingStd: 0~255 (프레임 내 밝기 분산)
    const dataUrl = toJpegDataUrlMaybe(frameBase64OrDataUrl)

    const img = new Image()
    // data URL에 대해서는 CORS 영향 없음
    img.decoding = "async"

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error("조도 계산용 이미지 디코딩 실패"))
      img.src = dataUrl
    })

    // 성능: 큰 프레임은 축소해서 샘플링 (정확도 손실 거의 없음)
    const maxW = 160
    const scale = img.width > maxW ? maxW / img.width : 1
    const w = Math.max(1, Math.round(img.width * scale))
    const h = Math.max(1, Math.round(img.height * scale))

    const canvas = document.createElement("canvas")
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    if (!ctx) return { lightingLevel: 0, lightingStd: 0 }

    ctx.drawImage(img, 0, 0, w, h)
    const { data } = ctx.getImageData(0, 0, w, h)

    let sum = 0
    let sumSq = 0
    let n = 0

    // 휘도(Y) ≈ 0.2126 R + 0.7152 G + 0.0722 B
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3]
      if (a === 0) continue
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const y = 0.2126 * r + 0.7152 * g + 0.0722 * b
      sum += y
      sumSq += y * y
      n++
    }

    if (n === 0) return { lightingLevel: 0, lightingStd: 0 }
    const mean = sum / n
    const variance = Math.max(0, sumSq / n - mean * mean)
    const std = Math.sqrt(variance)
    return { lightingLevel: mean, lightingStd: std }
  }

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
        ;(async () => {
          let lightingLevel = 0
          let lightingStd = 0
          try {
            if (webcamFrame) {
              const stats = await computeLightingStats(webcamFrame)
              lightingLevel = stats.lightingLevel
              lightingStd = stats.lightingStd
            }
          } catch {
            // 조도 계산 실패 시 0으로 저장
          }

          fetch("/api/calibration-samples", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              samples: samples.map((s) => ({
                ...s,
                headYaw: headPose.yaw,
                headPitch: headPose.pitch,
                headRoll: headPose.roll,
              })),
              userId,
              screenWidth,
              screenHeight,
              source,
              lightingLevel,
              lightingStd,
            }),
          }).catch((err) => console.error("calibration-samples API 오류:", err))
        })()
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
    [userId, capturedScreenSize?.width, capturedScreenSize?.height, webcamFrame, headPose.yaw, headPose.pitch, headPose.roll]
  )

  return {
    gaze,
    headPose,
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

"use client"

import { useCallback, useEffect, useRef, useState } from "react"

export type UseCameraOptions = {
  /** 전송 FPS (기본 30fps) */
  sendIntervalMs?: number
  /** JPEG 퀄리티 (0~1) */
  jpegQuality?: number
  /** 캔버스 샘플링 크기 (대역폭/성능 절약) */
  width?: number
  height?: number
}

export function useCamera(options: UseCameraOptions = {}) {
  const {
    sendIntervalMs = 33,
    jpegQuality = 0.7,
    width = 640,
    height = 480,
  } = options

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const sendTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)

  const [lastFrameDataUrl, setLastFrameDataUrl] = useState<string | null>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)

  const waitForVideoElement = useCallback(async () => {
    console.log("[useCamera] waitForVideoElement 진입")
    const startedAt = Date.now()
    while (!videoRef.current) {
      if (Date.now() - startedAt > 5000) throw new Error("videoRef가 아직 연결되지 않았습니다")
      await new Promise((r) => setTimeout(r, 50))
    }
    return videoRef.current
  }, [])

  const waitForVideoReady = useCallback(async (v: HTMLVideoElement) => {
    console.log("[useCamera] waitForVideoReady 진입")
    // 메타데이터 로딩/재생 준비까지 대기
    if (v.readyState >= 2) return
    await new Promise<void>((resolve) => {
      const onReady = () => {
        v.removeEventListener("loadeddata", onReady)
        v.removeEventListener("canplay", onReady)
        resolve()
      }
      v.addEventListener("loadeddata", onReady, { once: true })
      v.addEventListener("canplay", onReady, { once: true })
      // 일부 브라우저는 이벤트가 안 올 수 있으므로 타임아웃 fallback
      setTimeout(() => resolve(), 1500)
    })
  }, [])

  const startCamera = useCallback(async () => {
    console.log("[useCamera] startCamera 진입")
    if (streamRef.current) return
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      })
      streamRef.current = stream
      setStream(stream)
      setCameraError(null)
      console.log("[useCamera] getUserMedia 성공, stream 연결 완료")
    } catch (e) {
      console.error("[useCamera] getUserMedia 실패", e)
      setCameraError(e instanceof Error ? e.message : "카메라 권한/연결 오류")
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (sendTimerRef.current) {
      clearInterval(sendTimerRef.current)
      sendTimerRef.current = null
    }
    const stream = streamRef.current
    streamRef.current = null
    setStream(null)
    if (stream) {
      for (const t of stream.getTracks()) t.stop()
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }, [])

  const startSending = useCallback(
    async (ws: WebSocket) => {
      console.log("[useCamera] startSending 진입")
      await startCamera()
      const v = await waitForVideoElement()
      // stream 연결 effect가 반영될 시간을 주고, 준비 상태까지 대기
      await waitForVideoReady(v)
      if (!canvasRef.current) {
        const c = document.createElement("canvas")
        c.width = width
        c.height = height
        canvasRef.current = c
      }
      const canvas = canvasRef.current
      const ctx = canvas?.getContext("2d", { willReadFrequently: false })
      if (!canvas || !ctx) return

      if (sendTimerRef.current) return
      sendTimerRef.current = setInterval(() => {
        const v = videoRef.current
        if (!v) return
        if (ws.readyState !== WebSocket.OPEN) return
        if (v.readyState < 2) return // HAVE_CURRENT_DATA

        try {
          ctx.drawImage(v, 0, 0, canvas.width, canvas.height)
          const dataUrl = canvas.toDataURL("image/jpeg", jpegQuality)
          setLastFrameDataUrl(dataUrl)
          ws.send(JSON.stringify({ frame: dataUrl }))
        } catch (err) {
          console.error("[useCamera] 프레임 전송 오류", err)
        }
      }, sendIntervalMs)
    },
    [jpegQuality, sendIntervalMs, startCamera, waitForVideoElement, waitForVideoReady, width, height]
  )

  const stopSending = useCallback(() => {
    if (sendTimerRef.current) {
      clearInterval(sendTimerRef.current)
      sendTimerRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [stopCamera])

  useEffect(() => {
    const v = videoRef.current
    if (!v || !stream) return
    v.srcObject = stream
    // iOS/Safari 등에서 재생 트리거가 필요할 수 있어 명시적으로 호출
    v.play().catch(() => {})
  }, [stream])

  return {
    videoRef,
    startCamera,
    stopCamera,
    startSending,
    stopSending,
    lastFrameDataUrl,
    cameraError,
  }
}


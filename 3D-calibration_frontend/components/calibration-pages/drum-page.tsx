"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import DwellPieProgress from "@/components/dwell-pie-progress"
import NavigationButtons from "@/components/calibration/navigation-buttons"

interface DrumPageProps {
  gaze: { x: number; y: number } | null
  onSendSamples: (
    samples: { targetX: number; targetY: number; gazeX: number; gazeY: number }[],
    source: string
  ) => void
  onNext: () => void
  onPrevious: () => void
  progress: number
  /** 풀스크린 크기 캡처 (전체화면 전환 후 시작 시 호출) */
  onCaptureScreenSize?: (width: number, height: number) => void
}

type DrumTarget = {
  id: number
  label: string
  sound: string
  style: { top: number; left?: number; right?: number }
}

const DRUM_CONTAINER = { width: 600, height: 520 }

const DRUM_TARGETS: DrumTarget[] = [
  { id: 1, label: "1", sound: "crash", style: { top: 80, left: 75 } },
  { id: 2, label: "2", sound: "ride", style: { top: 87, left: 165 } },
  { id: 3, label: "3", sound: "tom-low", style: { top: 320, left: 133 } },
  { id: 4, label: "4", sound: "tom-mid", style: { top: 220, left: 222 } },
  { id: 5, label: "5", sound: "tom-high", style: { top: 240, right: 227 } },
  { id: 6, label: "6", sound: "kick", style: { top: 355, right: 308 } },
  { id: 7, label: "7", sound: "kick", style: { top: 355, right: 250 } },
  { id: 8, label: "8", sound: "hihat-open", style: { top: 144, right: 165 } },
  { id: 9, label: "9", sound: "hihat-close", style: { top: 150, right: 60 } },
  { id: 10, label: "10", sound: "snare", style: { top: 280, right: 145 } },
]

const SOUND_URLS: Record<string, string> = {
  crash:
    "https://raw.githubusercontent.com/ArunMichaelDsouza/javascript-30-course/master/src/01-javascript-drum-kit/sounds/crash.wav",
  ride:
    "https://raw.githubusercontent.com/ArunMichaelDsouza/javascript-30-course/master/src/01-javascript-drum-kit/sounds/ride.wav",
  "tom-low":
    "https://raw.githubusercontent.com/ArunMichaelDsouza/javascript-30-course/master/src/01-javascript-drum-kit/sounds/tom-low.wav",
  "tom-mid":
    "https://raw.githubusercontent.com/ArunMichaelDsouza/javascript-30-course/master/src/01-javascript-drum-kit/sounds/tom-mid.wav",
  "tom-high":
    "https://raw.githubusercontent.com/ArunMichaelDsouza/javascript-30-course/master/src/01-javascript-drum-kit/sounds/tom-high.wav",
  kick:
    "https://raw.githubusercontent.com/ArunMichaelDsouza/javascript-30-course/master/src/01-javascript-drum-kit/sounds/kick.wav",
  snare:
    "https://raw.githubusercontent.com/ArunMichaelDsouza/javascript-30-course/master/src/01-javascript-drum-kit/sounds/snare.wav",
  "hihat-open":
    "https://raw.githubusercontent.com/ArunMichaelDsouza/javascript-30-course/master/src/01-javascript-drum-kit/sounds/hihat-open.wav",
  "hihat-close":
    "https://raw.githubusercontent.com/ArunMichaelDsouza/javascript-30-course/master/src/01-javascript-drum-kit/sounds/hihat-close.wav",
}

const POINT_DURATION_MS = 7000
const GAZE_DWELL_MS = 1500
const BLUE_TARGET_RADIUS_PX = 44

/** 파란 원 중심(숫자 버튼 바로 위). 모든 타겟에 대해 동일한 규칙 사용 */
function getBlueCircleCenterPx(target: DrumTarget) {
  const centerX =
    target.style.left !== undefined
      ? target.style.left + 21
      : DRUM_CONTAINER.width - (target.style.right ?? 0) - 21
  const centerY = target.style.top - 50 // 버튼 바로 위
  return { x: centerX, y: centerY }
}

/** 파란 원 div의 position (70px 원, 컨테이너 기준 left/top) */
function getBlueCirclePosition(target: DrumTarget) {
  const { x, y } = getBlueCircleCenterPx(target)
  return { left: x - 35, top: y - 35 }
}

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

// SSR/클라이언트 첫 렌더 일치를 위해 고정 순서로 시작, 마운트 후에만 셔플
const INITIAL_ORDER = DRUM_TARGETS.map((t) => t.id - 1)

export default function DrumPage({
  gaze,
  onSendSamples,
  onNext,
  onPrevious,
  progress,
  onCaptureScreenSize,
}: DrumPageProps) {
  const [targetOrder, setTargetOrder] = useState<number[]>(INITIAL_ORDER)
  const [currentTargetIndex, setCurrentTargetIndex] = useState(0)
  const [hasStarted, setHasStarted] = useState(false)

  useEffect(() => {
    setTargetOrder(shuffle(DRUM_TARGETS.map((t) => t.id - 1)))
  }, [])
  const [isPlaying, setIsPlaying] = useState(false)
  const [hitTargets, setHitTargets] = useState<Set<number>>(new Set())
  const [playingKeys, setPlayingKeys] = useState<Set<string>>(new Set())
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({})

  const samplesRef = useRef<
    { targetX: number; targetY: number; gazeX: number; gazeY: number; targetId: number }[]
  >([])
  const dwellStartRef = useRef<number | null>(null)
  const lastSamplePushRef = useRef<number>(0)
  const SAMPLE_PUSH_INTERVAL_MS = 50  // 샘플 수집 스로틀 (렉 방지)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const advanceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [isGazeInsideBlue, setIsGazeInsideBlue] = useState(false)
  const drumContainerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    Object.entries(SOUND_URLS).forEach(([key, url]) => {
      const audio = new Audio(url)
      audio.preload = "auto"
      audioRefs.current[key] = audio
    })
  }, [])

  const playSound = useCallback((soundType: string, keyLabel: string) => {
    const audio = audioRefs.current[soundType]
    if (audio) {
      audio.currentTime = 0
      audio.play().catch(() => {})
    }

    setPlayingKeys((prev) => new Set([...prev, keyLabel]))
    setTimeout(() => {
      setPlayingKeys((prev) => {
        const next = new Set(prev)
        next.delete(keyLabel)
        return next
      })
    }, 100)
  }, [])

  const sendAndClearSamplesForTarget = useCallback(
    (targetId: number) => {
      const toSend = samplesRef.current
        .filter((s) => s.targetId === targetId)
        .map(({ targetX, targetY, gazeX, gazeY }) => ({ targetX, targetY, gazeX, gazeY }))
      if (toSend.length > 0) onSendSamples(toSend, "drum")
      samplesRef.current = samplesRef.current.filter((s) => s.targetId !== targetId)
    },
    [onSendSamples]
  )

  useEffect(() => {
    if (!isPlaying) return

    if (currentTargetIndex >= targetOrder.length) {
      setIsPlaying(false)
      setTimeout(() => onNext(), 1000)
      return
    }

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      setCurrentTargetIndex((prev) => prev + 1)
    }, POINT_DURATION_MS)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [currentTargetIndex, isPlaying, onNext, targetOrder.length])

  useEffect(() => {
    return () => {
      if (advanceTimeoutRef.current) clearTimeout(advanceTimeoutRef.current)
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleStart = useCallback(() => {
    if (typeof window !== "undefined") {
      onCaptureScreenSize?.(window.innerWidth, window.innerHeight)
    }
    setHasStarted(true)
    setIsPlaying(true)
  }, [onCaptureScreenSize])

  const handleTargetHit = useCallback(
    (target: DrumTarget) => {
      if (hitTargets.has(target.id)) return

      setHitTargets(new Set([target.id]))
      playSound(target.sound, target.label)
      sendAndClearSamplesForTarget(target.id)

      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
      if (advanceTimeoutRef.current) clearTimeout(advanceTimeoutRef.current)
      advanceTimeoutRef.current = setTimeout(() => {
        setCurrentTargetIndex((prev) => prev + 1)
      }, 150)
    },
    [hitTargets, playSound, sendAndClearSamplesForTarget]
  )

  const currentTarget =
    currentTargetIndex >= 0 && currentTargetIndex < targetOrder.length
      ? DRUM_TARGETS[targetOrder[currentTargetIndex]]
      : null

  useEffect(() => {
    setHitTargets(new Set())
    dwellStartRef.current = null
    setIsGazeInsideBlue(false)
    lastSamplePushRef.current = 0
  }, [currentTargetIndex])

  useEffect(() => {
    if (!isPlaying || !gaze || !currentTarget) return
    if (!drumContainerRef.current) return

    const { x: cxLocal, y: cyLocal } = getBlueCircleCenterPx(currentTarget)
    const rect = drumContainerRef.current.getBoundingClientRect()
    const targetCxPx = rect.left + cxLocal
    const targetCyPx = rect.top + cyLocal

    // 시선 좌표는 뷰포트 정규화(0~1)로 들어오므로 px로 변환
    const gazePxX = gaze.x * window.innerWidth
    const gazePxY = gaze.y * window.innerHeight

    const distPx = Math.sqrt((gazePxX - targetCxPx) ** 2 + (gazePxY - targetCyPx) ** 2)
    const now = Date.now()

    const isInside = distPx <= BLUE_TARGET_RADIUS_PX
    setIsGazeInsideBlue(isInside)

    if (isInside) {
      if (dwellStartRef.current === null) dwellStartRef.current = now
      if (now - dwellStartRef.current >= GAZE_DWELL_MS) {
        handleTargetHit(currentTarget)
        dwellStartRef.current = null
      }
    } else {
      dwellStartRef.current = null
    }
  }, [gaze?.x, gaze?.y, isPlaying, currentTarget, handleTargetHit])

  useEffect(() => {
    if (!isPlaying || !gaze || !currentTarget || !isGazeInsideBlue || !drumContainerRef.current) return
    const now = Date.now()
    if (now - lastSamplePushRef.current < SAMPLE_PUSH_INTERVAL_MS) return
    lastSamplePushRef.current = now
    const { x: cxLocal, y: cyLocal } = getBlueCircleCenterPx(currentTarget)
    const rect = drumContainerRef.current.getBoundingClientRect()
    const targetCxPx = rect.left + cxLocal
    const targetCyPx = rect.top + cyLocal
    const targetX = targetCxPx / window.innerWidth
    const targetY = targetCyPx / window.innerHeight
    samplesRef.current.push({
      targetId: currentTarget.id,
      targetX,
      targetY,
      gazeX: gaze.x,
      gazeY: gaze.y,
    })
  }, [gaze?.x, gaze?.y, isPlaying, currentTarget, isGazeInsideBlue])

  const getKeyStyle = (target: DrumTarget) => {
    const baseStyle: React.CSSProperties = {
      position: "absolute",
      background: "#eaeaea",
      fontSize: "1.5em",
      height: 42,
      width: 42,
      textAlign: "center",
      borderRadius: 4,
      border: "3px solid #aaa",
      color: "#444",
      boxShadow: "1px 1px 1px rgba(0,0,0,.65)",
      zIndex: 2,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: "bold",
      transition: "all ease-in-out .042s",
      userSelect: "none",
    }

    if (playingKeys.has(target.label)) baseStyle.transform = "scale(1.12)"
    return { ...baseStyle, ...target.style }
  }

  if (!hasStarted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <h1 className="text-4xl font-bold text-black mb-4">드럼 연주</h1>
        <p className="text-xl text-gray-600 mb-2">캘리브레이션을 위해 크롬 전체화면(F11)으로 전환해주세요.</p>
        <p className="text-sm text-gray-500 mb-8">전체화면 전환 후 아래 버튼을 시선으로 바라보거나 클릭하면 화면 크기가 기록됩니다.</p>
        <DwellPieProgress
          gaze={gaze}
          size={120}
          duration={2000}
          onDwellComplete={handleStart}
        >
          <button
            type="button"
            onClick={handleStart}
            className="relative px-12 py-4 text-xl font-bold text-white bg-[#0566FF] rounded-xl hover:bg-[#0450cc] transition-colors"
          >
            시작하기
          </button>
        </DwellPieProgress>
        <NavigationButtons
          gaze={gaze}
          onNext={() => {}}
          onPrevious={onPrevious}
          progress={progress}
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-white">
      <div className="absolute top-6 left-8 z-10">
        <h1 className="text-4xl font-bold text-black">드럼 연주</h1>
        <p className="text-xl text-gray-600 mt-2">파란 원을 따라 연주하세요!</p>
      </div>

      <div className="relative w-full h-screen flex items-center justify-center">
        <div
          ref={drumContainerRef}
          className="relative"
          style={{ width: DRUM_CONTAINER.width, height: DRUM_CONTAINER.height }}
        >
          <img
            src="https://raw.githubusercontent.com/ArunMichaelDsouza/javascript-30-course/master/src/01-javascript-drum-kit/img/crash.png"
            alt="Crash cymbal"
            style={{
              position: "absolute",
              top: 114,
              left: 80,
              transform: "rotate(-7.2deg) scale(1.5)",
              transition: "all ease-in-out .042s",
            }}
          />
          <img
            src="https://raw.githubusercontent.com/ArunMichaelDsouza/javascript-30-course/master/src/01-javascript-drum-kit/img/hihat-top.png"
            alt="Hi Hat cymbal"
            style={{
              position: "absolute",
              top: 166,
              right: 71,
              transform: "scale(1.35)",
              zIndex: 0,
              transition: "all ease-in-out .042s",
            }}
          />
          <img
            src="https://raw.githubusercontent.com/ArunMichaelDsouza/javascript-30-course/master/src/01-javascript-drum-kit/img/drum-kit.png"
            alt="Drum Kit"
            style={{ width: "100%", height: DRUM_CONTAINER.height, position: "relative" }}
          />

          {DRUM_TARGETS.map((target) => (
            <div key={target.id} style={getKeyStyle(target)}>
              {target.label}
            </div>
          ))}

          {/* 파란 원: 숫자 버튼 바로 위. 시선이 들어가면 안쪽이 초록색, 2초 유지 시 인식 완료 */}
          {isPlaying && currentTarget && (
            <div
              className="rounded-full border-4 border-[#0566FF] cursor-pointer"
              style={{
                position: "absolute",
                width: 70,
                height: 70,
                ...getBlueCirclePosition(currentTarget),
                boxShadow: "0 0 30px rgba(5, 102, 255, 0.6)",
                zIndex: 30,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: isGazeInsideBlue ? "rgba(34, 197, 94, 0.4)" : "rgba(5, 102, 255, 0.2)",
              }}
              onMouseEnter={() => handleTargetHit(currentTarget)}
            >
              <div className="absolute inset-0 rounded-full border-2 border-[#0566FF] animate-ping opacity-60" />
              {isGazeInsideBlue ? (
                <div className="absolute inset-2 rounded-full bg-green-500/70" />
              ) : (
                <div className="absolute inset-2 rounded-full bg-[#0566FF]/30" />
              )}
            </div>
          )}

          {Array.from(hitTargets).map((targetId) => {
            const target = DRUM_TARGETS.find((t) => t.id === targetId)
            if (!target) return null
            if (currentTarget && currentTarget.id > targetId) return null
            return (
              <div
                key={targetId}
                className="rounded-full bg-green-500/30 border-2 border-green-500"
                style={{
                  position: "absolute",
                  width: 70,
                  height: 70,
                  ...getBlueCirclePosition(target),
                  zIndex: 20,
                }}
              />
            )
          })}
        </div>
      </div>

      <NavigationButtons
        gaze={gaze}
        onNext={onNext}
        onPrevious={onPrevious}
        progress={progress}
      />
    </div>
  )
}


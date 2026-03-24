"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import {
  CHOSEONG,
  processConsonant,
  processVowel,
  commitState,
  initialIMEState,
  resolveVowelStrokes,
  hasVowelStrokeContinuation,
  type IMEState,
  type VowelStroke,
} from "@/lib/korean-ime"
import DwellPieProgress from "@/components/dwell-pie-progress"

// Consonant grid layout matching image 2
const CONSONANT_ROWS = [
  ["ㄲ", "ㄹ", "ㄸ"],
  ["ㅋ", "ㄱ", "ㄴ", "ㄷ", "ㅌ"],
  ["ㅎ", "ㅇ", null, "ㅁ"],
  ["ㅊ", "ㅈ", "ㅅ", "ㅂ", "ㅍ"],
  ["ㅉ", "ㅆ", "ㅃ"],
]

const NUMBER_ROWS = [
  ["1", "2", "3", "4", "5"],
  ["6", "7", "8", "9", "0"],
]

// Punctuation marks
const PUNCTUATION_ROW = [":", "@", "#", "*", "&", "~", "%", "-", "+", "=", "\\", "/", ".", ",", "?", "!"]

// Vowel helpers for 천지인 style
type VowelHelper = { label: string; stroke: VowelStroke; position: "top" | "bottom" | "left" | "right" }
const VOWEL_HELPERS: VowelHelper[] = [
  { label: "\u2015", stroke: "h", position: "top" },       // ㅡ horizontal
  { label: "\uFF5C", stroke: "v", position: "bottom" },   // ㅣ vertical
  { label: "\u00B7", stroke: "below_h", position: "left" },   // 아래하
  { label: "\u00B7\u00B7", stroke: "below_h2", position: "right" }, // 이중 아래하
]

interface KoreanKeyboardProps {
  typedText: string
  setTypedText: React.Dispatch<React.SetStateAction<string>>
  onSwitchLanguage?: () => void
  onComposingChange?: (composing: string) => void
  gaze?: { x: number; y: number } | null
  /** dwell 완료 시 캘리브레이션 샘플 전송 (target, gaze) */
  onSendSample?: (targetX: number, targetY: number, gazeX: number, gazeY: number) => void
}

export default function KoreanKeyboard({ typedText, setTypedText, onSwitchLanguage, onComposingChange, gaze, onSendSample }: KoreanKeyboardProps) {
  const [composing, setComposing] = useState("")
  const [imeState, setImeState] = useState<IMEState>(initialIMEState())
  const [activeDwellId, setActiveDwellId] = useState<string | null>(null)

  // Vowel helper state
  const [activeConsonantKey, setActiveConsonantKey] = useState<string | null>(null)
  const [activeKeyPos, setActiveKeyPos] = useState<{ x: number; y: number } | null>(null)
  const [vowelStrokes, setVowelStrokes] = useState<VowelStroke[]>([])

  const consonantGridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    onComposingChange?.(composing)
  }, [composing, onComposingChange])

  // Process a consonant input
  const handleConsonant = useCallback((c: string, keyElement?: HTMLElement) => {
    // If vowel helpers are active, commit any pending vowel first
    if (activeConsonantKey && vowelStrokes.length > 0) {
      const resolved = resolveVowelStrokes(vowelStrokes)
      if (resolved) {
        const result = processVowel(imeState, resolved)
        setComposing(result.composing)
        setImeState(result.state)
        // Now process the new consonant
        const result2 = processConsonant(result.state, c)
        setTypedText((prev) => prev + result.committed + result2.committed)
        setComposing(result2.composing)
        setImeState(result2.state)
        setVowelStrokes([])
        setActiveConsonantKey(c)
        if (keyElement) {
          const rect = keyElement.getBoundingClientRect()
          setActiveKeyPos({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
        }
        return
      }
    }

    const result = processConsonant(imeState, c)
    setTypedText((prev) => prev + result.committed)
    setComposing(result.composing)
    setImeState(result.state)

    // Show vowel helpers around this key
    setActiveConsonantKey(c)
    setVowelStrokes([])
    if (keyElement) {
      const rect = keyElement.getBoundingClientRect()
      setActiveKeyPos({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
    }
  }, [imeState, setTypedText, activeConsonantKey, vowelStrokes])

  // Process a vowel stroke from helper
  const handleVowelStroke = useCallback((stroke: VowelStroke) => {
    const newStrokes = [...vowelStrokes, stroke]
    setVowelStrokes(newStrokes)

    const resolved = resolveVowelStrokes(newStrokes)
    const hasContinuation = hasVowelStrokeContinuation(newStrokes)
    if (resolved && !hasContinuation) {
      const result = processVowel(imeState, resolved)
      setTypedText((prev) => prev + result.committed)
      setComposing(result.composing)
      setImeState(result.state)
      setVowelStrokes([])
      setActiveConsonantKey(null)
      setActiveKeyPos(null)
    }
  }, [vowelStrokes, imeState, setTypedText])

  // Direct vowel input (from vowel panel)
  const handleDirectVowel = useCallback((v: string) => {
    if (activeConsonantKey) {
      setActiveConsonantKey(null)
      setActiveKeyPos(null)
      setVowelStrokes([])
    }
    const result = processVowel(imeState, v)
    setTypedText((prev) => prev + result.committed)
    setComposing(result.composing)
    setImeState(result.state)
  }, [imeState, activeConsonantKey, setTypedText])

  // Number / special char input
  const handleChar = useCallback((c: string) => {
    const committed = commitState(imeState)
    setTypedText((prev) => prev + committed + c)
    setComposing("")
    setImeState(initialIMEState())
    setActiveConsonantKey(null)
    setActiveKeyPos(null)
    setVowelStrokes([])
  }, [imeState, setTypedText])

  // Backspace
  const handleDelete = useCallback(() => {
    if (composing.length > 0) {
      setComposing("")
      setImeState(initialIMEState())
      setActiveConsonantKey(null)
      setActiveKeyPos(null)
      setVowelStrokes([])
    } else {
      setTypedText((prev) => (prev.length > 0 ? prev.slice(0, -1) : prev))
    }
  }, [composing, setTypedText])

  // Space
  const handleSpace = useCallback(() => {
    const committed = commitState(imeState)
    setTypedText((prev) => prev + committed + " ")
    setComposing("")
    setImeState(initialIMEState())
    setActiveConsonantKey(null)
    setActiveKeyPos(null)
    setVowelStrokes([])
  }, [imeState, setTypedText])

  // Enter
  const handleEnter = useCallback(() => {
    const committed = commitState(imeState)
    setTypedText((prev) => prev + committed + "\n")
    setComposing("")
    setImeState(initialIMEState())
    setActiveConsonantKey(null)
    setActiveKeyPos(null)
    setVowelStrokes([])
  }, [imeState, setTypedText])

  const handleCloseVowelHelpers = useCallback(() => {
    if (vowelStrokes.length > 0) {
      const resolved = resolveVowelStrokes(vowelStrokes)
      if (resolved) {
        const result = processVowel(imeState, resolved)
        setTypedText((prev) => prev + result.committed)
        setComposing(result.composing)
        setImeState(result.state)
      }
    }
    setActiveConsonantKey(null)
    setActiveKeyPos(null)
    setVowelStrokes([])
  }, [vowelStrokes, imeState, setTypedText])

  const isDwellBlocked = useCallback((id: string) => {
    if (activeDwellId !== null && activeDwellId !== id) return true
    if (!activeConsonantKey) return false
    if (id === `consonant-${activeConsonantKey}`) return false
    if (id.startsWith("consonant-")) return true
    if (id.startsWith("vowel-helper-") || id === "vowel-close-x") return false
    return false
  }, [activeDwellId, activeConsonantKey])

  const dwellProps = (id: string) => ({
    id,
    gaze,
    blocked: isDwellBlocked(id),
    onDwellActive: (x: string) => setActiveDwellId(x),
    onDwellInactive: (x: string) => setActiveDwellId((prev) => (prev === x ? null : prev)),
    onDwellCompleteWithRect:
      onSendSample && gaze
        ? (rect: DOMRect) => {
            const targetX = (rect.left + rect.width / 2) / window.innerWidth
            const targetY = (rect.top + rect.height / 2) / window.innerHeight
            onSendSample(targetX, targetY, gaze.x, gaze.y)
          }
        : undefined,
  })


  return (
    <div className="relative bg-[#f0f2f5] rounded-2xl shadow-2xl p-6 flex gap-6 overflow-visible" style={{ minWidth: 820 }}>
      {/* LEFT: Consonant Grid - overflow-visible so 사방+x extends beyond */}
      <div className="flex flex-col items-center gap-2.5 pt-6 overflow-visible" ref={consonantGridRef}>
        {CONSONANT_ROWS.map((row, ri) => (
          <div key={ri} className="flex gap-2.5 justify-center">
            {row.map((key, ki) => {
              if (key === null) {
                return <div key={ki} className="w-[90px] h-[90px]" />
              }
              const isActive = activeConsonantKey === key
              const dwellId = `consonant-${key}`
              return (
                <div key={ki} className="relative overflow-visible">
                  <DwellPieProgress
                    {...dwellProps(dwellId)}
                    size={90}
                    duration={1500}
                    onDwellComplete={() => {
                      const el = consonantGridRef.current?.querySelector(`[data-key="${key}"]`) as HTMLElement | undefined
                      handleConsonant(key, el || undefined)
                    }}
                  >
                    <button
                      data-key={key}
                      className={`w-[90px] h-[90px] rounded-xl font-bold text-[28px] flex items-center justify-center transition-all
                        ${isActive
                          ? "bg-[#0566FF] text-[#ffffff] shadow-md"
                          : "bg-[#ffffff] text-[#1a1a1a] shadow-sm hover:bg-[#e8f0ff]"
                        }`}
                    >
                      {key}
                    </button>
                  </DwellPieProgress>

                  {/* Vowel helpers around active consonant */}
                  {isActive && activeKeyPos && (
                    <VowelHelperOverlay
                      gaze={gaze}
                      onStroke={handleVowelStroke}
                      onClose={handleCloseVowelHelpers}
                      strokes={vowelStrokes}
                      activeDwellId={activeDwellId}
                      setActiveDwellId={setActiveDwellId}
                      onSendSample={onSendSample}
                    />
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {/* RIGHT: Numbers + Controls + Vowels */}
      <div className="flex flex-col gap-4 pt-6 flex-1">
        {/* Top row: Han/Eng toggle + Numbers */}
        <div className="flex flex-col gap-2 items-center">
          <div className="flex gap-2 items-center">
            <DwellPieProgress {...dwellProps("haneng")} size={54} duration={1500} onDwellComplete={() => onSwitchLanguage?.()}>
              <button className="w-[54px] h-[54px] rounded-lg bg-[#0566FF] text-[#ffffff] text-[14px] font-bold flex items-center justify-center shadow-sm hover:bg-[#0450cc]">
                {"한영"}
              </button>
            </DwellPieProgress>
            {NUMBER_ROWS[0].map((n) => (
              <DwellPieProgress {...dwellProps(`num-${n}`)} key={n} size={54} duration={1500} onDwellComplete={() => handleChar(n)}>
                <button className="w-[54px] h-[54px] rounded-lg bg-[#ffffff] text-[#1a1a1a] text-[22px] font-semibold flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]">
                  {n}
                </button>
              </DwellPieProgress>
            ))}
          </div>
          <div className="flex gap-2 justify-center">
            {NUMBER_ROWS[1].map((n) => (
              <DwellPieProgress {...dwellProps(`num-${n}`)} key={n} size={54} duration={1500} onDwellComplete={() => handleChar(n)}>
                <button className="w-[54px] h-[54px] rounded-lg bg-[#ffffff] text-[#1a1a1a] text-[22px] font-semibold flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]">
                  {n}
                </button>
              </DwellPieProgress>
            ))}
          </div>
        </div>

        {/* Del + Enter + Space */}
        <div className="flex gap-2 justify-center">
          <DwellPieProgress {...dwellProps("del")} size={50} duration={1500} onDwellComplete={handleDelete}>
            <button className="w-[80px] h-[56px] rounded-lg bg-[#ef4444] text-[#ffffff] text-[14px] font-bold flex items-center justify-center shadow-sm hover:bg-[#dc2626]">
              Del
            </button>
          </DwellPieProgress>
          <DwellPieProgress {...dwellProps("enter")} size={50} duration={1500} onDwellComplete={handleEnter}>
            <button className="w-[80px] h-[56px] rounded-lg bg-[#0566FF] text-[#ffffff] text-[14px] font-bold flex items-center justify-center shadow-sm hover:bg-[#0450cc]">
              Enter
            </button>
          </DwellPieProgress>
          <DwellPieProgress {...dwellProps("space")} size={50} duration={1500} onDwellComplete={handleSpace}>
            <button className="w-[80px] h-[56px] rounded-lg bg-[#ffffff] text-[#9ca3af] text-[14px] font-medium flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]">
              스페이스
            </button>
          </DwellPieProgress>
        </div>

        {/* Punctuation row */}
        <div className="flex gap-2 flex-wrap justify-center">
          {PUNCTUATION_ROW.map((p) => (
            <DwellPieProgress {...dwellProps(`punct-${p}`)} key={p} size={44} duration={1500} onDwellComplete={() => handleChar(p)}>
              <button className="w-[44px] h-[44px] rounded-md bg-[#e5e7eb] text-[#1a1a1a] text-[16px] font-medium flex items-center justify-center shadow-sm hover:bg-[#d1d5db]">
                {p}
              </button>
            </DwellPieProgress>
          ))}
        </div>

        {/* Vowel keys */}
        <div className="flex flex-col gap-2">
          <div className="flex gap-2 justify-center">
            {["ㅏ","ㅓ","ㅗ","ㅜ","ㅡ"].map((v) => (
              <DwellPieProgress {...dwellProps(`vowel-${v}`)} key={v} size={60} duration={1500} onDwellComplete={() => handleDirectVowel(v)}>
                <button className="w-[60px] h-[60px] rounded-lg bg-[#ffffff] text-[#1a1a1a] text-[24px] font-semibold flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]">
                  {v}
                </button>
              </DwellPieProgress>
            ))}
          </div>
          <div className="flex gap-2 justify-center">
            {["ㅑ","ㅕ","ㅛ","ㅠ","ㅣ"].map((v) => (
              <DwellPieProgress {...dwellProps(`vowel-${v}`)} key={v} size={60} duration={1500} onDwellComplete={() => handleDirectVowel(v)}>
                <button className="w-[60px] h-[60px] rounded-lg bg-[#ffffff] text-[#1a1a1a] text-[24px] font-semibold flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]">
                  {v}
                </button>
              </DwellPieProgress>
            ))}
          </div>
          <div className="flex gap-2 justify-center">
            {["ㅐ","ㅔ","ㅘ","ㅙ","ㅢ"].map((v) => (
              <DwellPieProgress {...dwellProps(`vowel-${v}`)} key={v} size={60} duration={1500} onDwellComplete={() => handleDirectVowel(v)}>
                <button className="w-[60px] h-[60px] rounded-lg bg-[#ffffff] text-[#1a1a1a] text-[22px] font-semibold flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]">
                  {v}
                </button>
              </DwellPieProgress>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Vowel helper overlay – 4 circles around the active consonant key
 * ㅡ(top) 위에 X 버튼으로 사방 닫기
 */
function VowelHelperOverlay({
  gaze,
  onStroke,
  onClose,
  strokes,
  activeDwellId,
  setActiveDwellId,
  onSendSample,
}: {
  gaze?: { x: number; y: number } | null
  onStroke: (s: VowelStroke) => void
  onClose: () => void
  strokes: VowelStroke[]
  activeDwellId: string | null
  setActiveDwellId: (value: string | null | ((prev: string | null) => string | null)) => void
  onSendSample?: (targetX: number, targetY: number, gazeX: number, gazeY: number) => void
}) {
  const positions: Record<string, { top: string; left: string; transform: string }> = {
    top:    { top: "-72px", left: "50%", transform: "translateX(-50%)" },
    bottom: { top: "calc(100% + 16px)", left: "50%", transform: "translateX(-50%)" },
    left:   { top: "50%", left: "-72px", transform: "translateY(-50%)" },
    right:  { top: "50%", left: "calc(100% + 16px)", transform: "translateY(-50%)" },
  }

  const dwellProps = (id: string) => ({
    id,
    gaze,
    blocked: activeDwellId !== null && activeDwellId !== id,
    onDwellActive: (x: string) => setActiveDwellId(x),
    onDwellInactive: (x: string) => setActiveDwellId((prev) => (prev === x ? null : prev)),
    onDwellCompleteWithRect:
      onSendSample && gaze
        ? (rect: DOMRect) => {
            const targetX = (rect.left + rect.width / 2) / window.innerWidth
            const targetY = (rect.top + rect.height / 2) / window.innerHeight
            onSendSample(targetX, targetY, gaze.x, gaze.y)
          }
        : undefined,
  })

  return (
    <>
      {/* X 버튼 - ㅡ 위에 배치, 시선 dwell 시 빨간 프로그레스로 사방 닫기 */}
      <div
        className="absolute z-30"
        style={{ top: "-150px", left: "50%", transform: "translateX(-50%)" }}
      >
        <DwellPieProgress
          {...dwellProps("vowel-close-x")}
          size={56}
          duration={1500}
          color="#ef4444"
          onDwellComplete={onClose}
        >
          <button
            onClick={onClose}
            className="w-[56px] h-[56px] rounded-full bg-[#9ca3af] text-white text-[22px] font-bold flex items-center justify-center hover:bg-[#6b7280] shadow-md cursor-pointer border-2 border-white"
            aria-label="사방 닫기"
          >
            ×
          </button>
        </DwellPieProgress>
      </div>
      {VOWEL_HELPERS.map((helper) => {
        const pos = positions[helper.position]
        const isUsed = strokes.includes(helper.stroke)
        const dwellId = `vowel-helper-${helper.position}`
        return (
          <div
            key={helper.position}
            className="absolute z-20"
            style={{ top: pos.top, left: pos.left, transform: pos.transform }}
          >
            <DwellPieProgress
              {...dwellProps(dwellId)}
              size={56}
              duration={1500}
              onDwellComplete={() => onStroke(helper.stroke)}
            >
              <button
                className={`w-[56px] h-[56px] rounded-full border-2 border-dashed flex items-center justify-center text-[22px] font-bold transition-all
                  ${isUsed
                    ? "border-[#0566FF] bg-[#e8f0ff] text-[#0566FF]"
                    : "border-[#9ca3af] bg-[#ffffff] text-[#1a1a1a] hover:border-[#0566FF]"
                  }`}
              >
                {helper.label}
              </button>
            </DwellPieProgress>
          </div>
        )
      })}
    </>
  )
}

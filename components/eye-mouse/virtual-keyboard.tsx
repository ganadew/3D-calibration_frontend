"use client"

import { useState, useCallback, useRef } from "react"
import {
  processConsonant,
  processVowel,
  commitState,
  initialIMEState,
  resolveVowelStrokes,
  hasVowelStrokeContinuation,
  type IMEState,
  type VowelStroke,
} from "@/lib/korean-ime"
import DwellPieProgress from "./dwell-pie-progress"

// Consonant grid — 캘리브레이션 프론트와 동일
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

const PUNCTUATION_ROW = [":", "@", "#", "*", "&", "~", "%", "-", "+", "=", "\\", "/", ".", ",", "?", "!"]

type VowelHelper = { label: string; stroke: VowelStroke; position: "top" | "bottom" | "left" | "right" }
const VOWEL_HELPERS: VowelHelper[] = [
  { label: "\u2015", stroke: "h", position: "top" },
  { label: "\uFF5C", stroke: "v", position: "bottom" },
  { label: "\u00B7", stroke: "below_h", position: "left" },
  { label: "\u00B7\u00B7", stroke: "below_h2", position: "right" },
]

interface VirtualKeyboardProps {
  onClose: () => void
  onSwitchLanguage?: () => void
}

export default function VirtualKeyboard({ onClose, onSwitchLanguage }: VirtualKeyboardProps) {
  const [typedText, setTypedText] = useState("")
  const [composing, setComposing] = useState("")
  const [imeState, setImeState] = useState<IMEState>(initialIMEState())

  const [activeConsonantKey, setActiveConsonantKey] = useState<string | null>(null)
  const [activeKeyPos, setActiveKeyPos] = useState<{ x: number; y: number } | null>(null)
  const [vowelStrokes, setVowelStrokes] = useState<VowelStroke[]>([])

  const consonantGridRef = useRef<HTMLDivElement>(null)

  const handleConsonant = useCallback(
    (c: string, keyElement?: HTMLElement) => {
      if (activeConsonantKey && vowelStrokes.length > 0) {
        const resolved = resolveVowelStrokes(vowelStrokes)
        if (resolved) {
          const result = processVowel(imeState, resolved)
          setComposing(result.composing)
          setImeState(result.state)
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

      setActiveConsonantKey(c)
      setVowelStrokes([])
      if (keyElement) {
        const rect = keyElement.getBoundingClientRect()
        setActiveKeyPos({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
      }
    },
    [imeState, activeConsonantKey, vowelStrokes]
  )

  const handleVowelStroke = useCallback(
    (stroke: VowelStroke) => {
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
    },
    [vowelStrokes, imeState]
  )

  const handleDirectVowel = useCallback(
    (v: string) => {
      if (activeConsonantKey) {
        setActiveConsonantKey(null)
        setActiveKeyPos(null)
        setVowelStrokes([])
      }
      const result = processVowel(imeState, v)
      setTypedText((prev) => prev + result.committed)
      setComposing(result.composing)
      setImeState(result.state)
    },
    [imeState, activeConsonantKey]
  )

  const handleChar = useCallback(
    (c: string) => {
      const committed = commitState(imeState)
      setTypedText((prev) => prev + committed + c)
      setComposing("")
      setImeState(initialIMEState())
      setActiveConsonantKey(null)
      setActiveKeyPos(null)
      setVowelStrokes([])
    },
    [imeState]
  )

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
  }, [composing])

  const handleSpace = useCallback(() => {
    const committed = commitState(imeState)
    setTypedText((prev) => prev + committed + " ")
    setComposing("")
    setImeState(initialIMEState())
    setActiveConsonantKey(null)
    setActiveKeyPos(null)
    setVowelStrokes([])
  }, [imeState])

  const handleEnter = useCallback(() => {
    const committed = commitState(imeState)
    setTypedText((prev) => prev + committed + "\n")
    setComposing("")
    setImeState(initialIMEState())
    setActiveConsonantKey(null)
    setActiveKeyPos(null)
    setVowelStrokes([])
  }, [imeState])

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
  }, [vowelStrokes, imeState])

  const handleClose = useCallback(() => {
    const committed = commitState(imeState)
    if (committed) setTypedText((prev) => prev + committed)
    setComposing("")
    setImeState(initialIMEState())
    setActiveConsonantKey(null)
    setActiveKeyPos(null)
    setVowelStrokes([])
    onClose()
  }, [imeState, onClose])

  const displayText = typedText + composing

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#000000]/40 backdrop-blur-sm">
      <div
        className="relative bg-[#f0f2f5] rounded-2xl shadow-2xl p-6 flex flex-col gap-4 overflow-visible"
        style={{ minWidth: 820 }}
      >
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-3 left-3 z-10 text-[13px] font-medium text-[#0566FF] hover:text-[#0450cc] flex items-center gap-1 cursor-pointer"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          나가기
        </button>

        <div className="mt-8 w-full max-w-[760px] mx-auto">
          <div className="bg-[#ffffff] rounded-lg border border-[#d1d5db] p-3 min-h-[72px] max-h-[100px] overflow-auto shadow-inner">
            <p className="text-[15px] text-[#1a1a1a] font-medium whitespace-pre-wrap break-all leading-relaxed">
              {displayText || <span className="text-[#9ca3af]">여기에 입력됩니다...</span>}
              <span className="inline-block w-[2px] h-[16px] bg-[#0566FF] animate-pulse ml-[1px] align-text-bottom" />
            </p>
          </div>
        </div>

        <div className="relative flex gap-6 overflow-visible">
          <div className="flex flex-col items-center gap-2.5 pt-1 overflow-visible" ref={consonantGridRef}>
            {CONSONANT_ROWS.map((row, ri) => (
              <div key={ri} className="flex gap-2.5 justify-center">
                {row.map((key, ki) => {
                  if (key === null) {
                    return <div key={ki} className="w-[90px] h-[90px]" />
                  }
                  const isActive = activeConsonantKey === key
                  return (
                    <div key={ki} className="relative overflow-visible">
                      <DwellPieProgress
                        size={90}
                        duration={1500}
                        onDwellComplete={() => {
                          const el = consonantGridRef.current?.querySelector(`[data-key="${key}"]`) as
                            | HTMLElement
                            | undefined
                          handleConsonant(key, el || undefined)
                        }}
                      >
                        <button
                          type="button"
                          data-key={key}
                          className={`w-[90px] h-[90px] rounded-xl font-bold text-[28px] flex items-center justify-center transition-all
                          ${isActive ? "bg-[#0566FF] text-[#ffffff] shadow-md" : "bg-[#ffffff] text-[#1a1a1a] shadow-sm hover:bg-[#e8f0ff]"}`}
                        >
                          {key}
                        </button>
                      </DwellPieProgress>

                      {isActive && activeKeyPos && (
                        <VowelHelperOverlay
                          onStroke={handleVowelStroke}
                          onClose={handleCloseVowelHelpers}
                          strokes={vowelStrokes}
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-4 pt-1 flex-1 min-w-0">
            <div className="flex flex-col gap-2 items-center">
              <div className="flex gap-2 items-center flex-wrap justify-center">
                <DwellPieProgress size={54} duration={1500} onDwellComplete={() => onSwitchLanguage?.()}>
                  <button
                    type="button"
                    className="w-[54px] h-[54px] rounded-lg bg-[#0566FF] text-[#ffffff] text-[14px] font-bold flex items-center justify-center shadow-sm hover:bg-[#0450cc]"
                  >
                    한영
                  </button>
                </DwellPieProgress>
                {NUMBER_ROWS[0].map((n) => (
                  <DwellPieProgress key={n} size={54} duration={1500} onDwellComplete={() => handleChar(n)}>
                    <button
                      type="button"
                      className="w-[54px] h-[54px] rounded-lg bg-[#ffffff] text-[#1a1a1a] text-[22px] font-semibold flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]"
                    >
                      {n}
                    </button>
                  </DwellPieProgress>
                ))}
              </div>
              <div className="flex gap-2 justify-center flex-wrap">
                {NUMBER_ROWS[1].map((n) => (
                  <DwellPieProgress key={`r2-${n}`} size={54} duration={1500} onDwellComplete={() => handleChar(n)}>
                    <button
                      type="button"
                      className="w-[54px] h-[54px] rounded-lg bg-[#ffffff] text-[#1a1a1a] text-[22px] font-semibold flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]"
                    >
                      {n}
                    </button>
                  </DwellPieProgress>
                ))}
              </div>
            </div>

            <div className="flex gap-2 justify-center flex-wrap">
              <DwellPieProgress size={50} duration={1500} onDwellComplete={handleDelete}>
                <button
                  type="button"
                  className="w-[80px] h-[56px] rounded-lg bg-[#ef4444] text-[#ffffff] text-[14px] font-bold flex items-center justify-center shadow-sm hover:bg-[#dc2626]"
                >
                  Del
                </button>
              </DwellPieProgress>
              <DwellPieProgress size={50} duration={1500} onDwellComplete={handleEnter}>
                <button
                  type="button"
                  className="w-[80px] h-[56px] rounded-lg bg-[#0566FF] text-[#ffffff] text-[14px] font-bold flex items-center justify-center shadow-sm hover:bg-[#0450cc]"
                >
                  Enter
                </button>
              </DwellPieProgress>
              <DwellPieProgress size={50} duration={1500} onDwellComplete={handleSpace}>
                <button
                  type="button"
                  className="w-[80px] h-[56px] rounded-lg bg-[#ffffff] text-[#9ca3af] text-[14px] font-medium flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]"
                >
                  스페이스
                </button>
              </DwellPieProgress>
            </div>

            <div className="flex gap-2 flex-wrap justify-center">
              {PUNCTUATION_ROW.map((p) => (
                <DwellPieProgress key={p} size={44} duration={1500} onDwellComplete={() => handleChar(p)}>
                  <button
                    type="button"
                    className="w-[44px] h-[44px] rounded-md bg-[#e5e7eb] text-[#1a1a1a] text-[16px] font-medium flex items-center justify-center shadow-sm hover:bg-[#d1d5db]"
                  >
                    {p}
                  </button>
                </DwellPieProgress>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex gap-2 justify-center flex-wrap">
                {["ㅏ", "ㅓ", "ㅗ", "ㅜ", "ㅡ"].map((v) => (
                  <DwellPieProgress key={v} size={60} duration={1500} onDwellComplete={() => handleDirectVowel(v)}>
                    <button
                      type="button"
                      className="w-[60px] h-[60px] rounded-lg bg-[#ffffff] text-[#1a1a1a] text-[24px] font-semibold flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]"
                    >
                      {v}
                    </button>
                  </DwellPieProgress>
                ))}
              </div>
              <div className="flex gap-2 justify-center flex-wrap">
                {["ㅑ", "ㅕ", "ㅛ", "ㅠ", "ㅣ"].map((v) => (
                  <DwellPieProgress key={v} size={60} duration={1500} onDwellComplete={() => handleDirectVowel(v)}>
                    <button
                      type="button"
                      className="w-[60px] h-[60px] rounded-lg bg-[#ffffff] text-[#1a1a1a] text-[24px] font-semibold flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]"
                    >
                      {v}
                    </button>
                  </DwellPieProgress>
                ))}
              </div>
              <div className="flex gap-2 justify-center flex-wrap">
                {["ㅐ", "ㅔ", "ㅘ", "ㅙ", "ㅢ"].map((v) => (
                  <DwellPieProgress key={v} size={60} duration={1500} onDwellComplete={() => handleDirectVowel(v)}>
                    <button
                      type="button"
                      className="w-[60px] h-[60px] rounded-lg bg-[#ffffff] text-[#1a1a1a] text-[22px] font-semibold flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]"
                    >
                      {v}
                    </button>
                  </DwellPieProgress>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function VowelHelperOverlay({
  onStroke,
  onClose,
  strokes,
}: {
  onStroke: (s: VowelStroke) => void
  onClose: () => void
  strokes: VowelStroke[]
}) {
  const positions: Record<string, { top: string; left: string; transform: string }> = {
    top: { top: "-72px", left: "50%", transform: "translateX(-50%)" },
    bottom: { top: "calc(100% + 16px)", left: "50%", transform: "translateX(-50%)" },
    left: { top: "50%", left: "-72px", transform: "translateY(-50%)" },
    right: { top: "50%", left: "calc(100% + 16px)", transform: "translateY(-50%)" },
  }

  return (
    <>
      <div className="absolute z-30" style={{ top: "-150px", left: "50%", transform: "translateX(-50%)" }}>
        <DwellPieProgress size={56} duration={1500} color="#ef4444" onDwellComplete={onClose}>
          <button
            type="button"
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
        return (
          <div
            key={helper.position}
            className="absolute z-20"
            style={{ top: pos.top, left: pos.left, transform: pos.transform }}
          >
            <DwellPieProgress size={56} duration={1500} onDwellComplete={() => onStroke(helper.stroke)}>
              <button
                type="button"
                className={`w-[56px] h-[56px] rounded-full border-2 border-dashed flex items-center justify-center text-[22px] font-bold transition-all
                  ${isUsed ? "border-[#0566FF] bg-[#e8f0ff] text-[#0566FF]" : "border-[#9ca3af] bg-[#ffffff] text-[#1a1a1a] hover:border-[#0566FF]"}`}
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

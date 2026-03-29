"use client"

import { useState, useCallback, useRef } from "react"
import {
  CHOSEONG,
  processConsonant,
  processVowel,
  commitState,
  initialIMEState,
  resolveVowelStrokes,
  isConsonant,
  type IMEState,
  type VowelStroke,
} from "@/lib/korean-ime"
import DwellPieProgress from "./dwell-pie-progress"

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
  { label: "\uFF5C", stroke: "v", position: "bottom" },    // ㅣ vertical
  { label: "\u00B7", stroke: "dot", position: "left" },     // ㆍ single dot
  { label: "\u00B7\u00B7", stroke: "ddot", position: "right" }, // ㆍㆍ double dot
]

interface VirtualKeyboardProps {
  onClose: () => void
  onSwitchLanguage?: () => void
}

export default function VirtualKeyboard({ onClose, onSwitchLanguage }: VirtualKeyboardProps) {
  const [text, setText] = useState("")
  const [composing, setComposing] = useState("")
  const [imeState, setImeState] = useState<IMEState>(initialIMEState())

  // Vowel helper state
  const [activeConsonantKey, setActiveConsonantKey] = useState<string | null>(null)
  const [activeKeyPos, setActiveKeyPos] = useState<{ x: number; y: number } | null>(null)
  const [vowelStrokes, setVowelStrokes] = useState<VowelStroke[]>([])

  const consonantGridRef = useRef<HTMLDivElement>(null)

  // Process a consonant input
  const handleConsonant = useCallback((c: string, keyElement?: HTMLElement) => {
    // If vowel helpers are active, commit any pending vowel first
    if (activeConsonantKey && vowelStrokes.length > 0) {
      const resolved = resolveVowelStrokes(vowelStrokes)
      if (resolved) {
        const result = processVowel(imeState, resolved)
        const newText = text + result.committed
        setText(newText)
        setComposing(result.composing)
        setImeState(result.state)
        // Now process the new consonant
        const result2 = processConsonant(result.state, c)
        setText(newText + result2.committed)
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
    setText((prev) => prev + result.committed)
    setComposing(result.composing)
    setImeState(result.state)

    // Show vowel helpers around this key
    setActiveConsonantKey(c)
    setVowelStrokes([])
    if (keyElement) {
      const rect = keyElement.getBoundingClientRect()
      setActiveKeyPos({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
    }
  }, [imeState, text, activeConsonantKey, vowelStrokes])

  // Process a vowel stroke from helper
  const handleVowelStroke = useCallback((stroke: VowelStroke) => {
    const newStrokes = [...vowelStrokes, stroke]
    setVowelStrokes(newStrokes)

    const resolved = resolveVowelStrokes(newStrokes)
    if (resolved) {
      // Try with current IME state
      const result = processVowel(imeState, resolved)
      // Don't commit yet -- update composing preview
      // We'll commit when next consonant is pressed or explicitly
      setText((prev) => prev + result.committed)
      setComposing(result.composing)
      setImeState(result.state)
      setVowelStrokes([])
      setActiveConsonantKey(null)
      setActiveKeyPos(null)
    }
    // If not resolved yet, keep accumulating strokes
  }, [vowelStrokes, imeState])

  // Direct vowel input (from vowel panel)
  const handleDirectVowel = useCallback((v: string) => {
    if (activeConsonantKey) {
      setActiveConsonantKey(null)
      setActiveKeyPos(null)
      setVowelStrokes([])
    }
    const result = processVowel(imeState, v)
    setText((prev) => prev + result.committed)
    setComposing(result.composing)
    setImeState(result.state)
  }, [imeState, activeConsonantKey])

  // Number / special char input
  const handleChar = useCallback((c: string) => {
    // Commit any composing state first
    const committed = commitState(imeState)
    setText((prev) => prev + committed + c)
    setComposing("")
    setImeState(initialIMEState())
    setActiveConsonantKey(null)
    setActiveKeyPos(null)
    setVowelStrokes([])
  }, [imeState])

  // Backspace
  const handleDelete = useCallback(() => {
    if (composing.length > 0) {
      // Reset composing
      setComposing("")
      setImeState(initialIMEState())
      setActiveConsonantKey(null)
      setActiveKeyPos(null)
      setVowelStrokes([])
    } else if (text.length > 0) {
      setText((prev) => prev.slice(0, -1))
    }
  }, [composing, text])

  // Space
  const handleSpace = useCallback(() => {
    const committed = commitState(imeState)
    setText((prev) => prev + committed + " ")
    setComposing("")
    setImeState(initialIMEState())
    setActiveConsonantKey(null)
    setActiveKeyPos(null)
    setVowelStrokes([])
  }, [imeState])

  // Enter
  const handleEnter = useCallback(() => {
    const committed = commitState(imeState)
    setText((prev) => prev + committed + "\n")
    setComposing("")
    setImeState(initialIMEState())
    setActiveConsonantKey(null)
    setActiveKeyPos(null)
    setVowelStrokes([])
  }, [imeState])

  // Close keyboard
  const handleClose = useCallback(() => {
    const committed = commitState(imeState)
    if (committed) setText((prev) => prev + committed)
    setComposing("")
    setImeState(initialIMEState())
    setActiveConsonantKey(null)
    setActiveKeyPos(null)
    onClose()
  }, [imeState, onClose])

  const displayText = text + composing

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#000000]/40 backdrop-blur-sm">
      <div className="relative bg-[#f0f2f5] rounded-2xl shadow-2xl p-5 flex gap-4" style={{ minWidth: 780 }}>
        {/* Close / Exit button */}
        <button
          onClick={handleClose}
          className="absolute top-3 left-3 text-[13px] font-medium text-[#0566FF] hover:text-[#0450cc] flex items-center gap-1 cursor-pointer"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          {"나가기"}
        </button>

        {/* LEFT: Consonant Grid */}
        <div className="flex flex-col items-center gap-1 pt-8" ref={consonantGridRef}>
          {CONSONANT_ROWS.map((row, ri) => (
            <div key={ri} className="flex gap-1 justify-center">
              {row.map((key, ki) => {
                if (key === null) {
                  return <div key={ki} className="w-[60px] h-[60px]" />
                }
                const isActive = activeConsonantKey === key
                return (
                  <div key={ki} className="relative">
                    <DwellPieProgress
                      size={60}
                      duration={1000}
                      onDwellComplete={() => {
                        const el = consonantGridRef.current?.querySelector(`[data-key="${key}"]`) as HTMLElement | undefined
                        handleConsonant(key, el || undefined)
                      }}
                    >
                      <button
                        data-key={key}
                        className={`w-[60px] h-[60px] rounded-lg font-bold text-[22px] flex items-center justify-center transition-all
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
                        onStroke={handleVowelStroke}
                        strokes={vowelStrokes}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </div>

        {/* RIGHT: Numbers + Text + Controls + Vowels */}
        <div className="flex flex-col gap-3 pt-8 flex-1">
          {/* Top row: Han/Eng toggle + Numbers - centered */}
          <div className="flex flex-col gap-1 items-center">
            <div className="flex gap-1 items-center">
              <DwellPieProgress size={40} duration={1000} onDwellComplete={() => onSwitchLanguage?.()}>
                <button className="w-[40px] h-[40px] rounded-lg bg-[#0566FF] text-[#ffffff] text-[11px] font-bold flex items-center justify-center shadow-sm hover:bg-[#0450cc]">
                  {"한영"}
                </button>
              </DwellPieProgress>
              {NUMBER_ROWS[0].map((n) => (
                <DwellPieProgress key={n} size={40} duration={1000} onDwellComplete={() => handleChar(n)}>
                  <button className="w-[40px] h-[40px] rounded-lg bg-[#ffffff] text-[#1a1a1a] text-[18px] font-semibold flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]">
                    {n}
                  </button>
                </DwellPieProgress>
              ))}
            </div>
            <div className="flex gap-1 justify-center">
              {NUMBER_ROWS[1].map((n) => (
                <DwellPieProgress key={n} size={40} duration={1000} onDwellComplete={() => handleChar(n)}>
                  <button className="w-[40px] h-[40px] rounded-lg bg-[#ffffff] text-[#1a1a1a] text-[18px] font-semibold flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]">
                    {n}
                  </button>
                </DwellPieProgress>
              ))}
            </div>
          </div>

          {/* Text display area */}
          <div className="flex gap-1">
            <div className="flex-1 bg-[#ffffff] rounded-lg border border-[#d1d5db] p-3 min-h-[100px] max-h-[120px] overflow-auto shadow-inner">
              <p className="text-[16px] text-[#1a1a1a] font-medium whitespace-pre-wrap break-all leading-relaxed">
                {displayText || <span className="text-[#9ca3af]">{"여기에 입력됩니다..."}</span>}
                <span className="inline-block w-[2px] h-[18px] bg-[#0566FF] animate-pulse ml-[1px] align-text-bottom" />
              </p>
            </div>
            {/* Del + Enter */}
            <div className="flex flex-col gap-1">
              <DwellPieProgress size={46} duration={1000} onDwellComplete={handleDelete}>
                <button className="w-[50px] h-[46px] rounded-lg bg-[#ef4444] text-[#ffffff] text-[13px] font-bold flex items-center justify-center shadow-sm hover:bg-[#dc2626]">
                  Del
                </button>
              </DwellPieProgress>
              <DwellPieProgress size={46} duration={1000} onDwellComplete={handleEnter}>
                <button className="w-[50px] h-[46px] rounded-lg bg-[#0566FF] text-[#ffffff] text-[13px] font-bold flex items-center justify-center shadow-sm hover:bg-[#0450cc]">
                  Enter
                </button>
              </DwellPieProgress>
            </div>
          </div>

          {/* Space bar */}
          <DwellPieProgress size={34} duration={1000} onDwellComplete={handleSpace} className="w-full">
            <button className="w-full h-[34px] rounded-lg bg-[#ffffff] text-[#9ca3af] text-[12px] font-medium flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]">
              {"스페이스"}
            </button>
          </DwellPieProgress>

          {/* Punctuation row - centered */}
          <div className="flex gap-1 flex-wrap justify-center">
            {PUNCTUATION_ROW.map((p) => (
              <DwellPieProgress key={p} size={30} duration={1000} onDwellComplete={() => handleChar(p)}>
                <button className="w-[30px] h-[30px] rounded-md bg-[#e5e7eb] text-[#1a1a1a] text-[14px] font-medium flex items-center justify-center shadow-sm hover:bg-[#d1d5db]">
                  {p}
                </button>
              </DwellPieProgress>
            ))}
          </div>

          {/* Vowel keys */}
          <div className="flex flex-col gap-1">
            <div className="flex gap-1 justify-center">
              {["ㅏ","ㅓ","ㅗ","ㅜ","ㅡ"].map((v) => (
                <DwellPieProgress key={v} size={40} duration={1000} onDwellComplete={() => handleDirectVowel(v)}>
                  <button className="w-[40px] h-[40px] rounded-lg bg-[#ffffff] text-[#1a1a1a] text-[18px] font-semibold flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]">
                    {v}
                  </button>
                </DwellPieProgress>
              ))}
            </div>
            <div className="flex gap-1 justify-center">
              {["ㅑ","ㅕ","ㅛ","ㅠ","ㅣ"].map((v) => (
                <DwellPieProgress key={v} size={40} duration={1000} onDwellComplete={() => handleDirectVowel(v)}>
                  <button className="w-[40px] h-[40px] rounded-lg bg-[#ffffff] text-[#1a1a1a] text-[18px] font-semibold flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]">
                    {v}
                  </button>
                </DwellPieProgress>
              ))}
            </div>
            <div className="flex gap-1 justify-center">
              {["ㅐ","ㅔ","ㅘ","ㅙ","ㅢ"].map((v) => (
                <DwellPieProgress key={v} size={40} duration={1000} onDwellComplete={() => handleDirectVowel(v)}>
                  <button className="w-[40px] h-[40px] rounded-lg bg-[#ffffff] text-[#1a1a1a] text-[16px] font-semibold flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]">
                    {v}
                  </button>
                </DwellPieProgress>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Vowel helper overlay – 4 circles around the active consonant key
 */
function VowelHelperOverlay({
  onStroke,
  strokes,
}: {
  onStroke: (s: VowelStroke) => void
  strokes: VowelStroke[]
}) {
  const positions: Record<string, { top: string; left: string; transform: string }> = {
    top:    { top: "-44px", left: "50%", transform: "translateX(-50%)" },
    bottom: { top: "calc(100% + 10px)", left: "50%", transform: "translateX(-50%)" },
    left:   { top: "50%", left: "-44px", transform: "translateY(-50%)" },
    right:  { top: "50%", left: "calc(100% + 10px)", transform: "translateY(-50%)" },
  }

  return (
    <>
      {VOWEL_HELPERS.map((helper) => {
        const pos = positions[helper.position]
        const isUsed = strokes.includes(helper.stroke)
        return (
          <div
            key={helper.position}
            className="absolute z-20"
            style={{ top: pos.top, left: pos.left, transform: pos.transform }}
          >
            <DwellPieProgress
              size={34}
              duration={800}
              onDwellComplete={() => onStroke(helper.stroke)}
            >
              <button
                className={`w-[34px] h-[34px] rounded-full border-2 border-dashed flex items-center justify-center text-[15px] font-bold transition-all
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

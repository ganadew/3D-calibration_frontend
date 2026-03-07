"use client"

import { useState, useCallback } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import DwellPieProgress from "@/components/dwell-pie-progress"
import KoreanKeyboard from "@/components/korean-keyboard"

const calibrationSteps = [
  {
    id: 1,
    title: "시선 캘리브레이션",
    description: "화면의 캐릭터가 커서를 따라다닙니다. 시선을 맞춰보세요.",
    splineUrl: "https://my.spline.design/cutecomputerfollowcursor-EAFrQ5nqOIutDFlrc9fr4IWZ/",
  },
  {
    id: 2,
    title: "두더지 게임",
    description: "도둑을 잡으세요! 경찰은 피하세요!",
    splineUrl: "https://my.spline.design/gamewhacathief-UQ5bXD9F9PNs6wVfwPoLxvgR/",
  },
  {
    id: 3,
    title: "볼링 게임",
    description: "볼링공을 굴려 핀을 쓰러뜨려보세요.",
    splineUrl: "https://my.spline.design/splinebowling-6mN3TcPhiMmufr2OiBlkTWgK/",
  },
  {
    id: 4,
    title: "가상 키보드 연습",
    description: "가상 키보드를 연습하세요.",
    splineUrl: "",
  },
]

export default function CalibrationPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const [typedText, setTypedText] = useState("")
  const [isKorean, setIsKorean] = useState(true)

  const goToPrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
      setTypedText("")
    }
  }

  const goToNext = () => {
    if (currentStep < calibrationSteps.length - 1) {
      setCurrentStep(currentStep + 1)
      setTypedText("")
    }
  }

  const handleSwitchLanguage = () => {
    setIsKorean(!isKorean)
    setTypedText("")
  }

  const currentCalibration = calibrationSteps[currentStep]
  const isKeyboardPage = currentStep === 3

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#1a1a2e]">
      {/* Spline Embed - Only show on non-keyboard pages */}
      {!isKeyboardPage && (
        <div className="absolute inset-0">
          <iframe
            src={currentCalibration.splineUrl}
            frameBorder="0"
            width="100%"
            height="100%"
            title={currentCalibration.title}
            className="w-full h-full"
            allow="autoplay; fullscreen"
          />
        </div>
      )}

      {/* Header - Top Left */}
      <header className="absolute top-8 left-8 z-20">
        <h1 className="text-3xl font-bold text-white drop-shadow-lg">
          {currentCalibration.title}
        </h1>
        <p className="text-white/80 mt-2 text-lg drop-shadow-md">
          {currentCalibration.description}
        </p>
      </header>

      {/* Virtual Keyboard - Toggleable Korean/English */}
      {isKeyboardPage && (
        <div className="absolute inset-0 flex items-center justify-center z-10 pt-20 pb-24 px-8">
          <div className="flex flex-col items-center">
            <span className="text-white text-sm font-medium mb-2">
              {isKorean ? "한글 키보드" : "영어 키보드"}
            </span>
            {isKorean ? (
              <KoreanKeyboard 
                typedText={typedText}
                setTypedText={setTypedText}
                onSwitchLanguage={handleSwitchLanguage}
              />
            ) : (
              <EnglishKeyboard 
                typedText={typedText}
                setTypedText={setTypedText}
                onSwitchLanguage={handleSwitchLanguage}
              />
            )}
          </div>
        </div>
      )}

      {/* Bottom Navigation Area */}
      <div className="absolute bottom-8 left-0 right-0 z-20 px-8">
        <div className="flex items-center justify-between">
          {/* Empty space for balance */}
          <div className="w-[200px]" />
          
          {/* Step Indicator - Center */}
          <div className="flex items-center gap-1">
            {calibrationSteps.map((_, index) => (
              <div key={index} className="flex items-center">
                {/* Dot */}
                <button
                  onClick={() => {
                    setCurrentStep(index)
                    setTypedText("")
                  }}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index <= currentStep
                      ? "bg-[#0565FF]"
                      : "bg-white/40"
                  }`}
                  aria-label={`단계 ${index + 1}로 이동`}
                />
                {/* Connecting Line */}
                {index < calibrationSteps.length - 1 && (
                  <div
                    className={`w-8 h-0.5 transition-all duration-300 ${
                      index < currentStep
                        ? "bg-[#0565FF]"
                        : "bg-white/40"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Navigation Buttons - Right */}
          <div className="flex items-center gap-2">
            <button
              onClick={goToPrevious}
              disabled={currentStep === 0}
              className={`flex items-center gap-1 px-4 py-2.5 rounded-full text-sm font-medium transition-all ${
                currentStep === 0
                  ? "text-white/30 cursor-not-allowed"
                  : "text-white hover:bg-white/10"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              이전
            </button>
            <button
              onClick={goToNext}
              disabled={currentStep === calibrationSteps.length - 1}
              className={`flex items-center gap-1 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                currentStep === calibrationSteps.length - 1
                  ? "bg-[#0565FF]/50 text-white/50 cursor-not-allowed"
                  : "bg-[#0565FF] text-white hover:bg-[#0565FF]/90 shadow-lg"
              }`}
            >
              다음
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// English Keyboard Component - Updated UI based on design
const LETTER_GROUPS = [
  ["q", "r", "s", "t"],
  ["a", "b", "c", "d"],
  ["e", "f", "g", "h"],
  ["i", "j", "k", "l"],
  ["m", "n", "o", "p"],
  ["u", "v", "w", "x"],
  ["y", "z"],
]

// Positions for diamond/hexagon layout - adjusted to fit within container
const GROUP_POSITIONS = [
  { x: 0, y: 10 },      // q r s t - top center
  { x: -65, y: 70 },    // a b c d - left
  { x: 65, y: 70 },     // e f g h - right
  { x: -65, y: 130 },   // i j k l - left
  { x: 65, y: 130 },    // m n o p - right
  { x: -40, y: 190 },   // u v w x - bottom left
  { x: 40, y: 190 },    // y z - bottom right
]

const LETTER_COLORS = ["#3b82f6", "#ef4444", "#eab308", "#22c55e"]
const PUNCTUATION_ROW = [":", "@", "#", "*", "&", "~", "%", "-", "+", "=", "\\", "/", ".", ",", "?", "!"]

function EnglishKeyboard({ 
  typedText,
  setTypedText,
  onSwitchLanguage
}: { 
  typedText: string
  setTypedText: (text: string) => void
  onSwitchLanguage?: () => void
}) {
  const [hoveredGroup, setHoveredGroup] = useState<number | null>(null)
  const [expandedGroup, setExpandedGroup] = useState<number | null>(null)

  const handleChar = useCallback((c: string) => {
    setTypedText(typedText + c)
    setExpandedGroup(null)
  }, [typedText, setTypedText])

  const handleSpace = useCallback(() => {
    setTypedText(typedText + " ")
    setExpandedGroup(null)
  }, [typedText, setTypedText])

  const handleBackspace = useCallback(() => {
    setTypedText(typedText.slice(0, -1))
    setExpandedGroup(null)
  }, [typedText, setTypedText])

  const handleEnter = useCallback(() => {
    setTypedText(typedText + "\n")
    setExpandedGroup(null)
  }, [typedText, setTypedText])

  const handleGroupHover = useCallback((groupIndex: number) => {
    setHoveredGroup(groupIndex)
    setTimeout(() => {
      setExpandedGroup(groupIndex)
    }, 300)
  }, [])

  const handleGroupLeave = useCallback(() => {
    setHoveredGroup(null)
  }, [])

  return (
    <div className="relative bg-[#f0f2f5] rounded-2xl shadow-2xl p-4 flex flex-col items-center gap-3" style={{ width: 420 }}>
      {/* Top: Language toggle button */}
      <DwellPieProgress size={40} duration={1000} onDwellComplete={() => onSwitchLanguage?.()}>
        <button className="px-5 py-1.5 rounded-lg bg-[#0565FF] text-white text-sm font-bold flex items-center justify-center shadow-md hover:bg-[#0450cc]">
          한글
        </button>
      </DwellPieProgress>

      {/* Text display area with Del/Enter buttons */}
      <div className="flex gap-2 w-full">
        <div className="flex-1 bg-white rounded-xl border-2 border-[#e5e7eb] p-3 min-h-[80px] max-h-[100px] overflow-auto shadow-inner">
          <p className="text-sm text-[#1a1a1a] font-medium whitespace-pre-wrap break-all leading-relaxed">
            {typedText || <span className="text-[#9ca3af]">Type here...</span>}
            <span className="inline-block w-[2px] h-[16px] bg-[#0565FF] animate-pulse ml-[1px] align-text-bottom" />
          </p>
        </div>
        {/* Del + Enter buttons */}
        <div className="flex flex-col gap-1.5">
          <DwellPieProgress size={40} duration={1000} onDwellComplete={handleBackspace}>
            <button className="w-[52px] h-[40px] rounded-xl bg-[#ef4444] text-white text-xs font-bold flex items-center justify-center shadow-md hover:bg-[#dc2626]">
              Del
            </button>
          </DwellPieProgress>
          <DwellPieProgress size={40} duration={1000} onDwellComplete={handleEnter}>
            <button className="w-[52px] h-[40px] rounded-xl bg-[#0565FF] text-white text-xs font-bold flex items-center justify-center shadow-md hover:bg-[#0450cc]">
              Enter
            </button>
          </DwellPieProgress>
        </div>
      </div>

      {/* Letter groups in diamond layout */}
      <div className="relative bg-[#e8f0ff] rounded-2xl" style={{ width: 340, height: 260 }}>
        {LETTER_GROUPS.map((group, gi) => {
          const pos = GROUP_POSITIONS[gi]
          const isHovered = hoveredGroup === gi
          const isExpanded = expandedGroup === gi

          return (
            <div
              key={gi}
              className="absolute"
              style={{
                left: `calc(50% + ${pos.x}px)`,
                top: `${pos.y + 20}px`,
                transform: "translateX(-50%)",
              }}
            >
              {!isExpanded ? (
                <div
                  onMouseEnter={() => handleGroupHover(gi)}
                  onMouseLeave={handleGroupLeave}
                  className={`relative w-[60px] h-[60px] rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer
                    ${isHovered 
                      ? "bg-[#0565FF] shadow-lg shadow-[#0565FF]/40 scale-110 ring-2 ring-[#0565FF]" 
                      : "bg-white shadow-md hover:bg-[#f0f4ff]"
                    }`}
                >
                  <div className="grid grid-cols-2 gap-0.5">
                    {group.map((letter, li) => (
                      <span
                        key={li}
                        className={`text-xs font-semibold w-[18px] h-[18px] flex items-center justify-center rounded transition-colors
                          ${isHovered ? "text-white" : "text-[#1a1a1a]"}`}
                      >
                        {letter}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="relative w-[90px] h-[90px]">
                  {group.map((letter, li) => {
                    const letterPositions = [
                      { x: 0, y: -26 },
                      { x: -26, y: 0 },
                      { x: 26, y: 0 },
                      { x: 0, y: 26 },
                    ]
                    const lpos = letterPositions[li] || { x: 0, y: 0 }
                    const color = LETTER_COLORS[li % LETTER_COLORS.length]

                    return (
                      <div
                        key={li}
                        className="absolute"
                        style={{
                          left: `calc(50% + ${lpos.x}px)`,
                          top: `calc(50% + ${lpos.y}px)`,
                          transform: "translate(-50%, -50%)",
                        }}
                      >
                        <DwellPieProgress
                          size={32}
                          duration={1000}
                          onDwellComplete={() => handleChar(letter)}
                        >
                          <button
                            className="w-[30px] h-[30px] rounded-full text-sm font-bold text-white flex items-center justify-center shadow-lg transition-transform hover:scale-110"
                            style={{ backgroundColor: color }}
                          >
                            {letter}
                          </button>
                        </DwellPieProgress>
                      </div>
                    )
                  })}
                  <button
                    onClick={() => setExpandedGroup(null)}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[20px] h-[20px] rounded-full bg-[#9ca3af] text-white text-[10px] flex items-center justify-center hover:bg-[#6b7280] cursor-pointer"
                  >
                    X
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Space bar */}
      <DwellPieProgress size={32} duration={1000} onDwellComplete={handleSpace} className="w-full">
        <button className="w-full h-[36px] rounded-xl bg-white text-[#9ca3af] text-sm font-medium flex items-center justify-center shadow-md hover:bg-[#f0f4ff]">
          SPACE
        </button>
      </DwellPieProgress>

      {/* Punctuation row */}
      <div className="flex gap-1 flex-wrap justify-center">
        {PUNCTUATION_ROW.map((p) => (
          <DwellPieProgress key={p} size={28} duration={1000} onDwellComplete={() => handleChar(p)}>
            <button className="w-[28px] h-[28px] rounded-md bg-[#e5e7eb] text-[#1a1a1a] text-xs font-medium flex items-center justify-center shadow-sm hover:bg-[#d1d5db]">
              {p}
            </button>
          </DwellPieProgress>
        ))}
      </div>
    </div>
  )
}

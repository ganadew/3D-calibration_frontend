"use client"

import { useState, useCallback, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import DwellPieProgress from "@/components/dwell-pie-progress"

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
    title: "워크 스페이스",
    description: "작업 공간을 탐색해보세요.",
    splineUrl: "https://my.spline.design/interactiveworkspace-vvXWSiQpPYCKCRL1fItG8YsA/",
  },
]

export default function CalibrationPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const [typedText, setTypedText] = useState("")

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

  const currentCalibration = calibrationSteps[currentStep]
  const isWorkspacePage = currentStep === 3

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#1a1a2e]">
      {/* Spline Embed - Repositioned on workspace page */}
      <div 
        className={`absolute transition-all duration-500 ease-in-out ${
          isWorkspacePage 
            ? "top-4 left-4 w-[45%] h-[60%] rounded-2xl overflow-hidden shadow-2xl z-10" 
            : "inset-0"
        }`}
      >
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

      {/* Header - Top Left */}
      <header className={`absolute z-20 transition-all duration-500 ${
        isWorkspacePage 
          ? "top-4 left-[calc(45%+2rem)]" 
          : "top-8 left-8"
      }`}>
        <h1 className="text-3xl font-bold text-white drop-shadow-lg">
          {currentCalibration.title}
        </h1>
        <p className="text-white/80 mt-2 text-lg drop-shadow-md">
          {currentCalibration.description}
        </p>
      </header>

      {/* English Virtual Keyboard - Right side, always visible on workspace page */}
      {isWorkspacePage && (
        <WorkspaceKeyboard 
          typedText={typedText}
          setTypedText={setTypedText}
        />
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

// Workspace Keyboard Component
const LETTER_GROUPS = [
  ["q", "r", "s", "t"],
  ["a", "b", "c", "d"],
  ["e", "f", "g", "h"],
  ["i", "j", "k", "l"],
  ["m", "n", "o", "p"],
  ["u", "v", "w", "x"],
  ["y", "z"],
]

const GROUP_POSITIONS = [
  { x: 0, y: -100 },
  { x: -85, y: -50 },
  { x: 85, y: -50 },
  { x: -100, y: 30 },
  { x: 100, y: 30 },
  { x: -50, y: 100 },
  { x: 50, y: 100 },
]

const LETTER_COLORS = ["#3b82f6", "#ef4444", "#eab308", "#22c55e"]
const PUNCTUATION_ROW = [":", "@", "#", "*", "&", "~", "%", "-", "+", "=", "\\", "/", ".", ",", "?", "!"]

function WorkspaceKeyboard({ 
  typedText,
  setTypedText
}: { 
  typedText: string
  setTypedText: (text: string) => void 
}) {
  const [hoveredGroup, setHoveredGroup] = useState<number | null>(null)
  const [expandedGroup, setExpandedGroup] = useState<number | null>(null)

  // Send keyboard input to Spline iframe
  useEffect(() => {
    const iframe = document.querySelector('iframe[title="워크 스페이스"]') as HTMLIFrameElement
    if (iframe && iframe.contentWindow) {
      // Try to communicate with Spline via postMessage
      try {
        iframe.contentWindow.postMessage({
          type: 'keyboardInput',
          text: typedText
        }, '*')
      } catch (e) {
        // Cross-origin restrictions may prevent this
      }
    }
  }, [typedText])

  const handleChar = useCallback((c: string) => {
    setTypedText(typedText + c)
    setExpandedGroup(null)
    // Simulate keyboard event for Spline
    simulateKeyPress(c)
  }, [typedText, setTypedText])

  const handleSpace = useCallback(() => {
    setTypedText(typedText + " ")
    setExpandedGroup(null)
    simulateKeyPress(" ")
  }, [typedText, setTypedText])

  const handleBackspace = useCallback(() => {
    setTypedText(typedText.slice(0, -1))
    setExpandedGroup(null)
    simulateKeyPress("Backspace")
  }, [typedText, setTypedText])

  const handleEnter = useCallback(() => {
    setTypedText(typedText + "\n")
    setExpandedGroup(null)
    simulateKeyPress("Enter")
  }, [typedText, setTypedText])

  const simulateKeyPress = (key: string) => {
    // Create and dispatch keyboard events to try to interact with Spline
    const keyboardEvent = new KeyboardEvent('keydown', {
      key: key,
      code: key === " " ? "Space" : key === "Backspace" ? "Backspace" : key === "Enter" ? "Enter" : `Key${key.toUpperCase()}`,
      bubbles: true,
      cancelable: true
    })
    document.dispatchEvent(keyboardEvent)
  }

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
    <div className="absolute top-4 right-4 bottom-24 w-[52%] z-20 flex items-center justify-center">
      <div 
        className="relative bg-[#f0f2f5] rounded-2xl shadow-2xl p-5 flex flex-col items-center gap-4 w-full max-w-[520px]"
      >
        {/* Text display area - shows what will be typed in Spline */}
        <div className="flex gap-2 w-full max-w-[440px]">
          <div className="flex-1 bg-[#ffffff] rounded-lg border border-[#d1d5db] p-3 min-h-[80px] max-h-[100px] overflow-auto shadow-inner">
            <p className="text-[16px] text-[#1a1a1a] font-medium whitespace-pre-wrap break-all leading-relaxed">
              {typedText || <span className="text-[#9ca3af]">Type here...</span>}
              <span className="inline-block w-[2px] h-[18px] bg-[#0566FF] animate-pulse ml-[1px] align-text-bottom" />
            </p>
          </div>
          {/* Del + Enter */}
          <div className="flex flex-col gap-1">
            <DwellPieProgress size={44} duration={1000} onDwellComplete={handleBackspace}>
              <button className="w-[50px] h-[44px] rounded-lg bg-[#ef4444] text-[#ffffff] text-[13px] font-bold flex items-center justify-center shadow-sm hover:bg-[#dc2626]">
                Del
              </button>
            </DwellPieProgress>
            <DwellPieProgress size={44} duration={1000} onDwellComplete={handleEnter}>
              <button className="w-[50px] h-[44px] rounded-lg bg-[#0566FF] text-[#ffffff] text-[13px] font-bold flex items-center justify-center shadow-sm hover:bg-[#0450cc]">
                Enter
              </button>
            </DwellPieProgress>
          </div>
        </div>

        {/* Circular letter groups */}
        <div className="relative bg-[#e8f0ff] rounded-xl" style={{ width: 300, height: 280 }}>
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
                  top: `calc(50% + ${pos.y}px)`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                {!isExpanded ? (
                  <div
                    onMouseEnter={() => handleGroupHover(gi)}
                    onMouseLeave={handleGroupLeave}
                    className={`relative w-[60px] h-[60px] rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer
                      ${isHovered 
                        ? "bg-[#0566FF] shadow-lg shadow-[#0566FF]/40 scale-125 ring-2 ring-[#0566FF]" 
                        : "bg-[#ffffff] shadow-sm hover:bg-[#f0f4ff]"
                      }`}
                  >
                    <div className="grid grid-cols-2 gap-0.5">
                      {group.map((letter, li) => (
                        <span
                          key={li}
                          className={`text-[13px] font-semibold w-[18px] h-[18px] flex items-center justify-center rounded transition-colors
                            ${isHovered ? "text-[#ffffff]" : "text-[#1a1a1a]"}`}
                        >
                          {letter}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="relative w-[100px] h-[100px]">
                    {group.map((letter, li) => {
                      const letterPositions = [
                        { x: 0, y: -30 },
                        { x: -30, y: 0 },
                        { x: 30, y: 0 },
                        { x: 0, y: 30 },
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
                            size={38}
                            duration={1000}
                            onDwellComplete={() => handleChar(letter)}
                          >
                            <button
                              className="w-[34px] h-[34px] rounded-full text-[16px] font-bold text-white flex items-center justify-center shadow-lg transition-transform hover:scale-110"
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
                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[24px] h-[24px] rounded-full bg-[#9ca3af] text-white text-[11px] flex items-center justify-center hover:bg-[#6b7280] cursor-pointer"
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
        <DwellPieProgress size={34} duration={1000} onDwellComplete={handleSpace} className="w-full max-w-[440px]">
          <button className="w-full h-[34px] rounded-lg bg-[#ffffff] text-[#9ca3af] text-[12px] font-medium flex items-center justify-center shadow-sm hover:bg-[#e8f0ff]">
            SPACE
          </button>
        </DwellPieProgress>

        {/* Punctuation row */}
        <div className="flex gap-1 flex-wrap justify-center">
          {PUNCTUATION_ROW.map((p) => (
            <DwellPieProgress key={p} size={30} duration={1000} onDwellComplete={() => handleChar(p)}>
              <button className="w-[30px] h-[30px] rounded-md bg-[#e5e7eb] text-[#1a1a1a] text-[14px] font-medium flex items-center justify-center shadow-sm hover:bg-[#d1d5db]">
                {p}
              </button>
            </DwellPieProgress>
          ))}
        </div>
      </div>
    </div>
  )
}

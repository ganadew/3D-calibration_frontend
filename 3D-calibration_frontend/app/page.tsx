"use client"

import { useState, useCallback, useEffect, useRef } from "react"

/** 풀스크린(크롬 전체화면 F11) 크기 - 캘리브레이션 시작 시 1회만 캡처 */
type CapturedScreenSize = { width: number; height: number } | null
import DwellPieProgress from "@/components/dwell-pie-progress"
import KoreanKeyboard from "@/components/korean-keyboard"
import GazePointerDispatcher from "@/components/gaze-pointer-dispatcher"
import GazeCursor from "@/components/gaze-cursor"
import WebcamPreview from "@/components/webcam-preview"
import NavigationButtons from "@/components/calibration/navigation-buttons"
import DrumPage from "@/components/calibration-pages/drum-page"
import MolePage from "@/components/calibration-pages/mole-page"
import SignUpPage from "@/components/sign-up-page"
import { useGazeTracking } from "@/hooks/use-gaze-tracking"

const SIGNUP_STORAGE_KEY = "calibration_user_id"

const PAGES = [
  { id: 1, title: "드럼 연주", description: "파란 원을 따라 연주하세요." },
  { id: 2, title: "두더지 잡기", description: "튀어나오는 두더지를 따라가세요." },
  { id: 3, title: "가상 키보드 연습", description: "가상 키보드를 연습하세요." },
]

export default function CalibrationPage() {
  // 테스트: 무조건 캠/WS 실행 (회원가입 무시)
  // const [hasSignedUp, setHasSignedUp] = useState<boolean | null>(null)
  const [hasSignedUp, setHasSignedUp] = useState<boolean>(true)
  const [userId, setUserId] = useState<number | null>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [typedText, setTypedText] = useState("")
  const [composing, setComposing] = useState("")
  const [isKorean, setIsKorean] = useState(true)
  const [capturedScreenSize, setCapturedScreenSize] = useState<CapturedScreenSize>(null)

  const {
    gaze,
    isConnected,
    connectionError,
    cameraVideoRef,
    cameraError,
    sendCalibrationSamples,
  } = useGazeTracking(userId, capturedScreenSize, hasSignedUp === true)
  console.log("[CalibrationPage] 렌더링", { hasSignedUp, userId, capturedScreenSize })
  if (typeof window !== "undefined") {
    console.log("[CalibrationPage] sessionStorage", sessionStorage.getItem(SIGNUP_STORAGE_KEY))
  }

  const handleCaptureScreenSize = useCallback((width: number, height: number) => {
    setCapturedScreenSize({ width, height })
  }, [])

  const handleKeyboardSample = useCallback(
    (targetX: number, targetY: number, gazeX: number, gazeY: number) => {
      sendCalibrationSamples([{ targetX, targetY, gazeX, gazeY }], "keyboard")
    },
    [sendCalibrationSamples]
  )

  const handleSwitchLanguage = () => {
    setIsKorean(!isKorean)
    setComposing("")
  }

  const useGazeAsCursor = isConnected && !!gaze

  useEffect(() => {
    if (typeof window === "undefined") return
    const stored = sessionStorage.getItem(SIGNUP_STORAGE_KEY)
    setHasSignedUp(!!stored)
    if (stored) setUserId(parseInt(stored, 10) || null)
  }, [])

  const handleSignUpSuccess = useCallback((id: number) => {
    sessionStorage.setItem(SIGNUP_STORAGE_KEY, String(id))
    setUserId(id)
    setHasSignedUp(true)
  }, [])

  useEffect(() => {
    if (typeof document === "undefined") return
    document.body.style.cursor = useGazeAsCursor ? "none" : ""
    return () => {
      document.body.style.cursor = ""
    }
  }, [useGazeAsCursor])

  const goToPrevious = () => {
    if (currentStep > 0) setCurrentStep((s) => s - 1)
  }

  const goToNext = () => {
    if (currentStep < PAGES.length - 1) setCurrentStep((s) => s + 1)
  }

  const progressPercent = (currentStep / (PAGES.length - 1)) * 100

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden bg-white"
      style={{ cursor: useGazeAsCursor ? "none" : undefined }}
    >
      {hasSignedUp && (
        <>
          <GazePointerDispatcher gaze={gaze} />
          <GazeCursor gaze={gaze} visible={useGazeAsCursor} />
          <WebcamPreview
            videoRef={cameraVideoRef}
            isConnected={isConnected}
            connectionError={connectionError}
            cameraError={cameraError}
          />
        </>
      )}

      {!hasSignedUp && (
        <SignUpPage onSignUpSuccess={handleSignUpSuccess} />
      )}

      {hasSignedUp && currentStep === 0 && (
        <DrumPage
          gaze={gaze}
          onSendSamples={sendCalibrationSamples}
          onNext={goToNext}
          onPrevious={goToPrevious}
          progress={progressPercent}
          onCaptureScreenSize={handleCaptureScreenSize}
        />
      )}
      {hasSignedUp && currentStep === 1 && (
        <MolePage
          gaze={gaze}
          onSendSamples={sendCalibrationSamples}
          onNext={goToNext}
          onPrevious={goToPrevious}
          progress={progressPercent}
        />
      )}
      {hasSignedUp && currentStep === 2 && (
        <KeyboardPageSection
          isKorean={isKorean}
          typedText={typedText}
          composing={composing}
          setTypedText={setTypedText}
          setComposing={setComposing}
          handleSwitchLanguage={handleSwitchLanguage}
          gaze={gaze}
          goToNext={goToNext}
          goToPrevious={goToPrevious}
          progressPercent={progressPercent}
          pageTitle={PAGES[currentStep].title}
          pageDescription={PAGES[currentStep].description}
          onSendSample={handleKeyboardSample}
        />
      )}
    </div>
  )
}

// Keyboard Page Section - 키보드 옮기기, 스크롤, 레이아웃
function KeyboardPageSection({
  isKorean,
  typedText,
  composing,
  setTypedText,
  setComposing,
  handleSwitchLanguage,
  gaze,
  goToNext,
  goToPrevious,
  progressPercent,
  pageTitle,
  pageDescription,
  onSendSample,
}: {
  isKorean: boolean
  typedText: string
  composing: string
  setTypedText: React.Dispatch<React.SetStateAction<string>>
  setComposing: React.Dispatch<React.SetStateAction<string>>
  handleSwitchLanguage: () => void
  gaze?: { x: number; y: number } | null
  goToNext: () => void
  goToPrevious: () => void
  progressPercent: number
  pageTitle: string
  pageDescription: string
  onSendSample?: (targetX: number, targetY: number, gazeX: number, gazeY: number) => void
}) {
  return (
    <>
      <main className="relative pt-4 pb-28 px-8 lg:pr-[360px] min-h-screen flex flex-col overflow-hidden">
        <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col min-h-0">
          <div className="mb-4">
            <div className="flex justify-center mb-3">
              <div className="w-full max-w-2xl">
                <div className="bg-white rounded-lg border border-[#d1d5db] px-4 py-2 min-h-[56px] max-h-[100px] overflow-auto shadow-sm">
                  <p className="text-sm text-[#1a1a1a] font-medium whitespace-pre-wrap break-all leading-relaxed">
                    {(typedText || composing) ? typedText + composing : <span className="text-[#9ca3af]">입력된 글씨가 여기 표시됩니다</span>}
                    <span className="inline-block w-[2px] h-4 bg-[#0566FF] animate-pulse ml-0.5 align-text-bottom" />
                  </p>
                </div>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-[#333] mb-1">{pageTitle}</h1>
            <p className="text-sm text-[#666]">{pageDescription}</p>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col items-center">
            <div className="flex flex-col items-center py-2" style={{ paddingTop: 110, paddingBottom: 80 }}>
              <div className="relative">
                {isKorean ? (
                    <KoreanKeyboard
                      typedText={typedText}
                      setTypedText={setTypedText}
                      onSwitchLanguage={handleSwitchLanguage}
                      onComposingChange={setComposing}
                      gaze={gaze}
                      onSendSample={onSendSample}
                    />
                  ) : (
                    <EnglishKeyboard
                      typedText={typedText}
                      setTypedText={setTypedText}
                      onSwitchLanguage={handleSwitchLanguage}
                      gaze={gaze}
                      onSendSample={onSendSample}
                    />
                  )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <NavigationButtons
        gaze={gaze}
        onNext={goToNext}
        onPrevious={goToPrevious}
        progress={progressPercent}
        disablePrevious={false}
        disableNext={true}
      />
    </>
  )
}

// English Keyboard
const LETTER_GROUPS = [
  ["q", "r", "s", "t"],
  ["a", "b", "c", "d"],
  ["e", "f", "g", "h"],
  ["i", "j", "k", "l"],
  ["m", "n", "o", "p"],
  ["u", "v", "w", "x"],
  ["y", "z"],
]
const PUNCTUATION_ROW = [":", "@", "#", "*", "&", "~", "%", "-", "+", "=", "\\", "/", ".", ",", "?", "!"]

function LetterGroupCircle({
  group,
  groupIndex,
  hoveredGroup,
  expandedGroup,
  onHover,
  onLeave,
  onChar,
  onClose,
  gaze,
  dwellProps,
}: {
  group: string[]
  groupIndex: number
  hoveredGroup: number | null
  expandedGroup: number | null
  onHover: (index: number) => void
  onLeave: () => void
  onChar: (char: string) => void
  onClose: () => void
  gaze?: { x: number; y: number } | null
  dwellProps: (id: string) => { id: string; gaze?: { x: number; y: number } | null; blocked: boolean; onDwellActive: (id: string) => void; onDwellInactive: (id: string) => void }
}) {
  const isHovered = hoveredGroup === groupIndex
  const isExpanded = expandedGroup === groupIndex
  const letterColors = ["#0566FF", "#ef4444", "#eab308", "#22c55e"]
  const groupId = `letter-group-${groupIndex}`

  const groupRef = useRef<HTMLDivElement>(null)
  const GAZE_THRESHOLD = 0.04

  useEffect(() => {
    if (!gaze || !groupRef.current || isExpanded) return
    const rect = groupRef.current.getBoundingClientRect()
    const w = window.innerWidth
    const h = window.innerHeight
    const left = rect.left / w
    const right = rect.right / w
    const top = rect.top / h
    const bottom = rect.bottom / h
    const pad = GAZE_THRESHOLD
    const isOn = gaze.x >= left - pad && gaze.x <= right + pad && gaze.y >= top - pad && gaze.y <= bottom + pad
    if (isOn) onHover(groupIndex)
  }, [gaze?.x, gaze?.y, isExpanded, groupIndex, onHover])

  if (isExpanded) {
    return (
      <div className="relative w-[200px] h-[200px]">
        {group.map((letter, li) => {
          const lpos = [
            { x: 0, y: -62 },
            { x: -62, y: 0 },
            { x: 62, y: 0 },
            { x: 0, y: 62 },
          ][li] || { x: 0, y: 0 }
          const letterId = `letter-${groupIndex}-${letter}`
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
              <DwellPieProgress {...dwellProps(letterId)} size={60} duration={2000} onDwellComplete={() => onChar(letter)}>
                <button
                  className="w-[56px] h-[56px] rounded-full text-lg font-bold text-white shadow-lg"
                  style={{ backgroundColor: letterColors[li % letterColors.length] }}
                >
                  {letter}
                </button>
              </DwellPieProgress>
            </div>
          )
        })}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <DwellPieProgress {...dwellProps(`letter-group-${groupIndex}-close`)} size={44} duration={2000} color="#ef4444" onDwellComplete={onClose}>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-[#9ca3af] text-white text-base flex items-center justify-center hover:bg-[#6b7280]"
            >
              X
            </button>
          </DwellPieProgress>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={groupRef}
      onMouseEnter={() => onHover(groupIndex)}
      onMouseLeave={onLeave}
      className={`relative w-[110px] h-[110px] rounded-full flex items-center justify-center transition-all cursor-pointer ${
        isHovered ? "bg-[#0566FF] text-white shadow-lg scale-110" : "bg-white text-[#333] shadow-md hover:bg-[#f0f4ff]"
      }`}
    >
      <div className="grid grid-cols-2 gap-1.5">
        {group.map((letter, li) => (
          <span key={li} className="text-lg font-semibold w-[28px] h-[28px] flex items-center justify-center">
            {letter}
          </span>
        ))}
      </div>
    </div>
  )
}

function EnglishKeyboard({
  typedText,
  setTypedText,
  onSwitchLanguage,
  gaze,
  onSendSample,
}: {
  typedText: string
  setTypedText: React.Dispatch<React.SetStateAction<string>>
  onSwitchLanguage?: () => void
  gaze?: { x: number; y: number } | null
  onSendSample?: (targetX: number, targetY: number, gazeX: number, gazeY: number) => void
}) {
  const [hoveredGroup, setHoveredGroup] = useState<number | null>(null)
  const [expandedGroup, setExpandedGroup] = useState<number | null>(null)
  const [activeDwellId, setActiveDwellId] = useState<string | null>(null)

  const handleChar = useCallback((c: string) => {
    setTypedText((prev) => prev + c)
    setExpandedGroup(null)
  }, [setTypedText])

  const handleSpace = useCallback(() => {
    setTypedText((prev) => prev + " ")
    setExpandedGroup(null)
  }, [setTypedText])

  const handleBackspace = useCallback(() => {
    setTypedText((prev) => prev.slice(0, -1))
    setExpandedGroup(null)
  }, [setTypedText])

  const handleEnter = useCallback(() => {
    setTypedText((prev) => prev + "\n")
    setExpandedGroup(null)
  }, [setTypedText])

  const handleGroupHover = useCallback((groupIndex: number) => {
    setHoveredGroup(groupIndex)
    setTimeout(() => setExpandedGroup(groupIndex), 300)
  }, [])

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
    <div className="bg-[#f8f9fa] rounded-2xl shadow-xl p-5 flex flex-col gap-3" style={{ minWidth: 820 }}>
      <div className="flex gap-5">
      {/* 왼쪽: 한글 버튼 + 알파벳 배열 */}
      <div className="flex flex-col gap-3 flex-1">
        <DwellPieProgress {...dwellProps("haneng")} size={54} duration={2000} onDwellComplete={() => onSwitchLanguage?.()}>
          <button className="w-[80px] h-[54px] rounded-lg bg-[#0566FF] text-white text-base font-bold">
            한글
          </button>
        </DwellPieProgress>
        {/* 알파벳 배열 - Del/Enter가 위로 올라가서 빈 공간 활용 */}
        <div className="bg-[#e8f0ff] rounded-2xl p-4 flex flex-col items-center gap-3" style={{ minWidth: 520 }}>
          <div className="flex justify-center">
            <LetterGroupCircle dwellProps={dwellProps} gaze={gaze} group={LETTER_GROUPS[0]} groupIndex={0} hoveredGroup={hoveredGroup} expandedGroup={expandedGroup} onHover={handleGroupHover} onLeave={() => setHoveredGroup(null)} onChar={handleChar} onClose={() => setExpandedGroup(null)} />
          </div>
          <div className="flex justify-center gap-20">
            <LetterGroupCircle dwellProps={dwellProps} gaze={gaze} group={LETTER_GROUPS[1]} groupIndex={1} hoveredGroup={hoveredGroup} expandedGroup={expandedGroup} onHover={handleGroupHover} onLeave={() => setHoveredGroup(null)} onChar={handleChar} onClose={() => setExpandedGroup(null)} />
            <LetterGroupCircle dwellProps={dwellProps} gaze={gaze} group={LETTER_GROUPS[2]} groupIndex={2} hoveredGroup={hoveredGroup} expandedGroup={expandedGroup} onHover={handleGroupHover} onLeave={() => setHoveredGroup(null)} onChar={handleChar} onClose={() => setExpandedGroup(null)} />
          </div>
          <div className="flex justify-center gap-20">
            <LetterGroupCircle dwellProps={dwellProps} gaze={gaze} group={LETTER_GROUPS[3]} groupIndex={3} hoveredGroup={hoveredGroup} expandedGroup={expandedGroup} onHover={handleGroupHover} onLeave={() => setHoveredGroup(null)} onChar={handleChar} onClose={() => setExpandedGroup(null)} />
            <LetterGroupCircle dwellProps={dwellProps} gaze={gaze} group={LETTER_GROUPS[4]} groupIndex={4} hoveredGroup={hoveredGroup} expandedGroup={expandedGroup} onHover={handleGroupHover} onLeave={() => setHoveredGroup(null)} onChar={handleChar} onClose={() => setExpandedGroup(null)} />
          </div>
          <div className="flex justify-center gap-10">
            <LetterGroupCircle dwellProps={dwellProps} gaze={gaze} group={LETTER_GROUPS[5]} groupIndex={5} hoveredGroup={hoveredGroup} expandedGroup={expandedGroup} onHover={handleGroupHover} onLeave={() => setHoveredGroup(null)} onChar={handleChar} onClose={() => setExpandedGroup(null)} />
            <LetterGroupCircle dwellProps={dwellProps} gaze={gaze} group={LETTER_GROUPS[6]} groupIndex={6} hoveredGroup={hoveredGroup} expandedGroup={expandedGroup} onHover={handleGroupHover} onLeave={() => setHoveredGroup(null)} onChar={handleChar} onClose={() => setExpandedGroup(null)} />
          </div>
        </div>
      </div>
      {/* 오른쪽: Del, Enter, Space - 한글 키보드 옆에 나란히 */}
      <div className="flex flex-col gap-2 justify-start pt-10">
        <div className="flex gap-2">
          <DwellPieProgress {...dwellProps("del")} size={50} duration={2000} onDwellComplete={handleBackspace}>
            <button className="w-[80px] h-[56px] rounded-xl bg-[#ef4444] text-white text-sm font-bold">
              Del
            </button>
          </DwellPieProgress>
          <DwellPieProgress {...dwellProps("enter")} size={50} duration={2000} onDwellComplete={handleEnter}>
            <button className="w-[80px] h-[56px] rounded-xl bg-[#0566FF] text-white text-sm font-bold">
              Enter
            </button>
          </DwellPieProgress>
        </div>
        <DwellPieProgress {...dwellProps("space")} size={50} duration={2000} onDwellComplete={handleSpace} className="w-full">
          <button className="w-[172px] h-[56px] rounded-xl bg-white text-[#9ca3af] text-base font-medium shadow-md">
            SPACE
          </button>
        </DwellPieProgress>
      </div>
      </div>
      <div className="flex gap-1.5 flex-wrap justify-center">
        {PUNCTUATION_ROW.map((p) => (
          <DwellPieProgress {...dwellProps(`punct-${p}`)} key={p} size={40} duration={2000} onDwellComplete={() => handleChar(p)}>
            <button className="w-[40px] h-[40px] rounded-md bg-[#e5e7eb] text-[#333] text-xs font-medium">
              {p}
            </button>
          </DwellPieProgress>
        ))}
      </div>
    </div>
  )
}

"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import RadialMenu from "./radial-menu"
import ShortcutButtons from "./shortcut-buttons"
import StatusIndicator from "./status-indicator"
import CopyPopup from "./copy-popup"
import VirtualKeyboard from "./virtual-keyboard"
import EnglishKeyboard from "./english-keyboard"
import { toast } from "sonner"

export default function EyeMouseUI() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [activeFunction, setActiveFunction] = useState("cursor")
  const [showCopyPopup, setShowCopyPopup] = useState(false)
  const [showKeyboard, setShowKeyboard] = useState(false)
  const [keyboardLang, setKeyboardLang] = useState<"ko" | "en">("ko")
  const [copyProgress, setCopyProgress] = useState(0)
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Position state -- driven by main circle's yellow half completion
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDraggable, setIsDraggable] = useState(false)

  // Center on mount
  useEffect(() => {
    setPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    })
  }, [])

  // Mouse move listener for following cursor when draggable
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggable) return
      // UI follows cursor position
      setPosition({
        x: e.clientX,
        y: e.clientY,
      })
    }

    if (isDraggable) {
      window.addEventListener("mousemove", handleMouseMove)
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
    }
  }, [isDraggable])

  // When yellow half of center button completes, enable cursor follow mode
  const handleCenterHalfComplete = useCallback(() => {
    setIsDraggable(true)
  }, [])

  // When the full ring completes (blue half done), toggle menu and disable cursor follow
  const handleToggle = useCallback(() => {
    setIsMenuOpen((prev) => !prev)
    setIsDraggable(false)
  }, [])

  const handleSelectFunction = useCallback((id: string) => {
    setActiveFunction(id)
    if (id === "drag-partial") {
      startCopyTimer()
    }
    if (id === "keyboard") {
      setShowKeyboard(true)
      setIsMenuOpen(false)
    }
  }, [])

  const startCopyTimer = () => {
    setCopyProgress(0)
    setShowCopyPopup(true)
    if (progressRef.current) clearInterval(progressRef.current)

    let progress = 0
    progressRef.current = setInterval(() => {
      progress += 5
      setCopyProgress(progress)
      if (progress >= 100) {
        if (progressRef.current) clearInterval(progressRef.current)
      }
    }, 100)
  }

  const handleCopyConfirm = () => {
    setShowCopyPopup(false)
    setCopyProgress(0)
    if (progressRef.current) clearInterval(progressRef.current)
    toast.success("복사 시작 지점이 설정되었습니다")
  }

  const handleCopyCancel = () => {
    setShowCopyPopup(false)
    setCopyProgress(0)
    if (progressRef.current) clearInterval(progressRef.current)
    setActiveFunction("cursor")
  }

  const handleBack = useCallback(() => {
    toast("뒤로가기", { description: "이전 페이지로 이동합니다" })
  }, [])

  const handleRefresh = useCallback(() => {
    toast("새로고침", { description: "페이지를 새로고침합니다" })
  }, [])

  const handleViewAll = useCallback(() => {
    toast("전체창보기", { description: "모든 창을 한눈에 봅니다 (F3)" })
  }, [])

  useEffect(() => {
    return () => {
      if (progressRef.current) clearInterval(progressRef.current)
    }
  }, [])

  return (
    <>
      <CopyPopup
        isVisible={showCopyPopup}
        onConfirm={handleCopyConfirm}
        onCancel={handleCopyCancel}
        progress={copyProgress}
      />

      {showKeyboard && keyboardLang === "ko" && (
        <VirtualKeyboard
          onClose={() => {
            setShowKeyboard(false)
            setActiveFunction("cursor")
          }}
          onSwitchLanguage={() => setKeyboardLang("en")}
        />
      )}

      {showKeyboard && keyboardLang === "en" && (
        <EnglishKeyboard
          onClose={() => {
            setShowKeyboard(false)
            setActiveFunction("cursor")
          }}
          onSwitchLanguage={() => setKeyboardLang("ko")}
        />
      )}

      {/* Movable group container */}
      <div
        className="fixed z-40"
        style={{
          left: position.x,
          top: position.y,
          transform: "translate(-50%, -50%)",
          cursor: isDraggable ? "move" : "default",
        }}
      >
        {/* Vertical flex layout: Shortcuts -> Eye Button -> Status */}
        <div className="flex flex-col items-center gap-2">
          {/* Shortcut buttons - directly above the Eye button */}
          <ShortcutButtons
            isMenuOpen={isMenuOpen}
            isDraggable={isDraggable}
            onBack={handleBack}
            onRefresh={handleRefresh}
            onViewAll={handleViewAll}
          />

          {/* Avatar button (Radial menu) */}
          <RadialMenu
            isOpen={isMenuOpen}
            onToggle={handleToggle}
            activeFunction={activeFunction}
            onSelectFunction={handleSelectFunction}
            onCenterHalfComplete={handleCenterHalfComplete}
            isDraggable={isDraggable}
            avatarSrc="/images/avatar-tennis.png"
          />

          {/* Status indicator - right below the Eye button */}
          <StatusIndicator
            activeFunction={activeFunction}
            isMenuOpen={isMenuOpen}
          />
        </div>
      </div>
    </>
  )
}

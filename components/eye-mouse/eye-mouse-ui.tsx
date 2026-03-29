"use client"

import { useState, useCallback, useEffect } from "react"
import RadialMenu from "./radial-menu"
import ShortcutButtons from "./shortcut-buttons"
import StatusIndicator from "./status-indicator"
import VirtualKeyboard from "./virtual-keyboard"
import EnglishKeyboard from "./english-keyboard"
import { toast } from "sonner"

export default function EyeMouseUI() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [activeFunction, setActiveFunction] = useState("cursor")
  const [showKeyboard, setShowKeyboard] = useState(false)
  const [keyboardLang, setKeyboardLang] = useState<"ko" | "en">("ko")

  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDraggable, setIsDraggable] = useState(false)

  useEffect(() => {
    setPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    })
  }, [])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggable) return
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

  const handleCenterHalfComplete = useCallback(() => {
    setIsDraggable(true)
  }, [])

  const handleToggle = useCallback(() => {
    setIsMenuOpen((prev) => !prev)
    setIsDraggable(false)
  }, [])

  const handleSelectFunction = useCallback((id: string) => {
    setActiveFunction(id)
    if (id === "keyboard") {
      setShowKeyboard(true)
      setIsMenuOpen(false)
    }
  }, [])

  const handleBack = useCallback(() => {
    toast("뒤로가기", { description: "이전 페이지로 이동합니다" })
  }, [])

  const handleRefresh = useCallback(() => {
    toast("새로고침", { description: "페이지를 새로고침합니다" })
  }, [])

  const handleViewAll = useCallback(() => {
    toast("전체창보기", { description: "모든 창을 한눈에 봅니다 (F3)" })
  }, [])

  const closeKeyboard = useCallback(() => {
    setShowKeyboard(false)
    setActiveFunction("cursor")
  }, [])

  return (
    <>
      {showKeyboard && keyboardLang === "ko" && (
        <VirtualKeyboard onClose={closeKeyboard} onSwitchLanguage={() => setKeyboardLang("en")} />
      )}

      {showKeyboard && keyboardLang === "en" && (
        <EnglishKeyboard onClose={closeKeyboard} onSwitchLanguage={() => setKeyboardLang("ko")} />
      )}

      <div
        className="fixed z-40"
        style={{
          left: position.x,
          top: position.y,
          transform: "translate(-50%, -50%)",
          cursor: isDraggable ? "move" : "default",
        }}
      >
        <div className="flex flex-col items-center gap-4">
          <ShortcutButtons isMenuOpen={isMenuOpen} isDraggable={isDraggable} onBack={handleBack} onRefresh={handleRefresh} onViewAll={handleViewAll} />

          <RadialMenu
            isOpen={isMenuOpen}
            onToggle={handleToggle}
            activeFunction={activeFunction}
            onSelectFunction={handleSelectFunction}
            onCenterHalfComplete={handleCenterHalfComplete}
            isDraggable={isDraggable}
            avatarSrc="/images/avatar-tennis.png"
          />

          <StatusIndicator activeFunction={activeFunction} isMenuOpen={isMenuOpen} />
        </div>
      </div>
    </>
  )
}

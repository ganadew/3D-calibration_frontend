"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

interface SettingsContextType {
  darkMode: boolean
  setDarkMode: (value: boolean) => void
  ttsVoice: "female" | "male"
  setTtsVoice: (value: "female" | "male") => void
  pointerColor: string
  setPointerColor: (value: string) => void
  speakText: (text: string) => void
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [darkMode, setDarkMode] = useState(false)
  const [ttsVoice, setTtsVoice] = useState<"female" | "male">("female")
  const [pointerColor, setPointerColor] = useState("black")

  // 다크모드는 각 컴포넌트에서 darkMode 상태를 사용하여 직접 적용

  // 마우스 포인터 색상 적용
  useEffect(() => {
    const colors: Record<string, string> = {
      black: "#000000",
      red: "#EF4444",
      yellow: "#EAB308",
      green: "#22C55E",
      blue: "#3B82F6",
    }
    
    // 커스텀 커서 스타일 적용
    const cursorColor = colors[pointerColor] || colors.black
    const cursorSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='${cursorColor}'><path d='M4 4l16 8-8 2-2 8z'/></svg>`
    const pointerSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='${cursorColor}'><path d='M7 2l10 10-4 1-1 4-5-15z'/></svg>`
    const encodedCursor = `url("data:image/svg+xml,${encodeURIComponent(cursorSvg)}") 0 0, auto`
    const encodedPointer = `url("data:image/svg+xml,${encodeURIComponent(pointerSvg)}") 6 0, pointer`
    
    // 모든 요소에 커서 스타일 적용을 위한 style 태그 생성
    const styleId = "custom-cursor-style"
    let styleEl = document.getElementById(styleId) as HTMLStyleElement
    if (!styleEl) {
      styleEl = document.createElement("style")
      styleEl.id = styleId
      document.head.appendChild(styleEl)
    }
    
    styleEl.textContent = `
      * { cursor: ${encodedCursor} !important; }
      a, button, [role="button"], input[type="submit"], input[type="button"], 
      input[type="checkbox"], input[type="radio"], select, label[for], 
      [onclick], [tabindex]:not([tabindex="-1"]) { cursor: ${encodedPointer} !important; }
    `
    
    return () => {
      if (styleEl && styleEl.parentNode) {
        styleEl.parentNode.removeChild(styleEl)
      }
    }
  }, [pointerColor])

  // TTS 함수
  const speakText = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      // 이전 음성 중지
      window.speechSynthesis.cancel()
      
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = "ko-KR"
      
      // 음성 선택
      const voices = window.speechSynthesis.getVoices()
      const koreanVoices = voices.filter(v => v.lang.includes("ko"))
      
      if (koreanVoices.length > 0) {
        if (ttsVoice === "female") {
          // 여성 음성 찾기 (일반적으로 이름에 female, woman, 여성 등이 포함)
          const femaleVoice = koreanVoices.find(v => 
            v.name.toLowerCase().includes("female") || 
            v.name.toLowerCase().includes("woman") ||
            v.name.includes("여성") ||
            v.name.includes("Yuna") ||
            v.name.includes("Sora")
          ) || koreanVoices[0]
          utterance.voice = femaleVoice
        } else {
          // 남성 음성 찾기
          const maleVoice = koreanVoices.find(v => 
            v.name.toLowerCase().includes("male") || 
            v.name.toLowerCase().includes("man") ||
            v.name.includes("남성") ||
            v.name.includes("Jihun")
          ) || koreanVoices[koreanVoices.length > 1 ? 1 : 0]
          utterance.voice = maleVoice
        }
      }
      
      // 음성 특성 조정
      utterance.pitch = ttsVoice === "female" ? 1.1 : 0.9
      utterance.rate = 0.9
      
      window.speechSynthesis.speak(utterance)
    }
  }

  return (
    <SettingsContext.Provider value={{ 
      darkMode, 
      setDarkMode, 
      ttsVoice, 
      setTtsVoice, 
      pointerColor, 
      setPointerColor,
      speakText 
    }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider")
  }
  return context
}

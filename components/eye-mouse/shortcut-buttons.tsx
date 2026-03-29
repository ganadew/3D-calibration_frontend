"use client"

import { cn } from "@/lib/utils"
import Image from "next/image"
import DwellProgressRing from "./dwell-progress-ring"

interface ShortcutButtonsProps {
  isMenuOpen: boolean
  isDraggable?: boolean
  onBack: () => void
  onRefresh: () => void
  onViewAll: () => void
}

// Icon paths
const BACK_ICON = "/images/back.png"
const REFRESH_ICON = "/images/new.png"
const FULLSCREEN_ICON = "/images/total.png"

// Shadow style for circles: y-offset 8px, blur 4px, color #82D3FF
const circleShadowStyle = {
  boxShadow: "0 8px 4px #82D3FF",
}

export default function ShortcutButtons({
  isMenuOpen,
  isDraggable = false,
  onBack,
  onRefresh,
  onViewAll,
}: ShortcutButtonsProps) {
  return (
    <div
      className={cn(
        "transition-all duration-500",
        isMenuOpen
          ? "opacity-0 scale-75 pointer-events-none"
          : "opacity-100 scale-100"
      )}
    >

      {/* Horizontal flex layout - simple row of 3 buttons */}
      <div className="flex items-end justify-center gap-3">
        {/* Left - Back */}
        <div className="flex flex-col items-center gap-1">
          <DwellProgressRing
            size={56}
            strokeWidth={3}
            duration={1000}
            color="#00B550"
            onDwellComplete={onBack}
          >
            <button
              className="flex items-center justify-center w-[46px] h-[46px] rounded-full bg-white border-2 border-[#e5e7eb] text-[#0566FF] hover:bg-[#e8f0ff] transition-all duration-200"
              style={circleShadowStyle}
              aria-label="뒤로가기"
            >
              <Image src={BACK_ICON} alt="뒤로가기" width={24} height={24} />
            </button>
          </DwellProgressRing>
          <span className="text-[10px] font-medium text-[#6b7280]">뒤로가기</span>
        </div>

        {/* Center - Refresh */}
        <div className="flex flex-col items-center gap-1">
          <DwellProgressRing
            size={60}
            strokeWidth={3}
            duration={1000}
            color="#00B550"
            onDwellComplete={onRefresh}
          >
            <button
              className="flex items-center justify-center w-[50px] h-[50px] rounded-full bg-white border-2 border-[#e5e7eb] text-[#0566FF] hover:bg-[#e8f0ff] transition-all duration-200"
              style={circleShadowStyle}
              aria-label="새로고침"
            >
              <Image src={REFRESH_ICON} alt="새로고침" width={26} height={26} />
            </button>
          </DwellProgressRing>
          <span className="text-[10px] font-medium text-[#6b7280]">새로고침</span>
        </div>

        {/* Right - View All */}
        <div className="flex flex-col items-center gap-1">
          <DwellProgressRing
            size={56}
            strokeWidth={3}
            duration={1000}
            color="#00B550"
            onDwellComplete={onViewAll}
          >
            <button
              className="flex items-center justify-center w-[46px] h-[46px] rounded-full bg-white border-2 border-[#e5e7eb] text-[#0566FF] hover:bg-[#e8f0ff] transition-all duration-200"
              style={circleShadowStyle}
              aria-label="전체창보기"
            >
              <Image src={FULLSCREEN_ICON} alt="전체창보기" width={24} height={24} />
            </button>
          </DwellProgressRing>
          <span className="text-[10px] font-medium text-[#6b7280]">전체 창 보기</span>
        </div>
      </div>
    </div>
  )
}

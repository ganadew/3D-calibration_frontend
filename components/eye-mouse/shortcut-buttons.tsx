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
  boxShadow: "0 8px 4px rgba(130, 211, 255, 0.35)",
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
      <div className="relative" style={{ width: 280, height: 180 }}>

  {/* 새로고침 - 상단 중앙 */}
  <div className="absolute flex flex-col items-center gap-1" style={{ left: '50%', top: 0, transform: 'translateX(-50%)' }}>
    <DwellProgressRing size={74} strokeWidth={3} duration={1000} color="#00B550" onDwellComplete={onRefresh}>
      <button
        className="flex items-center justify-center w-[62px] h-[62px] rounded-full bg-white border-2 border-[#e5e7eb] text-[#0566FF] hover:bg-[#e8f0ff] transition-all duration-200"
        style={circleShadowStyle}
        aria-label="새로고침"
      >
        <Image src={REFRESH_ICON} alt="새로고침" width={30} height={30} />
      </button>
    </DwellProgressRing>
    <span className="text-[11px] font-medium text-[#6b7280]">새로고침</span>
  </div>

  {/* 뒤로가기 - 좌하단 */}
  <div className="absolute flex flex-col items-center gap-1" style={{ left: 0, top: 85 }}>
    <DwellProgressRing size={70} strokeWidth={3} duration={1000} color="#00B550" onDwellComplete={onBack}>
      <button
        className="flex items-center justify-center w-[58px] h-[58px] rounded-full bg-white border-2 border-[#e5e7eb] text-[#0566FF] hover:bg-[#e8f0ff] transition-all duration-200"
        style={circleShadowStyle}
        aria-label="뒤로가기"
      >
        <Image src={BACK_ICON} alt="뒤로가기" width={28} height={28} />
      </button>
    </DwellProgressRing>
    <span className="text-[11px] font-medium text-[#6b7280]">뒤로가기</span>
  </div>

  {/* 전체창보기 - 우하단 */}
  <div className="absolute flex flex-col items-center gap-1" style={{ right: 0, top: 85 }}>
    <DwellProgressRing size={70} strokeWidth={3} duration={1000} color="#00B550" onDwellComplete={onViewAll}>
      <button
        className="flex items-center justify-center w-[58px] h-[58px] rounded-full bg-white border-2 border-[#e5e7eb] text-[#0566FF] hover:bg-[#e8f0ff] transition-all duration-200"
        style={circleShadowStyle}
        aria-label="전체창보기"
      >
        <Image src={FULLSCREEN_ICON} alt="전체창보기" width={28} height={28} />
      </button>
    </DwellProgressRing>
    <span className="text-[11px] font-medium text-[#6b7280]">전체 창 보기</span>
  </div>

</div>

        
      </div>
  )
}

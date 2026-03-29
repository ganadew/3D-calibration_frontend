"use client"

import { cn } from "@/lib/utils"
import {
  MousePointer2,
  ArrowUpDown,
  ZoomIn,
  MousePointerClick,
  Hand,
  GripVertical,
  Copy,
  Clipboard,
  MousePointer,
  Keyboard,
} from "lucide-react"

const functionMeta: Record<string, { label: string; icon: React.ReactNode }> = {
  cursor: { label: "기본 커서", icon: <MousePointer2 size={16} /> },
  scroll: { label: "스크롤", icon: <ArrowUpDown size={16} /> },
  zoom: { label: "확대", icon: <ZoomIn size={16} /> },
  "right-click": { label: "우클릭", icon: <MousePointerClick size={16} /> },
  "left-click": { label: "좌클릭", icon: <Hand size={16} /> },
  "drag-full": { label: "전문 복사", icon: <GripVertical size={16} /> },
  "drag-partial": { label: "일부 복사", icon: <Copy size={16} /> },
  paste: { label: "붙여넣기", icon: <Clipboard size={16} /> },
  "double-click": { label: "더블클릭", icon: <MousePointer size={16} /> },
  keyboard: { label: "가상키보드", icon: <Keyboard size={16} /> },
}

interface StatusIndicatorProps {
  activeFunction: string
  isMenuOpen: boolean
}

export default function StatusIndicator({
  activeFunction,
  isMenuOpen,
}: StatusIndicatorProps) {
  const meta = functionMeta[activeFunction]

  if (!meta) return null

  return (
    <div
      className={cn(
        "transition-all duration-300",
        isMenuOpen ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
      )}
    >
      <div className="flex items-center gap-2 bg-white rounded-full shadow-sm border border-[#e5e7eb] px-5 py-2.5">
        <div className="text-[#0566FF]">{meta.icon}</div>
        <span className="text-sm font-medium text-[#1a1a1a]">
          {meta.label}
        </span>
        <div className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse" />
      </div>
    </div>
  )
}

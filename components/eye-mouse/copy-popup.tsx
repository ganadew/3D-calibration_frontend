"use client"

import { cn } from "@/lib/utils"
import { Copy, X } from "lucide-react"

interface CopyPopupProps {
  isVisible: boolean
  onConfirm: () => void
  onCancel: () => void
  progress: number
}

export default function CopyPopup({
  isVisible,
  onConfirm,
  onCancel,
  progress,
}: CopyPopupProps) {
  return (
    <div
      className={cn(
        "fixed top-8 left-1/2 -translate-x-1/2 z-50 transition-all duration-300",
        isVisible
          ? "opacity-100 translate-y-0"
          : "opacity-0 -translate-y-4 pointer-events-none"
      )}
    >
      <div className="flex items-center gap-3 bg-white rounded-2xl shadow-xl border border-[#e5e7eb] px-5 py-3.5">
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#e8f0ff]">
          <Copy size={18} className="text-[#0566FF]" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-[#1a1a1a]">
            여기부터 복사할까요?
          </span>
          <div className="w-32 h-1.5 bg-[#e5e7eb] rounded-full mt-1.5 overflow-hidden">
            <div
              className="h-full bg-[#0566FF] rounded-full transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-2 ml-2">
          <button
            onClick={onConfirm}
            className="text-xs font-medium text-white bg-[#0566FF] rounded-lg px-3 py-1.5 hover:bg-[#0450CC] transition-colors"
          >
            확인
          </button>
          <button
            onClick={onCancel}
            className="flex items-center justify-center w-7 h-7 rounded-full hover:bg-[#f5f5f5] transition-colors text-[#6b7280]"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}

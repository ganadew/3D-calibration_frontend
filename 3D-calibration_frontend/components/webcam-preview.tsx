"use client"

import { useState } from "react"

/**
 * 브라우저에서 직접 연 카메라 미리보기.
 * (AWS 서버에는 물리 카메라/GUI가 없으므로 서버 프레임 수신 방식은 사용하지 않습니다.)
 */
interface WebcamPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>
  isConnected: boolean
  connectionError?: string | null
  cameraError?: string | null
  className?: string
}

export default function WebcamPreview({
  videoRef,
  isConnected,
  connectionError,
  cameraError,
  className = "",
}: WebcamPreviewProps) {
  const [showPreview, setShowPreview] = useState(true)

  return (
    <div
      className={`absolute z-30 overflow-hidden rounded-xl border-2 border-[#0566FF]/40 bg-black/80 shadow-xl ${className}`}
      style={{ right: 24, top: 24 }}
    >
      <div className="flex items-center justify-between px-3 py-1.5 bg-black/50">
        <span className="text-xs font-medium text-white/90">
          {isConnected
            ? "웹캠 (시선 추적 중)"
            : connectionError
              ? `연결 실패: ${connectionError}`
              : "백엔드 연결 대기..."}
        </span>
        <button
          type="button"
          onClick={() => setShowPreview((p) => !p)}
          className="text-white/70 hover:text-white text-xs"
          aria-label={showPreview ? "미리보기 숨기기" : "미리보기 보기"}
        >
          {showPreview ? "접기" : "펼치기"}
        </button>
      </div>
      {showPreview && (
        <div className="relative" style={{ width: 320, height: 240 }}>
          <video
            ref={videoRef as any}
            className="w-full h-full object-cover"
            muted
            playsInline
            autoPlay
          />
          {cameraError && (
            <div className="absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-1 bg-black/60 text-center text-white/60 text-sm">
              {cameraError ? (
                <>
                  <span>카메라 오류</span>
                  <span className="text-xs text-white/40">{cameraError}</span>
                </>
              ) : (
                <>
                  <span>백엔드를 실행해주세요</span>
                  <span className="text-xs text-white/40">cd backend && python core_only.py</span>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

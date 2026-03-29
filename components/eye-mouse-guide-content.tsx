"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"

const videoGuides = [
  { id: 1, title: "클릭 시간 조절하는 법", thumbnail: "/images/video-thumb-1.png" },
  { id: 2, title: "가상키보드 사용 영상", thumbnail: "/images/video-thumb-2.png" },
  { id: 3, title: "확장프로그램 설치법", thumbnail: "/images/video-thumb-3.png" },
  { id: 4, title: "원형 ui 사용방법", thumbnail: "/images/video-thumb-4.png" },
]

export function EyeMouseGuideContent() {
  const router = useRouter()
  const [selectedVideo, setSelectedVideo] = useState<typeof videoGuides[0] | null>(null)

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* 헤더 */}
      <header className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
        <div className="flex items-center gap-6">
          <Image
            src="/images/logo.png"
            alt="Focus2 로고"
            width={120}
            height={50}
            style={{ width: 120, height: 'auto' }}
          />
          {!selectedVideo && (
            <button
              onClick={() => router.push("/settings")}
              className="text-2xl font-bold"
              style={{ color: "#165ED2" }}
            >
              {"<"}
            </button>
          )}
          <h1 className="text-xl font-semibold text-foreground">아이마우스 사용법</h1>
        </div>
        <Link 
          href="/home" 
          className="text-lg font-medium text-foreground hover:opacity-70"
        >
          홈
        </Link>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="flex flex-1 p-6" style={{ backgroundColor: "#E0EAFF" }}>
        {selectedVideo ? (
          /* 확대된 비디오 뷰 */
          <div className="flex-1 rounded-2xl bg-blue-50/80 p-6">
            <div className="flex items-center gap-4 mb-4">
              <button
                onClick={() => setSelectedVideo(null)}
                className="text-2xl font-bold"
                style={{ color: "#165ED2" }}
              >
                {"<"}
              </button>
              <h2 className="text-xl font-semibold text-foreground">{selectedVideo.title}</h2>
            </div>
            
            {/* 확대된 비디오 영역 */}
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border-4 border-white bg-gray-100 shadow-lg">
              {/* 비디오 플레이어 영역 - 나중에 실제 비디오로 교체 */}
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
                <div className="flex flex-col items-center gap-4">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/80 shadow-lg">
                    <svg
                      width="40"
                      height="40"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="ml-1"
                    >
                      <path
                        d="M8 5v14l11-7L8 5z"
                        fill="#165ED2"
                      />
                    </svg>
                  </div>
                  <p className="text-gray-500">동영상을 재생하려면 클릭하세요</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* 비디오 그리드 뷰 */
          <div className="flex-1">
            <div className="grid grid-cols-2 gap-6">
              {videoGuides.map((video) => (
                <div key={video.id} className="flex flex-col items-center">
                  <button
                    onClick={() => setSelectedVideo(video)}
                    className="relative aspect-video w-full overflow-hidden rounded-2xl border-4 border-white bg-gray-100 shadow-md transition-transform hover:scale-[1.02]"
                  >
                    {/* 비디오 썸네일 영역 */}
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/80 shadow-lg">
                        <svg
                          width="32"
                          height="32"
                          viewBox="0 0 24 24"
                          fill="none"
                          className="ml-1"
                        >
                          <path
                            d="M8 5v14l11-7L8 5z"
                            fill="#165ED2"
                          />
                        </svg>
                      </div>
                    </div>
                  </button>
                  <p className="mt-3 text-center text-lg font-medium text-foreground">
                    {video.title}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

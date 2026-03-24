"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useProfile } from "@/contexts/profile-context"

interface TTSCard {
  id: number
  text: string
  isDeleted: boolean
  bgColor: string
}

export default function HomeContent() {
  const router = useRouter()
  const { selectedProfile } = useProfile()
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [selectedGender, setSelectedGender] = useState<"female" | "male">("female")
  
  // TTS 카드 상태 관리
  const [ttsCards, setTtsCards] = useState<TTSCard[]>([
    { id: 1, text: "목말라요", isDeleted: false, bgColor: "#C3DEF2" },
    { id: 2, text: "다리가 가려워요", isDeleted: false, bgColor: "#C3DEF2" },
    { id: 3, text: "자세가 불편해요", isDeleted: false, bgColor: "#FFFBDF" },
    { id: 4, text: "소리 좀 키워주세요", isDeleted: false, bgColor: "#FFFBDF" },
    { id: 5, text: "감사합니다", isDeleted: false, bgColor: "#C3DEF2" },
    { id: 6, text: "직접 입력", isDeleted: false, bgColor: "#FFFBDF" },
  ])
  const [activeCardMenu, setActiveCardMenu] = useState<number | null>(null)
  const [editingCard, setEditingCard] = useState<number | null>(null)
  const [editText, setEditText] = useState("")

  // 카드 삭제
  const handleDeleteCard = (id: number) => {
    setTtsCards(cards => cards.map(card => 
      card.id === id ? { ...card, isDeleted: true } : card
    ))
    setActiveCardMenu(null)
  }

  // 카드 복원 (추가)
  const handleRestoreCard = (id: number) => {
    setTtsCards(cards => cards.map(card => 
      card.id === id ? { ...card, isDeleted: false } : card
    ))
  }

  // 카드 수정 시작
  const handleEditStart = (id: number, currentText: string) => {
    setEditingCard(id)
    setEditText(currentText)
    setActiveCardMenu(null)
  }

  // 카드 수정 완료
  const handleEditComplete = (id: number) => {
    if (editText.trim()) {
      setTtsCards(cards => cards.map(card => 
        card.id === id ? { ...card, text: editText.trim() } : card
      ))
    }
    setEditingCard(null)
    setEditText("")
  }

  const handleLogout = () => {
    router.push("/")
  }

  return (
    <div className="flex min-h-screen bg-white">
      {/* 왼쪽 사이드바 */}
      <aside className="w-48 border-r border-gray-200 p-4">
        <h3 className="mb-4 text-sm font-medium text-gray-500">주요 기능</h3>
        <nav className="flex flex-col gap-2">
          <Link
            href="/home"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium"
            style={{ backgroundColor: "#E8F4FD", color: "#165ED2" }}
          >
            <Image
              src="/images/home-icon.png"
              alt="홈"
              width={20}
              height={20}
              style={{ width: 20, height: 'auto' }}
            />
            홈
          </Link>
          <Link
            href="/calibration"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
          >
            <Image
              src="/images/game-icon.png"
              alt="캘리브레이션"
              width={20}
              height={20}
              style={{ width: 20, height: 'auto' }}
            />
            캘리브레이션 다시하기
          </Link>
          <Link
            href="/settings"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
          >
            <Image
              src="/images/settings-icon.png"
              alt="설정"
              width={20}
              height={20}
              style={{ width: 20, height: 'auto' }}
            />
            설정
          </Link>
        </nav>
      </aside>

      {/* 메인 컨텐츠 */}
      <main className="flex-1">
        {/* 헤더 */}
        <header className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div className="flex items-center gap-4">
            <Image
              src="/images/logo.png"
              alt="Focus2 로고"
              width={100}
              height={42}
              style={{ width: 100, height: 'auto' }}
            />
            <h1 className="text-xl font-semibold">홈</h1>
          </div>

          <div className="flex items-center gap-4">
            {/* 여성/남성 토글 */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedGender("female")}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  selectedGender === "female"
                    ? "border-2 text-pink-500"
                    : "border border-gray-300 text-gray-600"
                }`}
                style={selectedGender === "female" ? { borderColor: "#F472B6" } : {}}
              >
                <Image
                  src="/images/music-icon.png"
                  alt="음악"
                  width={16}
                  height={16}
                  style={{ width: 16, height: 'auto' }}
                />
                여성
              </button>
              <button
                onClick={() => setSelectedGender("male")}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  selectedGender === "male"
                    ? "border-2"
                    : "border border-gray-300 text-gray-600"
                }`}
                style={selectedGender === "male" ? { borderColor: "#165ED2", color: "#165ED2" } : {}}
              >
                <Image
                  src="/images/music-icon.png"
                  alt="음악"
                  width={16}
                  height={16}
                  style={{ width: 16, height: 'auto' }}
                />
                남성
              </button>
            </div>

            {/* 프로필 */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="h-12 w-12 overflow-hidden rounded-full border-2 border-gray-300"
              >
                <Image
                  src={selectedProfile.src}
                  alt={selectedProfile.alt}
                  width={48}
                  height={48}
                  className="object-cover"
                  style={{ width: 48, height: 48 }}
                />
              </button>

              {/* 프로필 드롭다운 메뉴 */}
              {showProfileMenu && (
                <div
                  className="absolute right-0 top-14 z-50 w-56 rounded-xl bg-white p-4 shadow-lg"
                  style={{ border: "2px solid #165ED2" }}
                >
                  {/* 프로필 정보 */}
                  <div className="mb-3 flex items-center gap-3 border-b border-gray-200 pb-3">
                    <Image
                      src={selectedProfile.src}
                      alt={selectedProfile.alt}
                      width={32}
                      height={32}
                      className="rounded-full"
                      style={{ width: 32, height: 32 }}
                    />
                    <span className="font-medium">하은</span>
                    <span>🪽</span>
                  </div>

                  {/* 메뉴 항목들 */}
                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={() => router.push("/settings")}
                      className="flex items-center gap-3 rounded-lg px-2 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                      </svg>
                      설정
                    </button>
                    <button 
                      onClick={() => router.push("/calibration")}
                      className="flex items-center gap-3 rounded-lg px-2 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <span className="ml-1"></span>
                      캘리브레이션 다시하기
                    </button>
                    <div className="my-1 border-t border-gray-200" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 rounded-lg px-2 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                      </svg>
                      로그 아웃
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* TTS 보드 */}
        <div className="p-8">
          <div className="grid grid-cols-2 gap-x-8 gap-y-6 mb-6 max-w-xl mx-auto">
            {ttsCards.map((card) => (
              <div key={card.id} className="relative">
                {card.isDeleted ? (
                  // 삭제된 카드 - 검은 점선 테두리
                  <button
                    onClick={() => handleRestoreCard(card.id)}
                    className="w-full rounded-2xl pt-2 pb-3 px-3 border-2 border-dashed border-gray-400 bg-white hover:bg-gray-50 transition-colors"
                    style={{ minHeight: "120px" }}
                  >
                    <div className="flex items-center justify-center h-full">
                      <span className="text-gray-400 text-sm">클릭하여 추가</span>
                    </div>
                  </button>
                ) : (
                  // 활성화된 카드
                  <div 
                    className="rounded-2xl pt-2 pb-3 px-3"
                    style={{ 
                      backgroundColor: card.bgColor,
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)"
                    }}
                  >
                    {/* ... 아이콘 - 외부 카드 오른쪽 상단 */}
                    <div className="flex items-center justify-end mb-1">
                      <button
                        onClick={() => setActiveCardMenu(activeCardMenu === card.id ? null : card.id)}
                        className="text-xl font-bold tracking-wider hover:opacity-70 transition-opacity px-1"
                        style={{ color: "#5C564F" }}
                      >
                        ...
                      </button>
                    </div>

                    {/* 카드 메뉴 (수정/삭제) */}
                    {activeCardMenu === card.id && (
                      <div 
                        className="absolute right-2 top-8 z-50 w-28 rounded-lg bg-white shadow-lg overflow-hidden"
                        style={{ border: "1px solid #E5E7EB" }}
                      >
                        <button
                          onClick={() => handleEditStart(card.id, card.text)}
                          className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                        >
                          수정
                        </button>
                        <button
                          onClick={() => handleDeleteCard(card.id)}
                          className="w-full px-3 py-2 text-left text-sm text-red-500 hover:bg-gray-100"
                        >
                          삭제
                        </button>
                      </div>
                    )}

                    {/* 내부 카드 */}
                    <div 
                      className="rounded-xl overflow-hidden"
                      style={{ 
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)"
                      }}
                    >
                      {/* 진한 회색 헤더 바 */}
                      <div 
                        className="h-7 rounded-t-xl" 
                        style={{ backgroundColor: "#8F877D" }} 
                      />
                      {/* 텍스트 영역 */}
                      <div className="py-5 px-3 text-center bg-white">
                        {editingCard === card.id ? (
                          <input
                            type="text"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            onBlur={() => handleEditComplete(card.id)}
                            onKeyDown={(e) => e.key === "Enter" && handleEditComplete(card.id)}
                            autoFocus
                            className="w-full text-center text-xl font-medium text-gray-700 outline-none border-b-2 border-blue-500"
                            style={{ fontFamily: "'MemomentKkukkukk', sans-serif" }}
                          />
                        ) : (
                          <span 
                            className="text-xl font-medium text-gray-700" 
                            style={{ fontFamily: "'MemomentKkukkukk', sans-serif" }}
                          >
                            {card.text}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        
      </main>
    </div>
  )
}

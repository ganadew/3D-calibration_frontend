"use client"

import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useProfile, profileOptions } from "@/contexts/profile-context"

export function ProfileSetupForm() {
  const router = useRouter()
  const { setSelectedProfile, setNickname: setGlobalNickname } = useProfile()
  const [selectedProfileId, setSelectedProfileId] = useState<number | null>(null)
  const [nickname, setNickname] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedProfileId && nickname.trim()) {
      const selected = profileOptions.find((p) => p.id === selectedProfileId)
      if (selected) {
        setSelectedProfile({
          id: selected.id,
          src: selected.src,
          alt: selected.alt,
        })
        setGlobalNickname(nickname.trim())
        router.push("/home")
      }
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6">
      {/* 로고 */}
      <div className="mb-10">
        <Image
          src="/images/logo.png"
          alt="Focus2 로고"
          width={240}
          height={100}
          priority
          style={{ width: 240, height: "auto" }}
        />
      </div>

      {/* 프로필 설정 폼 */}
      <form onSubmit={handleSubmit} className="w-full max-w-md">
        <h2 className="mb-6 text-lg font-medium text-foreground">프로필 설정</h2>

        {/* 프로필 선택 영역 */}
        <div
          className="mb-10 flex items-center justify-center gap-6 rounded-3xl p-6"
          style={{
            backgroundColor: "#FFF8E1",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
          }}
        >
          {profileOptions.map((profile) => (
            <button
              key={profile.id}
              type="button"
              onClick={() => setSelectedProfileId(profile.id)}
              className="relative rounded-full overflow-hidden transition-transform hover:scale-105"
              style={{
                width: 90,
                height: 90,
                border: selectedProfileId === profile.id ? "3px solid #285DB2" : "3px solid transparent",
                backgroundColor: "#FFF8E1",
              }}
            >
              <Image
                src={profile.src}
                alt={profile.alt}
                fill
                style={{ objectFit: "cover" }}
              />
            </button>
          ))}
        </div>

        {/* 닉네임 입력 */}
        <div className="mb-10">
          <div className="flex items-center gap-3 border-b-2 border-gray-400 pb-3">
            <Image
              src="/icons/person-icon.png"
              alt="사용자 아이콘"
              width={32}
              height={32}
              style={{ width: 32, height: "auto" }}
            />
            <input
              type="text"
              placeholder="닉네임"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full bg-transparent text-base text-foreground placeholder:text-gray-400 focus:outline-none"
              required
            />
          </div>
        </div>

        {/* 시작하기 버튼 */}
        <button
          type="submit"
          disabled={!selectedProfileId || !nickname.trim()}
          className="w-full rounded-full py-5 text-2xl font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{ backgroundColor: "#165ED2" }}
        >
          시작하기
        </button>
      </form>
    </div>
  )
}

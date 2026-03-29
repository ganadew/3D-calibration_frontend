"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // 로그인 성공 시 홈 페이지로 이동
    router.push("/home")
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
          style={{ width: 240, height: 'auto' }}
        />
      </div>

      {/* 로그인 폼 */}
      <form onSubmit={handleSubmit} className="w-full max-w-md">
        <h2 className="mb-8 text-lg font-medium text-foreground">
          회원정보를 입력하세요
        </h2>

        {/* 이메일 입력 */}
        <div className="mb-6">
          <div className="flex items-center gap-3 border-b-2 border-gray-400 pb-3">
            <Image
              src="/images/user-icon.png"
              alt="사용자 아이콘"
              width={32}
              height={32}
              style={{ width: 32, height: 'auto' }}
            />
            <input
              type="email"
              placeholder="이메일"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent text-base text-foreground placeholder:text-gray-400 focus:outline-none"
              required
            />
          </div>
        </div>

        {/* 비밀번호 입력 */}
        <div className="mb-10">
          <div className="flex items-center gap-3 border-b-2 border-gray-400 pb-3">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="shrink-0 text-foreground"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <circle cx="12" cy="16" r="1" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <input
              type="password"
              placeholder="비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent text-base text-foreground placeholder:text-gray-400 focus:outline-none"
              required
            />
          </div>
        </div>

        {/* 로그인 버튼 */}
        <button
          type="submit"
          className="w-full rounded-full py-5 text-2xl font-semibold text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: "#165ED2" }}
        >
          로그인
        </button>

        {/* 회원가입 링크 */}
        <div className="mt-6 flex items-center justify-center gap-2 text-sm">
          <span className="text-gray-500">아직 계정이 없으신가요?</span>
          <Link
            href="/signup"
            className="font-medium hover:underline"
            style={{ color: "#165ED2" }}
          >
            회원가입
          </Link>
        </div>
      </form>
    </div>
  )
}

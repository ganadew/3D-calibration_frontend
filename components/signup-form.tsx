"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"

export function SignupForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [name, setName] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [agreeToTerms, setAgreeToTerms] = useState(false)
  const [isPasswordValid, setIsPasswordValid] = useState(false)
  const [isPasswordConfirmed, setIsPasswordConfirmed] = useState(false)
  const [showConfirmField, setShowConfirmField] = useState(false)
  const [showNameField, setShowNameField] = useState(false)

  // 비밀번호 유효성 검사: 영문+숫자만, 4글자 이상
  useEffect(() => {
    const isValid = /^[a-zA-Z0-9]{4,}$/.test(password)
    setIsPasswordValid(isValid)
    if (isValid) {
      setShowConfirmField(true)
    }
  }, [password])

  // 비밀번호 확인
  useEffect(() => {
    if (confirmPassword && password === confirmPassword && isPasswordValid) {
      setIsPasswordConfirmed(true)
      setShowNameField(true)
    } else {
      setIsPasswordConfirmed(false)
    }
  }, [confirmPassword, password, isPasswordValid])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isPasswordValid && isPasswordConfirmed && agreeToTerms && name) {
      console.log("회원가입 완료:", { email, password, name })
      alert("회원가입이 완료되었습니다!")
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-white px-6 py-10">
      {/* 로고 */}
      <div className="mb-6">
        <Image
          src="/images/logo.png"
          alt="Focus2 로고"
          width={240}
          height={100}
          priority
          style={{ width: 240, height: 'auto' }}
        />
      </div>

      {/* 회원가입 폼 */}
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
        <div className="mb-4">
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
              type={showPassword ? "text" : "password"}
              placeholder="비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent text-base text-foreground placeholder:text-gray-400 focus:outline-none"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="shrink-0"
            >
              <Image
                src="/images/eye-off-icon.png"
                alt={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
                width={24}
                height={24}
                style={{ width: 24, height: 'auto' }}
              />
            </button>
          </div>
          
          {/* 비밀번호 유효성 표시 */}
          {password && (
            <div className="mt-2 flex items-center gap-2">
              {isPasswordValid ? (
                <>
                  <Image
                    src="/images/check-icon.png"
                    alt="체크"
                    width={16}
                    height={16}
                    style={{ width: 16, height: 'auto' }}
                  />
                  <span className="text-sm" style={{ color: "#165ED2" }}>
                    사용 가능한 비밀번호 입니다.
                  </span>
                </>
              ) : (
                <span className="text-sm text-red-500">
                  영문과 숫자만 사용하여 4자 이상 입력하세요.
                </span>
              )}
            </div>
          )}
        </div>

        {/* 비밀번호 확인 */}
        {showConfirmField && (
          <div className="mb-6">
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
                type={showConfirmPassword ? "text" : "password"}
                placeholder="비밀번호 한번 더 확인하기"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-transparent text-base text-foreground placeholder:text-gray-400 focus:outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="shrink-0"
              >
                <Image
                  src="/images/eye-off-icon.png"
                  alt={showConfirmPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
                  width={24}
                  height={24}
                  style={{ width: 24, height: 'auto' }}
                />
              </button>
            </div>
            
            {/* 비밀번호 일치 표시 */}
            {confirmPassword && (
              <div className="mt-2 flex items-center gap-2">
                {isPasswordConfirmed ? (
                  <>
                    <Image
                      src="/images/check-icon.png"
                      alt="체크"
                      width={16}
                      height={16}
                      style={{ width: 16, height: 'auto' }}
                    />
                    <span className="text-sm" style={{ color: "#165ED2" }}>
                      비밀번호가 일치합니다.
                    </span>
                  </>
                ) : (
                  <span className="text-sm text-red-500">
                    비밀번호가 일치하지 않습니다.
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* 이름 입력 */}
        {showNameField && (
          <div className="mb-8">
            <div className="flex items-center gap-3 border-b-2 border-gray-400 pb-3">
              <Image
                src="/images/user-icon.png"
                alt="사용자 아이콘"
                width={32}
                height={32}
                style={{ width: 32, height: 'auto' }}
              />
              <input
                type="text"
                placeholder="이름"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-transparent text-base text-foreground placeholder:text-gray-400 focus:outline-none"
                required
              />
            </div>
          </div>
        )}

        {/* 정보 수집 동의 */}
        {showNameField && (
          <div className="mb-8">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreeToTerms}
                onChange={(e) => setAgreeToTerms(e.target.checked)}
                className="h-5 w-5 rounded border-2 border-gray-400 accent-[#165ED2]"
              />
              <span className="text-sm text-foreground">
                정보 수집에 동의하시겠습니까?
              </span>
            </label>
          </div>
        )}

        {/* 가입하기 버튼 */}
        {showNameField && (
          <button
            type="submit"
            disabled={!isPasswordValid || !isPasswordConfirmed || !agreeToTerms || !name || !email}
            className="w-full rounded-full py-5 text-2xl font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: "#165ED2" }}
          >
            가입하기
          </button>
        )}

        {/* 로그인 링크 */}
        <div className="mt-6 flex items-center justify-center gap-2 text-sm">
          <span className="text-gray-500">이미 계정이 있으신가요?</span>
          <Link
            href="/"
            className="font-medium hover:underline"
            style={{ color: "#165ED2" }}
          >
            로그인
          </Link>
        </div>
      </form>
    </div>
  )
}

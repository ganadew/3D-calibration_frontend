"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

/** 아이디/비밀번호: 숫자·영어만, 4자 이상, 특수문자 불가 */
const ALPHANUMERIC_REGEX = /^[a-zA-Z0-9]+$/
const MIN_LENGTH = 4

function validateId(id: string): string | null {
  if (id.length < MIN_LENGTH) return `아이디는 ${MIN_LENGTH}자 이상이어야 합니다.`
  if (!ALPHANUMERIC_REGEX.test(id)) return "아이디는 숫자와 영어만 사용 가능합니다."
  return null
}

function validatePassword(password: string): string | null {
  if (password.length < MIN_LENGTH) return `비밀번호는 ${MIN_LENGTH}자 이상이어야 합니다.`
  if (!ALPHANUMERIC_REGEX.test(password)) return "비밀번호는 숫자와 영어만 사용 가능합니다."
  return null
}

interface SignUpPageProps {
  onSignUpSuccess: (userId: number) => void
}

export default function SignUpPage({ onSignUpSuccess }: SignUpPageProps) {
  const [id, setId] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const idError = validateId(id)
    if (idError) {
      setError(idError)
      return
    }

    const pwError = validatePassword(password)
    if (pwError) {
      setError(pwError)
      return
    }

    if (password !== confirmPassword) {
      setError("비밀번호가 일치하지 않습니다.")
      return
    }

    setLoading(true)
    try {
      const screenWidth = typeof window !== "undefined" ? window.innerWidth : 1920
      const screenHeight = typeof window !== "undefined" ? window.innerHeight : 1080
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: id, password, screenWidth, screenHeight }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? "회원가입에 실패했습니다.")
        return
      }

      onSignUpSuccess(data.userId)
    } catch {
      setError("서버 연결에 실패했습니다.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">회원가입</CardTitle>
          <CardDescription>
            아이디와 비밀번호를 입력해주세요. (숫자·영어만, 4자 이상)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">아이디</Label>
              <Input
                id="username"
                type="text"
                placeholder="아이디 (4자 이상)"
                value={id}
                onChange={(e) => setId(e.target.value)}
                autoComplete="username"
                disabled={loading}
                className="placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">비밀번호</Label>
              <Input
                id="password"
                type="password"
                placeholder="비밀번호 (4자 이상)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                disabled={loading}
                className="placeholder:text-muted-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">비밀번호 확인</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="비밀번호 다시 입력"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                disabled={loading}
                className="placeholder:text-muted-foreground"
              />
            </div>
            {error && (
              <p className="text-sm text-destructive font-medium">{error}</p>
            )}
            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? "가입 중..." : "가입하기"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

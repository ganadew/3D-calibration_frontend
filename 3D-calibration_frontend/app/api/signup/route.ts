import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import pool, { query } from "@/lib/db"

const ALPHANUMERIC_REGEX = /^[a-zA-Z0-9]+$/
const MIN_LENGTH = 4

function validateUsername(username: string): string | null {
  if (username.length < MIN_LENGTH) return `아이디는 ${MIN_LENGTH}자 이상이어야 합니다.`
  if (!ALPHANUMERIC_REGEX.test(username)) return "아이디는 숫자와 영어만 사용 가능합니다."
  return null
}

function validatePassword(password: string): string | null {
  if (password.length < MIN_LENGTH) return `비밀번호는 ${MIN_LENGTH}자 이상이어야 합니다.`
  if (!ALPHANUMERIC_REGEX.test(password)) return "비밀번호는 숫자와 영어만 사용 가능합니다."
  return null
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, password, screenWidth, screenHeight } = body

    if (!username || typeof username !== "string") {
      return NextResponse.json({ error: "아이디를 입력해주세요." }, { status: 400 })
    }
    if (!password || typeof password !== "string") {
      return NextResponse.json({ error: "비밀번호를 입력해주세요." }, { status: 400 })
    }

    const sw = typeof screenWidth === "number" && screenWidth > 0 ? Math.round(screenWidth) : 1920
    const sh = typeof screenHeight === "number" && screenHeight > 0 ? Math.round(screenHeight) : 1080

    const usernameError = validateUsername(username)
    if (usernameError) {
      return NextResponse.json({ error: usernameError }, { status: 400 })
    }

    const passwordError = validatePassword(password)
    if (passwordError) {
      return NextResponse.json({ error: passwordError }, { status: 400 })
    }

    const loginId = username.trim().toLowerCase()

    const { rows: existing } = await query<{ ID: number }>(
      "SELECT ID FROM users WHERE email = ?",
      [loginId]
    )

    if (existing.length > 0) {
      return NextResponse.json({ error: "이미 사용 중인 아이디입니다." }, { status: 409 })
    }

    const saltRounds = 10
    const passwordHash = await bcrypt.hash(password, saltRounds)

    const [result] = await pool.execute(
      "INSERT INTO users (email, HASH, screen_width, screen_height) VALUES (?, ?, ?, ?)",
      [loginId, passwordHash, sw, sh]
    )
    const insertResult = result as { insertId: number }

    return NextResponse.json({
      success: true,
      userId: insertResult.insertId,
    })
  } catch (err) {
    console.error("Signup error:", err)
    return NextResponse.json(
      { error: "회원가입 처리 중 오류가 발생했습니다." },
      { status: 500 }
    )
  }
}

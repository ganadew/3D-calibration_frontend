import { NextRequest, NextResponse } from "next/server"
import pool from "@/lib/db"

/** calibration_points 저장용 샘플 타입 */
type CalibrationSample = {
  targetX: number
  targetY: number
  gazeX: number
  gazeY: number
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { samples, userId, screenWidth, screenHeight, source } = body as {
      samples?: CalibrationSample[]
      userId?: number
      screenWidth?: number
      screenHeight?: number
      source?: string
    }

    if (!samples || !Array.isArray(samples) || samples.length === 0) {
      return NextResponse.json({ error: "samples 배열이 필요합니다." }, { status: 400 })
    }

    if (userId == null || typeof userId !== "number" || userId <= 0) {
      return NextResponse.json({ error: "유효한 userId가 필요합니다." }, { status: 400 })
    }

    const sw = typeof screenWidth === "number" && screenWidth > 0 ? Math.round(screenWidth) : 1920
    const sh = typeof screenHeight === "number" && screenHeight > 0 ? Math.round(screenHeight) : 1080

    const conn = await pool.getConnection()
    try {
      await conn.beginTransaction()
      await conn.execute(
        "UPDATE users SET screen_width = ?, screen_height = ? WHERE ID = ?",
        [sw, sh, userId]
      )

      const [calResult] = await conn.execute(
        "INSERT INTO calibration (lighting_level, lighting_std, USERS_ID) VALUES (?, ?, ?)",
        [0, 0, userId]
      )
      const calId = (calResult as { insertId: number }).insertId

      for (const s of samples) {
        const tx = Number(s.targetX) || 0
        const ty = Number(s.targetY) || 0
        const gx = Number(s.gazeX) || 0
        const gy = Number(s.gazeY) || 0
        const avgError = Math.sqrt((tx - gx) ** 2 + (ty - gy) ** 2)

        await conn.execute(
          `INSERT INTO calibration_points (gaze_x, gaze_y, head_yaw, head_pitch, head_roll, target_x, target_y, avg_error, calibration_ID)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [gx, gy, 0, 0, 0, tx, ty, Math.round(avgError * 1e6) / 1e6, calId]
        )
      }

      await conn.commit()
      return NextResponse.json({
        success: true,
        saved: samples.length,
        calibrationId: calId,
      })
    } catch (txErr) {
      try {
        await conn.rollback()
      } catch {
        /* ignore rollback error */
      }
      throw txErr
    } finally {
      conn.release()
    }
  } catch (err) {
    console.error("Calibration samples save error:", err)
    return NextResponse.json(
      { error: "캘리브레이션 저장 중 오류가 발생했습니다." },
      { status: 500 }
    )
  }
}

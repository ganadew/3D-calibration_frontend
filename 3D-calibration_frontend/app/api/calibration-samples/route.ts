import { NextRequest, NextResponse } from "next/server"
import pool from "@/lib/db"
import { promises as fs } from "fs"
import path from "path"

/** calibration_points 저장용 샘플 타입 */
type CalibrationSample = {
  targetX: number
  targetY: number
  gazeX: number
  gazeY: number
  headYaw: number
  headPitch: number
  headRoll: number
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { samples, userId, screenWidth, screenHeight, source, lightingLevel, lightingStd } = body as {
      samples?: CalibrationSample[]
      userId?: number
      screenWidth?: number
      screenHeight?: number
      source?: string
      lightingLevel?: number
      lightingStd?: number
    }

    if (!samples || !Array.isArray(samples) || samples.length === 0) {
      return NextResponse.json({ error: "samples 배열이 필요합니다." }, { status: 400 })
    }

    if (userId == null || typeof userId !== "number" || userId <= 0) {
      return NextResponse.json({ error: "유효한 userId가 필요합니다." }, { status: 400 })
    }

    const sw = typeof screenWidth === "number" && screenWidth > 0 ? Math.round(screenWidth) : 1920
    const sh = typeof screenHeight === "number" && screenHeight > 0 ? Math.round(screenHeight) : 1080

    const ll = typeof lightingLevel === "number" && Number.isFinite(lightingLevel) ? lightingLevel : 0
    const ls = typeof lightingStd === "number" && Number.isFinite(lightingStd) ? lightingStd : 0

    const conn = await pool.getConnection()
    const csvRows: string[] = []
    try {
      await conn.beginTransaction()
      await conn.execute(
        "UPDATE users SET screen_width = ?, screen_height = ? WHERE ID = ?",
        [sw, sh, userId]
      )

      const [calResult] = await conn.execute(
        "INSERT INTO calibration (lighting_level, lighting_std, USERS_ID) VALUES (?, ?, ?)",
        [ll, ls, userId]
      )
      const calId = (calResult as { insertId: number }).insertId

      for (const s of samples) {
        const tx = Number(s.targetX) || 0
        const ty = Number(s.targetY) || 0
        const gx = Number(s.gazeX) || 0
        const gy = Number(s.gazeY) || 0
        // samples의 좌표계가 0~1 정규화 값인 경우가 많아서,
        // DB에는 픽셀 단위 오차로 저장 (소수점 반올림으로 0으로 보이는 문제 방지)
        // normalized error
        const dxNorm = tx - gx
        const dyNorm = ty - gy
        const avgErrorNorm = Math.sqrt(dxNorm * dxNorm + dyNorm * dyNorm)

        // pixel error
        const dxPx = dxNorm * sw
        const dyPx = dyNorm * sh
        const avgErrorPx = Math.sqrt(dxPx * dxPx + dyPx * dyPx)
        
        const hw = Number(s.headYaw)   || 0
        const hp = Number(s.headPitch) || 0
        const hr = Number(s.headRoll)  || 0

        await conn.execute(
          `INSERT INTO calibration_points (gaze_x, gaze_y, head_yaw, head_pitch, head_roll, target_x, target_y, avg_error, avg_error_norm, calibration_ID)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [gx, gy, hw, hp, hr, tx, ty, Math.round(avgErrorPx * 1e6) / 1e6, Math.round(avgErrorNorm * 1e6) / 1e6, calId]
        )

        const safeSource = String(source ?? "unknown").replaceAll(",", "_")
        csvRows.push(
          [
            safeSource,
            tx.toFixed(6),
            ty.toFixed(6),
            gx.toFixed(6),
            gy.toFixed(6),
            (Math.round(avgErrorPx * 1e6) / 1e6).toFixed(6),
            (Math.round(avgErrorNorm * 1e6) / 1e6).toFixed(6),
            hw.toFixed(6),
            hp.toFixed(6),
            hr.toFixed(6),
            ll.toFixed(6),
            ls.toFixed(6),
            String(sw),
            String(sh),
          ].join(",")
        )
      }

      await conn.commit()

      // 기존 Python CSV 위치를 계속 사용: ../backend/calibration_samples.csv
      if (csvRows.length > 0) {
        const csvPath = path.resolve(process.cwd(), "..", "backend", "calibration_samples.csv")
        const header =
          "source,target_x,target_y,gaze_x,gaze_y,avg_error,avg_error_norm,head_yaw,head_pitch,head_roll,lighting_level,lighting_std,screen_width,screen_height\n"
        await fs.mkdir(path.dirname(csvPath), { recursive: true })
        try {
          await fs.access(csvPath)
        } catch {
          await fs.writeFile(csvPath, header, "utf-8")
        }
        await fs.appendFile(csvPath, `${csvRows.join("\n")}\n`, "utf-8")
      }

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

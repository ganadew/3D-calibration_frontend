import mysql from "mysql2/promise"
import { readFileSync } from "fs"
import { resolve } from "path"

// .env.local 로드
const envPath = resolve(process.cwd(), ".env.local")
try {
  const env = readFileSync(envPath, "utf8")
  for (const line of env.split("\n")) {
    const [key, ...val] = line.split("=")
    if (key?.trim() && !key.startsWith("#")) {
      process.env[key.trim()] = val.join("=").trim().replace(/^["']|["']$/g, "")
    }
  }
} catch (e) {
  console.log("No .env.local found, using defaults")
}

const config = {
  host: process.env.DB_HOST ?? "ganadew.cvy4keuayqxj.ap-southeast-2.rds.amazonaws.com",
  port: parseInt(process.env.DB_PORT ?? "3306", 10),
  database: process.env.DB_NAME ?? "als_db",
  user: process.env.DB_USER ?? "admin",
  password: process.env.DB_PASSWORD ?? "hysdew333",
}

// database 없이 먼저 연결 시도 (als_db가 없을 수 있음)
const configNoDb = { ...config, database: undefined }

console.log("Connecting to:", config.host, "port:", config.port)

try {
  const conn = await mysql.createConnection(configNoDb)
  await conn.ping()
  console.log("✅ DB 서버 연결 성공!")

  // als_db 존재 여부 확인
  const [dbs] = await conn.execute("SHOW DATABASES LIKE 'als_db'")
  if (Array.isArray(dbs) && dbs.length === 0) {
    console.log("als_db가 없습니다. 생성 중...")
    await conn.execute("CREATE DATABASE als_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
    console.log("✅ als_db 데이터베이스 생성 완료")
  } else {
    console.log("als_db 데이터베이스 존재함")
  }

  // als_db로 연결 테스트
  await conn.changeUser({ database: "als_db" })
  const [rows] = await conn.execute("SELECT 1 as ok")
  console.log("als_db 쿼리 테스트:", rows)
  await conn.end()
  console.log("✅ 전체 연결 테스트 성공!")
} catch (err) {
  console.error("❌ DB 연결 실패:", err.message)
  process.exit(1)
}

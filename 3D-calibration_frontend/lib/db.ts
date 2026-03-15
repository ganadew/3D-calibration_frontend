import mysql from "mysql2/promise"

const pool = mysql.createPool({
  host: process.env.DB_HOST ?? "ganadew.cvy4keuayqxj.ap-southeast-2.rds.amazonaws.com",
  port: parseInt(process.env.DB_PORT ?? "3306", 10),
  database: process.env.DB_NAME ?? "als_db",
  user: process.env.DB_USER ?? "admin",
  password: process.env.DB_PASSWORD ?? "hysdew333",
  ssl: process.env.DB_SSL === "true" ? {} : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
})

export async function query<T = unknown>(
  sql: string,
  params?: unknown[]
): Promise<{ rows: T[]; rowCount: number }> {
  const [rows] = await pool.execute(sql, params)
  const arr = Array.isArray(rows) ? rows : []
  return { rows: arr as T[], rowCount: arr.length }
}

// users 테이블은 공통 DB에 이미 존재 (email, HASH 등)

export default pool

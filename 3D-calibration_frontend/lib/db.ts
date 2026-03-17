import mysql from "mysql2/promise"

const DB_HOST = process.env.DB_HOST || "ganadew.cvy4keuayqxj.ap-southeast-2.rds.amazonaws.com"
const DB_PORT = parseInt(process.env.DB_PORT || "3306", 10)
const DB_NAME = process.env.DB_NAME || "als_db"
const DB_USER = process.env.DB_USER || "admin"
const DB_PASSWORD = process.env.DB_PASSWORD || "hysdew333"
const useSSL = process.env.DB_SSL === "true"

const pool = mysql.createPool({
  host: DB_HOST,
  port: DB_PORT,
  database: DB_NAME,
  user: DB_USER,
  password: DB_PASSWORD,
  ssl: useSSL ? {} : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
})

export async function query<T = unknown>(
  sql: string,
  params?: (string | number | null)[]
): Promise<{ rows: T[]; rowCount: number }> {
  const [rows] = await pool.execute(sql, params ?? [])
  const arr = Array.isArray(rows) ? rows : []
  return { rows: arr as T[], rowCount: arr.length }
}

export default pool

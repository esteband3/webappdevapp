import "server-only";
import mysql from "mysql2/promise";

function createPool() {
  return mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 10,
  });
}

// Reuse one pool across hot reloads in development.
const getPool = () => (globalThis.mysqlPool ??= createPool());

// Always pass values as parameters, never inside the SQL string.
export async function query(sql, params = []) {
  const [result] = await getPool().execute(sql, params);
  return result;
}

// Runs callback(query) in a transaction and rolls back if it throws.
export async function transaction(callback) {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(async (sql, params = []) => (await connection.execute(sql, params))[0]);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

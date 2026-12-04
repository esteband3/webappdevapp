// Creates the predefined administrator account. Run with: npm run create-admin
// If the account already exists, only its email is updated.
// Reads ADMIN_USERNAME, ADMIN_EMAIL and ADMIN_PASSWORD from .env.local.
// The password must be changed at the first login, so remove it from the file afterwards.
import mysql from "mysql2/promise";
import { encrypt, hashEmail, hashPassword } from "../src/lib/crypto.js";
import { getPasswordError } from "../src/lib/passwordPolicy.js";

const { ADMIN_USERNAME = "admin", ADMIN_EMAIL = "", ADMIN_PASSWORD = "" } = process.env;
const username = ADMIN_USERNAME.trim().toLowerCase();
const error = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ADMIN_EMAIL)
  ? "Set ADMIN_EMAIL in .env.local to a valid email address."
  : getPasswordError(ADMIN_PASSWORD) && `ADMIN_PASSWORD in .env.local: ${getPasswordError(ADMIN_PASSWORD)}`;
if (error) {
  console.error(error);
  process.exit(1);
}

const db = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});
try {
  await db.execute(
    "INSERT INTO users (username, password_hash, role, email_enc, email_hash) VALUES (?, ?, 'admin', ?, ?)",
    [username, await hashPassword(ADMIN_PASSWORD), encrypt(ADMIN_EMAIL.trim()), hashEmail(ADMIN_EMAIL)]
  );
  console.log(`Created administrator "${username}".`);
} catch (err) {
  if (err.code !== "ER_DUP_ENTRY") throw err;
  const [result] = await db.execute(
    "UPDATE users SET email_enc = ?, email_hash = ? WHERE username = ? AND role = 'admin'",
    [encrypt(ADMIN_EMAIL.trim()), hashEmail(ADMIN_EMAIL), username]
  );
  if (result.affectedRows === 1) {
    console.log(`Administrator "${username}" already exists. Updated the email; the password was not changed.`);
  } else {
    console.error(`The username "${username}" belongs to someone who is not an administrator. Nothing was changed.`);
    process.exitCode = 1;
  }
} finally {
  await db.end();
}

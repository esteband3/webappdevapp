import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  hkdfSync,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

// Separate encryption and hashing keys are derived from the one DATA_KEY secret.
// Losing or changing DATA_KEY makes existing encrypted data unreadable.
const keys = new Map();
function getKey(purpose) {
  if (!keys.has(purpose)) {
    const secret = Buffer.from(process.env.DATA_KEY || "", "base64");
    if (secret.length !== 32) {
      throw new Error("DATA_KEY must be 32 random bytes in base64. See .env.example.");
    }
    keys.set(purpose, Buffer.from(hkdfSync("sha256", secret, "", purpose, 32)));
  }
  return keys.get(purpose);
}

// AES-256-GCM, stored as IV (12 bytes) + auth tag (16 bytes) + ciphertext.
export function encrypt(text) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getKey("encrypt"), iv);
  const data = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]);
}

export function decrypt(buffer) {
  const decipher = createDecipheriv("aes-256-gcm", getKey("encrypt"), buffer.subarray(0, 12), {
    authTagLength: 16,
  });
  decipher.setAuthTag(buffer.subarray(12, 28));
  return Buffer.concat([decipher.update(buffer.subarray(28)), decipher.final()]).toString("utf8");
}

// Keyed hash. The purpose keeps hashes of different kinds of values apart.
export function hmac(purpose, value) {
  return createHmac("sha256", getKey("hmac")).update(`${purpose}\0${value}`).digest();
}

export const hashEmail = (email) => hmac("email", email.trim().toLowerCase());

const SCRYPT = { N: 2 ** 16, r: 8, p: 2, maxmem: 128 * 1024 * 1024 };

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 32, SCRYPT);
  return ["scrypt", SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString("base64"), hash.toString("base64")].join("$");
}

export async function verifyPassword(password, stored) {
  const [scheme, N, r, p, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !hash) return false;
  const expected = Buffer.from(hash, "base64");
  const actual = await scrypt(password, Buffer.from(salt, "base64"), expected.length, {
    N: Number(N),
    r: Number(r),
    p: Number(p),
    maxmem: SCRYPT.maxmem,
  });
  return timingSafeEqual(actual, expected);
}

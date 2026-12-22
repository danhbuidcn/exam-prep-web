import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

// AES-256-GCM. Stored form: base64(iv).base64(tag).base64(ciphertext). The secret comes from AI_KEYS_SECRET.
function secret(): Buffer {
  const raw = process.env.AI_KEYS_SECRET;
  if (!raw || raw.length < 16) throw new Error("Missing AI_KEYS_SECRET");
  return createHash("sha256").update(raw).digest();
}

export function encryptKey(plain: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", secret(), iv);
  const data = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString("base64")).join(".");
}

export function decryptKey(stored: string): string {
  const [iv, tag, data] = stored.split(".").map((p) => Buffer.from(p, "base64"));
  const d = createDecipheriv("aes-256-gcm", secret(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(data), d.final()]).toString("utf8");
}

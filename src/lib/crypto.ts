// Web Crypto API AES-GCM encryption — 100% compatible with Cloudflare Workers & Node.js

const PREFIX = "enc:v1:";

async function deriveKey(secret: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const hash = await crypto.subtle.digest("SHA-256", enc.encode(secret));
  return crypto.subtle.importKey("raw", hash, { name: "AES-GCM" }, false, [
    "encrypt",
    "decrypt",
  ]);
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function encryptSecret(plainText: string, secret: string): Promise<string> {
  if (!plainText) return "";
  if (plainText.startsWith(PREFIX)) return plainText;
  const key = await deriveKey(secret || "kothakoli-assistant-vault-2026-secure-key");
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plainText);
  const cipherBuffer = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);
  const cipherBytes = new Uint8Array(cipherBuffer);
  return `${PREFIX}${toBase64(iv)}:${toBase64(cipherBytes)}`;
}

export async function decryptSecret(cipherText: string, secret: string): Promise<string> {
  if (!cipherText) return "";
  if (!cipherText.startsWith(PREFIX)) return cipherText;
  try {
    const payload = cipherText.slice(PREFIX.length);
    const [ivB64, dataB64] = payload.split(":");
    if (!ivB64 || !dataB64) return "";
    const key = await deriveKey(secret || "kothakoli-assistant-vault-2026-secure-key");
    const iv = fromBase64(ivB64);
    const data = fromBase64(dataB64);
    const plainBuffer = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: new Uint8Array(iv) },
      key,
      new Uint8Array(data)
    );
    return new TextDecoder().decode(plainBuffer);
  } catch {
    return "";
  }
}

export function maskSecret(value: string): string {
  if (!value) return "";
  if (value.length <= 8) return "••••••••";
  return `${value.slice(0, 4)}••••••${value.slice(-4)}`;
}

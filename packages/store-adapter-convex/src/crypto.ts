import type { SecretCipher } from "@dns-manager/core";

const ALGO = "AES-GCM";

const readKeyFromEnv = () => {
  const value = process.env.DNS_SECRET_KEY;
  if (!value) {
    throw new Error("DNS_SECRET_KEY is required");
  }

  const key = base64ToBytes(value);
  if (key.byteLength !== 32) {
    throw new Error("DNS_SECRET_KEY must decode to 32 bytes");
  }

  return key;
};

const bytesToBase64 = (bytes: Uint8Array) => {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("base64");
  }
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
};

const base64ToBytes = (value: string) => {
  if (typeof Buffer !== "undefined") {
    return Uint8Array.from(Buffer.from(value, "base64"));
  }
  const binary = atob(value);
  const output = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) output[i] = binary.charCodeAt(i);
  return output;
};

const toUtf8 = (value: string) => new TextEncoder().encode(value);
const fromUtf8 = (value: Uint8Array) => new TextDecoder().decode(value);

export const createAesGcmCipher = (key = readKeyFromEnv()): SecretCipher => ({
  async encrypt(plain: string) {
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
    const cryptoKey = await globalThis.crypto.subtle.importKey("raw", key, ALGO, false, [
      "encrypt"
    ]);
    const encrypted = await globalThis.crypto.subtle.encrypt(
      { name: ALGO, iv, tagLength: 128 },
      cryptoKey,
      toUtf8(plain)
    );
    const encryptedBytes = new Uint8Array(encrypted);
    const ciphertext = encryptedBytes.slice(0, encryptedBytes.length - 16);
    const authTag = encryptedBytes.slice(encryptedBytes.length - 16);

    return {
      ciphertext: bytesToBase64(ciphertext),
      iv: bytesToBase64(iv),
      authTag: bytesToBase64(authTag)
    };
  },

  async decrypt(input: { ciphertext: string; iv: string; authTag: string }) {
    const cryptoKey = await globalThis.crypto.subtle.importKey("raw", key, ALGO, false, [
      "decrypt"
    ]);
    const payload = new Uint8Array([
      ...base64ToBytes(input.ciphertext),
      ...base64ToBytes(input.authTag)
    ]);
    const plain = await globalThis.crypto.subtle.decrypt(
      { name: ALGO, iv: base64ToBytes(input.iv), tagLength: 128 },
      cryptoKey,
      payload
    );
    return fromUtf8(new Uint8Array(plain));
  }
});

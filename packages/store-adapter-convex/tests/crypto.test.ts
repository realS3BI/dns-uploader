import { describe, expect, it } from "vitest";
import { createAesGcmCipher } from "../src/crypto.js";

describe("crypto", () => {
  it("roundtrips AES-GCM encryption", async () => {
    const key = Buffer.alloc(32, 7);
    const cipher = createAesGcmCipher(key);

    const encrypted = await cipher.encrypt("hetzner-token");
    const plain = await cipher.decrypt(encrypted);

    expect(plain).toBe("hetzner-token");
  });
});

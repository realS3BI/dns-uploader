import { afterEach, describe, expect, it } from "vitest";
import {
  clearProviderRegistry,
  registerProvider,
  resolveProvider,
  statusToDnsErrorCode,
  type DnsProvider
} from "../src/index.js";

describe("provider registry", () => {
  afterEach(() => {
    clearProviderRegistry();
  });

  it("registers and resolves a provider", async () => {
    registerProvider("hetzner", () => ({
      id: "hetzner",
      listZones: async () => [],
      createZone: async () => ({ id: "z", name: "example.com" }),
      updateZone: async () => ({ id: "z", name: "example.com" }),
      deleteZone: async () => undefined,
      listRecords: async () => [],
      createRecord: async () => ({
        id: "r",
        zoneId: "z",
        type: "A",
        name: "@",
        value: "127.0.0.1"
      }),
      updateRecord: async () => ({
        id: "r",
        zoneId: "z",
        type: "A",
        name: "@",
        value: "127.0.0.1"
      }),
      deleteRecord: async () => undefined
    }) as DnsProvider);

    const provider = resolveProvider("hetzner", { token: "x" });

    expect(provider.id).toBe("hetzner");
    await expect(provider.listZones()).resolves.toEqual([]);
  });

  it("throws if provider is missing", () => {
    expect(() => resolveProvider("missing", {})).toThrow("Provider not registered");
  });
});

describe("status mapping", () => {
  it("maps known status codes", () => {
    expect(statusToDnsErrorCode(401)).toBe("AUTH");
    expect(statusToDnsErrorCode(404)).toBe("NOT_FOUND");
    expect(statusToDnsErrorCode(422)).toBe("VALIDATION");
    expect(statusToDnsErrorCode(429)).toBe("RATE_LIMIT");
    expect(statusToDnsErrorCode(500)).toBe("UNKNOWN");
  });
});

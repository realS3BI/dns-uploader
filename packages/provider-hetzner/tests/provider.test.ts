import { describe, expect, it, vi } from "vitest";
import { DnsError } from "@dns-manager/core";
import { createHetznerProvider } from "../src/index.js";

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" }
  });

describe("hetzner provider", () => {
  it("sends Auth-API-Token header", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(200, { zones: [] }));
    const provider = createHetznerProvider({ token: "abc", fetch: fetchMock as unknown as typeof fetch });

    await provider.listZones();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const firstCall = fetchMock.mock.calls[0] as unknown[];
    const init = (firstCall?.[1] ?? {}) as RequestInit;
    expect((init.headers as Record<string, string>)["Auth-API-Token"]).toBe("abc");
  });

  it("maps 429 status to RATE_LIMIT", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(429, { error: "Too Many Requests" }));
    const provider = createHetznerProvider({ token: "abc", fetch: fetchMock as unknown as typeof fetch });

    await expect(provider.listZones()).rejects.toBeInstanceOf(DnsError);
    await expect(provider.listZones()).rejects.toMatchObject({ code: "RATE_LIMIT", status: 429 });
  });
});

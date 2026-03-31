import { DnsError, statusToDnsErrorCode } from "@dns-manager/core";

export interface HetznerClientConfig {
  token: string;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

const defaultBaseUrl = "https://dns.hetzner.com/api/v1";

export class HetznerClient {
  private readonly token: string;
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(config: HetznerClientConfig) {
    this.token = config.token;
    this.baseUrl = config.baseUrl ?? defaultBaseUrl;
    this.fetchImpl = config.fetchImpl ?? fetch;
  }

  async get<TResponse>(path: string, params?: Record<string, string | number | undefined>) {
    return this.request<TResponse>("GET", path, undefined, params);
  }

  async post<TResponse>(path: string, body?: unknown) {
    return this.request<TResponse>("POST", path, body);
  }

  async put<TResponse>(path: string, body?: unknown) {
    return this.request<TResponse>("PUT", path, body);
  }

  async delete(path: string) {
    await this.request<void>("DELETE", path);
  }

  private async request<TResponse>(
    method: string,
    path: string,
    body?: unknown,
    params?: Record<string, string | number | undefined>
  ): Promise<TResponse> {
    const url = new URL(`${this.baseUrl}${path}`);

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) {
          url.searchParams.set(key, String(value));
        }
      }
    }

    const response = await this.fetchImpl(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        "Auth-API-Token": this.token
      },
      body: body ? JSON.stringify(body) : undefined
    });

    if (!response.ok) {
      let details: unknown;
      try {
        details = await response.json();
      } catch {
        details = await response.text();
      }

      throw new DnsError(
        `Hetzner API request failed with status ${response.status}`,
        statusToDnsErrorCode(response.status),
        response.status,
        details
      );
    }

    if (response.status === 204) {
      return undefined as TResponse;
    }

    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      return undefined as TResponse;
    }

    return (await response.json()) as TResponse;
  }
}

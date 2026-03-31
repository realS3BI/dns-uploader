export type DnsErrorCode =
  | "AUTH"
  | "NOT_FOUND"
  | "VALIDATION"
  | "RATE_LIMIT"
  | "NETWORK"
  | "UNKNOWN";

export class DnsError extends Error {
  constructor(
    message: string,
    public readonly code: DnsErrorCode,
    public readonly status?: number,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = "DnsError";
  }
}

export const statusToDnsErrorCode = (status: number): DnsErrorCode => {
  if (status === 401 || status === 403) return "AUTH";
  if (status === 404) return "NOT_FOUND";
  if (status === 422 || status === 400) return "VALIDATION";
  if (status === 429) return "RATE_LIMIT";
  return "UNKNOWN";
};

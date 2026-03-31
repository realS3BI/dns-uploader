export type DnsProviderId = "hetzner" | (string & {});

export type RecordType =
  | "A"
  | "AAAA"
  | "CNAME"
  | "MX"
  | "TXT"
  | "NS"
  | "CAA"
  | "SRV"
  | "PTR"
  | (string & {});

export interface DnsZone {
  id: string;
  name: string;
  ttl?: number;
  recordsCount?: number;
  raw?: unknown;
}

export interface DnsRecord {
  id: string;
  zoneId: string;
  type: RecordType;
  name: string;
  value: string;
  ttl?: number;
  raw?: unknown;
}

export interface ProviderCredentials {
  token: string;
}

export interface ProjectSettings {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  createdAt: number;
  updatedAt: number;
}

export interface ProviderConnection {
  id: string;
  projectId: string;
  provider: DnsProviderId;
  label: string;
  encryptedToken: string;
  tokenIv: string;
  tokenAuthTag: string;
  tokenVersion: number;
  createdAt: number;
  updatedAt: number;
}

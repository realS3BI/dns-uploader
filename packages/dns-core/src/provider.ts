import type { DnsProviderId, DnsRecord, DnsZone } from "./types.js";

export interface ListZonesInput {
  searchName?: string;
  page?: number;
  perPage?: number;
}

export interface CreateZoneInput {
  name: string;
  ttl?: number;
}

export interface UpdateZoneInput {
  name?: string;
  ttl?: number;
}

export interface ListRecordsInput {
  zoneId: string;
  page?: number;
  perPage?: number;
}

export interface CreateRecordInput {
  zoneId: string;
  type: string;
  name: string;
  value: string;
  ttl?: number;
}

export interface UpdateRecordInput {
  id: string;
  zoneId: string;
  type?: string;
  name?: string;
  value?: string;
  ttl?: number;
}

export interface DeleteRecordInput {
  id: string;
  zoneId: string;
}

export interface DnsProvider {
  readonly id: DnsProviderId;
  listZones(input?: ListZonesInput): Promise<DnsZone[]>;
  createZone(input: CreateZoneInput): Promise<DnsZone>;
  updateZone(zoneId: string, input: UpdateZoneInput): Promise<DnsZone>;
  deleteZone(zoneId: string): Promise<void>;
  listRecords(input: ListRecordsInput): Promise<DnsRecord[]>;
  createRecord(input: CreateRecordInput): Promise<DnsRecord>;
  updateRecord(input: UpdateRecordInput): Promise<DnsRecord>;
  deleteRecord(input: DeleteRecordInput): Promise<void>;
}

export type DnsProviderFactory<TCredentials> = (
  credentials: TCredentials
) => DnsProvider;

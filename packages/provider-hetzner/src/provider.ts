import type {
  CreateRecordInput,
  CreateZoneInput,
  DeleteRecordInput,
  DnsProvider,
  DnsRecord,
  DnsZone,
  ListRecordsInput,
  ListZonesInput,
  UpdateRecordInput,
  UpdateZoneInput
} from "@dns-manager/core";
import { HetznerClient, type HetznerClientConfig } from "./client.js";
import type {
  HetznerListRecordsResponse,
  HetznerListZonesResponse,
  HetznerRecordResponse,
  HetznerZoneResponse
} from "./openapi-types.js";

const zoneToCore = (zone: HetznerZoneResponse): DnsZone => ({
  id: zone.id,
  name: zone.name,
  ttl: zone.ttl,
  recordsCount: zone.records_count,
  raw: zone
});

const recordToCore = (record: HetznerRecordResponse): DnsRecord => ({
  id: record.id,
  zoneId: record.zone_id,
  type: record.type,
  name: record.name,
  value: record.value,
  ttl: record.ttl,
  raw: record
});

export interface HetznerProviderConfig extends Omit<HetznerClientConfig, "fetchImpl"> {
  fetch?: typeof fetch;
}

export const createHetznerProvider = (
  config: HetznerProviderConfig
): DnsProvider => {
  const client = new HetznerClient({
    token: config.token,
    baseUrl: config.baseUrl,
    fetchImpl: config.fetch
  });

  return {
    id: "hetzner",

    async listZones(input?: ListZonesInput) {
      const response = await client.get<HetznerListZonesResponse>("/zones", {
        search_name: input?.searchName,
        page: input?.page,
        per_page: input?.perPage
      });
      return response.zones.map(zoneToCore);
    },

    async createZone(input: CreateZoneInput) {
      const response = await client.post<{ zone: HetznerZoneResponse }>("/zones", input);
      return zoneToCore(response.zone);
    },

    async updateZone(zoneId: string, input: UpdateZoneInput) {
      const response = await client.put<{ zone: HetznerZoneResponse }>(`/zones/${zoneId}`, input);
      return zoneToCore(response.zone);
    },

    async deleteZone(zoneId: string) {
      await client.delete(`/zones/${zoneId}`);
    },

    async listRecords(input: ListRecordsInput) {
      const response = await client.get<HetznerListRecordsResponse>("/records", {
        zone_id: input.zoneId,
        page: input.page,
        per_page: input.perPage
      });
      return response.records.map(recordToCore);
    },

    async createRecord(input: CreateRecordInput) {
      const response = await client.post<{ record: HetznerRecordResponse }>("/records", {
        zone_id: input.zoneId,
        type: input.type,
        name: input.name,
        value: input.value,
        ttl: input.ttl
      });
      return recordToCore(response.record);
    },

    async updateRecord(input: UpdateRecordInput) {
      const response = await client.put<{ record: HetznerRecordResponse }>(`/records/${input.id}`, {
        zone_id: input.zoneId,
        type: input.type,
        name: input.name,
        value: input.value,
        ttl: input.ttl
      });
      return recordToCore(response.record);
    },

    async deleteRecord(input: DeleteRecordInput) {
      await client.delete(`/records/${input.id}`);
    }
  };
};

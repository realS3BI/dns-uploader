export interface HetznerZoneResponse {
  id: string;
  name: string;
  ttl?: number;
  records_count?: number;
}

export interface HetznerRecordResponse {
  id: string;
  zone_id: string;
  type: string;
  name: string;
  value: string;
  ttl?: number;
}

export interface HetznerListZonesResponse {
  zones: HetznerZoneResponse[];
}

export interface HetznerListRecordsResponse {
  records: HetznerRecordResponse[];
}

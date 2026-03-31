import { useState } from "react";
import { useParams } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import { RecordManagementFeature } from "@dns-manager/features-dns";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

type ConnectionDoc = {
  _id: Id<"providerConnections">;
};

type RecordCacheDoc = {
  providerRecordId: string;
  zoneId: string;
  type: string;
  name: string;
  value: string;
  ttl?: number;
};

export const RecordsPage = () => {
  const { projectId, zoneId } = useParams<{ projectId: string; zoneId: string }>();
  const projectIdValue = projectId as Id<"dnsProjects">;
  const connection = useQuery(
    api.providers.getHetznerConnection,
    projectId ? { projectId: projectIdValue } : "skip"
  ) as ConnectionDoc | null | undefined;
  const records = useQuery(
    api.records.list,
    projectId && zoneId && connection
      ? { projectId: projectIdValue, zoneId, connectionId: connection._id }
      : "skip"
  ) as RecordCacheDoc[] | undefined;
  const createRecord = useMutation(api.records.create);
  const deleteRecord = useMutation(api.records.deleteRecord);

  const [editing, setEditing] = useState({ type: "A", name: "@", value: "", ttl: undefined as number | undefined });

  if (!projectId || !zoneId || !connection) return null;

  return (
    <RecordManagementFeature
      records={records?.map((record) => ({
        id: record.providerRecordId,
        zoneId: record.zoneId,
        type: record.type,
        name: record.name,
        value: record.value,
        ttl: record.ttl
      })) ?? []}
      editingRecord={editing}
      onEditRecord={() => undefined}
      onDeleteRecord={(recordId) => {
        void deleteRecord({
          projectId: projectIdValue,
          connectionId: connection._id,
          zoneId,
          providerRecordId: recordId
        });
      }}
      onTypeChange={(type) => setEditing((current) => ({ ...current, type }))}
      onNameChange={(name) => setEditing((current) => ({ ...current, name }))}
      onValueChange={(value) => setEditing((current) => ({ ...current, value }))}
      onTtlChange={(ttl) => setEditing((current) => ({ ...current, ttl }))}
      onSaveRecord={() => {
        void createRecord({
          projectId: projectIdValue,
          connectionId: connection._id,
          zoneId,
          type: editing.type,
          name: editing.name,
          value: editing.value,
          ttl: editing.ttl
        }).then(() => setEditing((current) => ({ ...current, value: "" })));
      }}
    />
  );
};

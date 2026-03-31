import { type DnsRecord, type DnsZone } from "@dns-manager/core";
import {
  DangerZoneCard,
  ProjectSwitcher,
  ProviderConnectionForm,
  RecordEditorDialog,
  RecordTable,
  ZoneList
} from "@dns-manager/ui";

interface ProjectSettingsFeatureProps {
  selectedProjectId: string;
  projects: Array<{ id: string; name: string }>;
  providerLabel: string;
  providerToken: string;
  onProjectChange: (projectId: string) => void;
  onProviderLabelChange: (label: string) => void;
  onProviderTokenChange: (token: string) => void;
  onSaveProviderConnection: () => void;
  onDeleteProject: () => void;
}

export const ProjectSettingsFeature = ({
  selectedProjectId,
  projects,
  providerLabel,
  providerToken,
  onProjectChange,
  onProviderLabelChange,
  onProviderTokenChange,
  onSaveProviderConnection,
  onDeleteProject
}: ProjectSettingsFeatureProps) => {
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <ProjectSwitcher
        value={selectedProjectId}
        items={projects}
        onChange={onProjectChange}
      />
      <ProviderConnectionForm
        provider="hetzner"
        label={providerLabel}
        token={providerToken}
        onProviderChange={() => undefined}
        onLabelChange={onProviderLabelChange}
        onTokenChange={onProviderTokenChange}
        onSubmit={onSaveProviderConnection}
      />
      <DangerZoneCard
        title="Delete Project"
        description="This removes project metadata and cached records."
        actionLabel="Delete"
        onAction={onDeleteProject}
      />
    </div>
  );
};

interface ZoneManagementFeatureProps {
  zones: DnsZone[];
  selectedZoneId?: string;
  onSelectZone: (zoneId: string) => void;
}

export const ZoneManagementFeature = ({
  zones,
  selectedZoneId,
  onSelectZone
}: ZoneManagementFeatureProps) => {
  return (
    <ZoneList
      zones={zones.map((zone) => ({ id: zone.id, name: zone.name, ttl: zone.ttl }))}
      selectedZoneId={selectedZoneId}
      onSelect={onSelectZone}
    />
  );
};

interface RecordManagementFeatureProps {
  records: DnsRecord[];
  editingRecord: {
    type: string;
    name: string;
    value: string;
    ttl?: number;
  };
  onEditRecord: (recordId: string) => void;
  onDeleteRecord: (recordId: string) => void;
  onTypeChange: (type: string) => void;
  onNameChange: (name: string) => void;
  onValueChange: (value: string) => void;
  onTtlChange: (ttl?: number) => void;
  onSaveRecord: () => void;
}

export const RecordManagementFeature = ({
  records,
  editingRecord,
  onEditRecord,
  onDeleteRecord,
  onTypeChange,
  onNameChange,
  onValueChange,
  onTtlChange,
  onSaveRecord
}: RecordManagementFeatureProps) => {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <RecordTable
        records={records.map((record) => ({
          id: record.id,
          type: record.type,
          name: record.name,
          value: record.value,
          ttl: record.ttl
        }))}
        onEdit={onEditRecord}
        onDelete={onDeleteRecord}
      />
      <RecordEditorDialog
        title="Edit DNS Record"
        type={editingRecord.type}
        name={editingRecord.name}
        value={editingRecord.value}
        ttl={editingRecord.ttl}
        onTypeChange={onTypeChange}
        onNameChange={onNameChange}
        onValueChange={onValueChange}
        onTtlChange={onTtlChange}
        onSave={onSaveRecord}
      />
    </div>
  );
};

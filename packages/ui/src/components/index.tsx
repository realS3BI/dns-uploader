import type { ReactNode } from "react";

export interface ProjectSwitcherItem {
  id: string;
  name: string;
}

interface ProjectSwitcherProps {
  value: string;
  items: ProjectSwitcherItem[];
  onChange: (projectId: string) => void;
}

export const ProjectSwitcher = ({ value, items, onChange }: ProjectSwitcherProps) => {
  return (
    <label style={{ display: "grid", gap: 8 }}>
      <span style={{ fontSize: 12, fontWeight: 600 }}>Project</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={{ padding: 8, borderRadius: 8, border: "1px solid #d6d6d6" }}
      >
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>
    </label>
  );
};

interface ProviderConnectionFormProps {
  provider: string;
  label: string;
  token: string;
  onProviderChange: (provider: string) => void;
  onLabelChange: (label: string) => void;
  onTokenChange: (token: string) => void;
  onSubmit: () => void;
}

export const ProviderConnectionForm = ({
  provider,
  label,
  token,
  onProviderChange,
  onLabelChange,
  onTokenChange,
  onSubmit
}: ProviderConnectionFormProps) => (
  <div style={{ display: "grid", gap: 12 }}>
    <h3>Provider Connection</h3>
    <select value={provider} onChange={(event) => onProviderChange(event.target.value)}>
      <option value="hetzner">Hetzner DNS</option>
    </select>
    <input value={label} onChange={(event) => onLabelChange(event.target.value)} placeholder="Label" />
    <input
      value={token}
      type="password"
      onChange={(event) => onTokenChange(event.target.value)}
      placeholder="API token"
    />
    <button type="button" onClick={onSubmit}>
      Save Connection
    </button>
  </div>
);

export interface ZoneListItem {
  id: string;
  name: string;
  ttl?: number;
}

interface ZoneListProps {
  zones: ZoneListItem[];
  selectedZoneId?: string;
  onSelect: (zoneId: string) => void;
}

export const ZoneList = ({ zones, selectedZoneId, onSelect }: ZoneListProps) => (
  <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8 }}>
    {zones.map((zone) => (
      <li key={zone.id}>
        <button
          type="button"
          onClick={() => onSelect(zone.id)}
          style={{
            width: "100%",
            textAlign: "left",
            padding: 10,
            borderRadius: 8,
            border: "1px solid #d6d6d6",
            background: selectedZoneId === zone.id ? "#eef6ff" : "white"
          }}
        >
          <strong>{zone.name}</strong>
          <div style={{ fontSize: 12 }}>TTL: {zone.ttl ?? "default"}</div>
        </button>
      </li>
    ))}
  </ul>
);

export interface RecordRow {
  id: string;
  type: string;
  name: string;
  value: string;
  ttl?: number;
}

interface RecordTableProps {
  records: RecordRow[];
  onEdit: (recordId: string) => void;
  onDelete: (recordId: string) => void;
}

export const RecordTable = ({ records, onEdit, onDelete }: RecordTableProps) => (
  <table style={{ width: "100%", borderCollapse: "collapse" }}>
    <thead>
      <tr>
        <th>Type</th>
        <th>Name</th>
        <th>Value</th>
        <th>TTL</th>
        <th />
      </tr>
    </thead>
    <tbody>
      {records.map((record) => (
        <tr key={record.id}>
          <td>{record.type}</td>
          <td>{record.name}</td>
          <td>{record.value}</td>
          <td>{record.ttl ?? "default"}</td>
          <td>
            <button type="button" onClick={() => onEdit(record.id)}>
              Edit
            </button>
            <button type="button" onClick={() => onDelete(record.id)}>
              Delete
            </button>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

interface RecordEditorDialogProps {
  title: string;
  type: string;
  name: string;
  value: string;
  ttl?: number;
  onTypeChange: (type: string) => void;
  onNameChange: (name: string) => void;
  onValueChange: (value: string) => void;
  onTtlChange: (ttl?: number) => void;
  onSave: () => void;
}

export const RecordEditorDialog = ({
  title,
  type,
  name,
  value,
  ttl,
  onTypeChange,
  onNameChange,
  onValueChange,
  onTtlChange,
  onSave
}: RecordEditorDialogProps) => (
  <div style={{ display: "grid", gap: 8 }}>
    <h3>{title}</h3>
    <input value={type} onChange={(event) => onTypeChange(event.target.value)} placeholder="A" />
    <input value={name} onChange={(event) => onNameChange(event.target.value)} placeholder="@" />
    <input
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
      placeholder="127.0.0.1"
    />
    <input
      value={ttl ?? ""}
      onChange={(event) => onTtlChange(event.target.value ? Number(event.target.value) : undefined)}
      placeholder="TTL"
    />
    <button type="button" onClick={onSave}>
      Save Record
    </button>
  </div>
);

interface DangerZoneCardProps {
  title: string;
  description: ReactNode;
  actionLabel: string;
  onAction: () => void;
}

export const DangerZoneCard = ({
  title,
  description,
  actionLabel,
  onAction
}: DangerZoneCardProps) => (
  <section style={{ border: "1px solid #e66464", borderRadius: 10, padding: 12 }}>
    <h4 style={{ color: "#b03030" }}>{title}</h4>
    <div>{description}</div>
    <button
      type="button"
      onClick={onAction}
      style={{ marginTop: 8, background: "#b03030", color: "white" }}
    >
      {actionLabel}
    </button>
  </section>
);

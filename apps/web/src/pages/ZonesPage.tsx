import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import { ZoneManagementFeature } from "@dns-manager/features-dns";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

type ConnectionDoc = {
  _id: Id<"providerConnections">;
};

type ZoneCacheDoc = {
  providerZoneId: string;
  name: string;
  ttl?: number;
};

export const ZonesPage = () => {
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();
  const projectIdValue = projectId as Id<"dnsProjects">;
  const connection = useQuery(
    api.providers.getHetznerConnection,
    projectId ? { projectId: projectIdValue } : "skip"
  ) as ConnectionDoc | null | undefined;
  const zones = useQuery(
    api.zones.list,
    projectId && connection ? { projectId: projectIdValue, connectionId: connection._id } : "skip"
  ) as ZoneCacheDoc[] | undefined;
  const syncZones = useMutation(api.zones.requestSync);

  if (!projectId) return null;

  return (
    <section style={{ display: "grid", gap: 16 }}>
      <h1>Zones</h1>
      <button
        type="button"
        disabled={!connection}
        onClick={() => {
          if (!connection) return;
          void syncZones({ projectId: projectIdValue, connectionId: connection._id });
        }}
      >
        Sync from Hetzner
      </button>

      <ZoneManagementFeature
        zones={zones?.map((zone) => ({
          id: zone.providerZoneId,
          name: zone.name,
          ttl: zone.ttl
        })) ?? []}
        onSelectZone={(zoneId) => navigate(`/projects/${projectId}/zones/${zoneId}/records`)}
      />
    </section>
  );
};

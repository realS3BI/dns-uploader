import { useAction, useMutation, useQuery } from "convex/react";

type QueryRef = Parameters<typeof useQuery>[0];
type MutationRef = Parameters<typeof useMutation>[0];
type ActionRef = Parameters<typeof useAction>[0];

export interface DnsHooksConfig {
  projectsListQuery: QueryRef;
  providersListConnectionsQuery: QueryRef;
  zonesListQuery: QueryRef;
  recordsListQuery: QueryRef;
  zonesSyncAction: ActionRef;
  projectsCreateMutation?: MutationRef;
  recordsUpsertMutation?: MutationRef;
}

export const useProjects = (queryRef: QueryRef) => {
  return useQuery(queryRef);
};

export const useProviderConnections = (queryRef: QueryRef, projectId: string) => {
  return useQuery(queryRef, { projectId });
};

export const useZones = (queryRef: QueryRef, projectId: string, connectionId: string) => {
  return useQuery(queryRef, { projectId, connectionId });
};

export const useRecords = (queryRef: QueryRef, zoneId: string, connectionId: string) => {
  return useQuery(queryRef, { zoneId, connectionId });
};

export const useSyncZone = (actionRef: ActionRef) => {
  return useAction(actionRef);
};

export const useProjectCreate = (mutationRef: MutationRef) => {
  return useMutation(mutationRef);
};

export const useRecordUpsert = (mutationRef: MutationRef) => {
  return useMutation(mutationRef);
};

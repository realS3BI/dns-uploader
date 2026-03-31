import type {
  ProjectSettings,
  ProviderConnection
} from "./types.js";

export interface SecretCipher {
  encrypt(plain: string): Promise<{ ciphertext: string; iv: string; authTag: string }>;
  decrypt(input: { ciphertext: string; iv: string; authTag: string }): Promise<string>;
}

export interface SettingsStore {
  listProjects(ownerId: string): Promise<ProjectSettings[]>;
  getProject(ownerId: string, projectId: string): Promise<ProjectSettings | null>;
  createProject(
    ownerId: string,
    input: Pick<ProjectSettings, "name" | "slug">
  ): Promise<ProjectSettings>;
  updateProject(
    ownerId: string,
    projectId: string,
    input: Partial<Pick<ProjectSettings, "name" | "slug">>
  ): Promise<ProjectSettings>;
  deleteProject(ownerId: string, projectId: string): Promise<void>;

  listProviderConnections(
    ownerId: string,
    projectId: string
  ): Promise<ProviderConnection[]>;
  getProviderConnection(
    ownerId: string,
    connectionId: string
  ): Promise<ProviderConnection | null>;
  upsertProviderConnection(
    ownerId: string,
    input: Omit<ProviderConnection, "id" | "createdAt" | "updatedAt">
  ): Promise<ProviderConnection>;
  deleteProviderConnection(ownerId: string, connectionId: string): Promise<void>;
}

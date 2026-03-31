import type { ProjectSettings, ProviderConnection, SettingsStore } from "@dns-manager/core";

type ProjectInsert = {
  ownerId: string;
  name: string;
  slug: string;
  createdAt: number;
  updatedAt: number;
};

type ConnectionInsert = Omit<ProviderConnection, "id" | "createdAt" | "updatedAt"> & {
  ownerId: string;
  createdAt: number;
  updatedAt: number;
};

export interface ConvexTableAdapter {
  listProjectsByOwner(ownerId: string): Promise<Array<ProjectSettings & { id: string }>>;
  getProjectById(projectId: string): Promise<(ProjectSettings & { id: string }) | null>;
  insertProject(input: ProjectInsert): Promise<string>;
  patchProject(projectId: string, input: Partial<ProjectInsert>): Promise<void>;
  deleteProject(projectId: string): Promise<void>;

  listConnectionsByProject(projectId: string): Promise<ProviderConnection[]>;
  getConnectionById(connectionId: string): Promise<ProviderConnection | null>;
  findConnectionByProjectAndProvider(
    projectId: string,
    provider: string
  ): Promise<ProviderConnection | null>;
  insertConnection(input: ConnectionInsert): Promise<string>;
  patchConnection(connectionId: string, input: Partial<ConnectionInsert>): Promise<void>;
  deleteConnection(connectionId: string): Promise<void>;
}

export interface ConvexSettingsStoreOptions {
  adapter: ConvexTableAdapter;
  now?: () => number;
  idGenerator?: () => string;
}

export const createConvexSettingsStore = (
  options: ConvexSettingsStoreOptions
): SettingsStore => {
  const now = options.now ?? (() => Date.now());

  return {
    async listProjects(ownerId) {
      const projects = await options.adapter.listProjectsByOwner(ownerId);
      return projects.map((project) => ({ ...project }));
    },

    async getProject(ownerId, projectId) {
      const project = await options.adapter.getProjectById(projectId);
      if (!project || project.ownerId !== ownerId) return null;
      return project;
    },

    async createProject(ownerId, input) {
      const timestamp = now();
      const id = await options.adapter.insertProject({
        ownerId,
        name: input.name,
        slug: input.slug,
        createdAt: timestamp,
        updatedAt: timestamp
      });
      const project = await options.adapter.getProjectById(id);
      if (!project) throw new Error("Created project missing");
      return project;
    },

    async updateProject(ownerId, projectId, input) {
      const project = await options.adapter.getProjectById(projectId);
      if (!project || project.ownerId !== ownerId) {
        throw new Error("Project not found");
      }

      await options.adapter.patchProject(projectId, {
        ...input,
        updatedAt: now()
      });

      const updated = await options.adapter.getProjectById(projectId);
      if (!updated) throw new Error("Updated project missing");
      return updated;
    },

    async deleteProject(ownerId, projectId) {
      const project = await options.adapter.getProjectById(projectId);
      if (!project || project.ownerId !== ownerId) {
        throw new Error("Project not found");
      }

      await options.adapter.deleteProject(projectId);
    },

    async listProviderConnections(ownerId, projectId) {
      const project = await options.adapter.getProjectById(projectId);
      if (!project || project.ownerId !== ownerId) {
        return [];
      }
      return options.adapter.listConnectionsByProject(projectId);
    },

    async getProviderConnection(ownerId, connectionId) {
      const connection = await options.adapter.getConnectionById(connectionId);
      if (!connection) return null;

      const project = await options.adapter.getProjectById(connection.projectId);
      if (!project || project.ownerId !== ownerId) return null;

      return connection;
    },

    async upsertProviderConnection(ownerId, input) {
      const project = await options.adapter.getProjectById(input.projectId);
      if (!project || project.ownerId !== ownerId) {
        throw new Error("Project not found");
      }

      const timestamp = now();
      const existing = await options.adapter.findConnectionByProjectAndProvider(
        input.projectId,
        input.provider
      );

      if (existing) {
        await options.adapter.patchConnection(existing.id, {
          ownerId,
          projectId: input.projectId,
          provider: input.provider,
          label: input.label,
          encryptedToken: input.encryptedToken,
          tokenIv: input.tokenIv,
          tokenAuthTag: input.tokenAuthTag,
          tokenVersion: input.tokenVersion,
          updatedAt: timestamp
        });

        const updated = await options.adapter.getConnectionById(existing.id);
        if (!updated) throw new Error("Updated connection missing");
        return updated;
      }

      const id = await options.adapter.insertConnection({
        ownerId,
        projectId: input.projectId,
        provider: input.provider,
        label: input.label,
        encryptedToken: input.encryptedToken,
        tokenIv: input.tokenIv,
        tokenAuthTag: input.tokenAuthTag,
        tokenVersion: input.tokenVersion,
        createdAt: timestamp,
        updatedAt: timestamp
      });

      const created = await options.adapter.getConnectionById(id);
      if (!created) throw new Error("Created connection missing");
      return created;
    },

    async deleteProviderConnection(ownerId, connectionId) {
      const connection = await options.adapter.getConnectionById(connectionId);
      if (!connection) {
        throw new Error("Connection not found");
      }

      const project = await options.adapter.getProjectById(connection.projectId);
      if (!project || project.ownerId !== ownerId) {
        throw new Error("Connection not found");
      }

      await options.adapter.deleteConnection(connectionId);
    }
  };
};

import { describe, expect, it } from "vitest";
import { createConvexSettingsStore, type ConvexTableAdapter } from "../src/convexStore.js";

type ProjectRow = {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  createdAt: number;
  updatedAt: number;
};

type ConnectionRow = {
  id: string;
  projectId: string;
  provider: string;
  label: string;
  encryptedToken: string;
  tokenIv: string;
  tokenAuthTag: string;
  tokenVersion: number;
  createdAt: number;
  updatedAt: number;
};

const createMemoryAdapter = (): ConvexTableAdapter => {
  const projects = new Map<string, ProjectRow>();
  const connections = new Map<string, ConnectionRow>();

  return {
    async listProjectsByOwner(ownerId) {
      return [...projects.values()].filter((project) => project.ownerId === ownerId);
    },
    async getProjectById(projectId) {
      return projects.get(projectId) ?? null;
    },
    async insertProject(input) {
      const id = `p_${projects.size + 1}`;
      projects.set(id, { id, ...input });
      return id;
    },
    async patchProject(projectId, input) {
      const current = projects.get(projectId);
      if (!current) return;
      projects.set(projectId, { ...current, ...input, id: projectId });
    },
    async deleteProject(projectId) {
      projects.delete(projectId);
    },

    async listConnectionsByProject(projectId) {
      return [...connections.values()].filter((row) => row.projectId === projectId);
    },
    async getConnectionById(connectionId) {
      return connections.get(connectionId) ?? null;
    },
    async findConnectionByProjectAndProvider(projectId, provider) {
      return (
        [...connections.values()].find(
          (row) => row.projectId === projectId && row.provider === provider
        ) ?? null
      );
    },
    async insertConnection(input) {
      const id = `c_${connections.size + 1}`;
      connections.set(id, { id, ...input });
      return id;
    },
    async patchConnection(connectionId, input) {
      const current = connections.get(connectionId);
      if (!current) return;
      connections.set(connectionId, { ...current, ...input, id: connectionId });
    },
    async deleteConnection(connectionId) {
      connections.delete(connectionId);
    }
  };
};

describe("convex settings store", () => {
  it("enforces owner scoping", async () => {
    const store = createConvexSettingsStore({ adapter: createMemoryAdapter(), now: () => 1 });

    const project = await store.createProject("owner-1", {
      name: "Main",
      slug: "main"
    });

    const forbiddenRead = await store.getProject("owner-2", project.id);
    expect(forbiddenRead).toBeNull();

    await expect(
      store.updateProject("owner-2", project.id, { name: "Nope" })
    ).rejects.toThrow("Project not found");
  });
});

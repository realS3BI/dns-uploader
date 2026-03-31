import type { Id } from "../_generated/dataModel";

export const getProjectOrThrow = async (
  db: any,
  ownerId: string,
  projectId: Id<"dnsProjects">
) => {
  const project = await db.get(projectId);
  if (!project || project.ownerId !== ownerId) {
    throw new Error("Project not found");
  }
  return project;
};

export const getConnectionOrThrow = async (
  db: any,
  ownerId: string,
  connectionId: Id<"providerConnections">
) => {
  const connection = await db.get(connectionId);
  if (!connection || connection.ownerId !== ownerId) {
    throw new Error("Connection not found");
  }
  return connection;
};

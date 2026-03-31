import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { useNavigate, useParams } from "react-router-dom";
import { ProjectSettingsFeature } from "@dns-manager/features-dns";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

type ProjectDoc = {
  _id: Id<"dnsProjects">;
  name: string;
};

export const ProjectSettingsPage = () => {
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId: string }>();
  const projects = useQuery(api.projects.list, {}) as ProjectDoc[] | undefined;
  const connectHetzner = useMutation(api.providers.connectHetzner);
  const deleteProject = useMutation(api.projects.deleteProject);
  const [label, setLabel] = useState("Hetzner Main");
  const [token, setToken] = useState("");

  if (!projectId) return null;

  const projectIdValue = projectId as Id<"dnsProjects">;

  return (
    <ProjectSettingsFeature
      selectedProjectId={projectId}
      projects={projects?.map((project) => ({ id: project._id, name: project.name })) ?? []}
      providerLabel={label}
      providerToken={token}
      onProjectChange={(nextProjectId) => navigate(`/projects/${nextProjectId}/settings`)}
      onProviderLabelChange={setLabel}
      onProviderTokenChange={setToken}
      onSaveProviderConnection={() => {
        if (!token) return;
        void connectHetzner({ projectId: projectIdValue, label, token }).then(() => setToken(""));
      }}
      onDeleteProject={() => {
        void deleteProject({ projectId: projectIdValue }).then(() => navigate("/projects"));
      }}
    />
  );
};

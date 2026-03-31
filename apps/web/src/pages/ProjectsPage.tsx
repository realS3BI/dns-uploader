import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

type ProjectDoc = {
  _id: Id<"dnsProjects">;
  name: string;
  slug: string;
};

export const ProjectsPage = () => {
  const projects = useQuery(api.projects.list, {}) as ProjectDoc[] | undefined;
  const createProject = useMutation(api.projects.create);
  const [name, setName] = useState("");
  const slug = useMemo(() => name.toLowerCase().trim().replace(/\s+/g, "-"), [name]);

  return (
    <section style={{ display: "grid", gap: 16 }}>
      <h1>Projects</h1>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!name) return;
          void createProject({ name, slug }).then(() => setName(""));
        }}
      >
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Project name" />
        <button type="submit">Create</button>
      </form>
      <ul>
        {projects?.map((project) => (
          <li key={project._id}>
            <strong>{project.name}</strong>{" "}
            <Link to={`/projects/${project._id}/settings`}>Settings</Link>{" | "}
            <Link to={`/projects/${project._id}/zones`}>Zones</Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

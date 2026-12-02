import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useStudio } from "./context/StudioContext";
import { FEATURED_PROJECT_ID, projectReceived, projectTotal } from "./utils";

export function useProjectsView() {
  const { projects, clients, payments } = useStudio();
  return useMemo(
    () =>
      projects.map((project) => {
        const total = projectTotal(project);
        const received = projectReceived(project.id, payments);
        return {
          project,
          client: clients.find((client) => client.id === project.clientId) || null,
          total,
          received,
          outstanding: Math.max(0, total - received),
        };
      }),
    [projects, clients, payments],
  );
}

export function useSelectedProject() {
  const { projects, clients, payments } = useStudio();
  const [params, setParams] = useSearchParams();
  const requested = params.get("project");
  const missing = Boolean(requested && !projects.some((project) => project.id === requested));
  const project = requested
    ? projects.find((item) => item.id === requested) || null
    : projects.find((item) => item.id === FEATURED_PROJECT_ID) || projects[0] || null;
  const total = project ? projectTotal(project) : 0;
  const received = project ? projectReceived(project.id, payments) : 0;
  return {
    project,
    client: clients.find((item) => item.id === project?.clientId) || null,
    total,
    received,
    outstanding: Math.max(0, total - received),
    missing,
    select: (id) => setParams(id ? { project: id } : {}),
  };
}

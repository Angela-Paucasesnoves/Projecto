import React from "react";
import type { Project } from "../types/Project";

interface Props {
  projects: Project[];
  onEdit: (proj: Project) => void;
  onDelete: (projId: string) => void;
  onView: (proj: Project) => void;
}

const ProjectList: React.FC<Props> = ({
  projects,
  onEdit,
  onDelete,
  onView,
}) => {
  return (
    <div>
      {projects.length === 0 ? (
        <p>No tienes proyectos aún</p>
      ) : (
        projects.map((proj) => (
          <div key={proj.id} style={{ marginBottom: "8px" }}>
            <span>
              {proj.title} — Participantes: {proj.participants.join(", ")}
            </span>
            <button onClick={() => onView(proj)} style={{ marginLeft: "4px" }}>
              Ver
            </button>
            <button onClick={() => onEdit(proj)} style={{ marginLeft: "4px" }}>
              Editar
            </button>
            <button
              onClick={() => onDelete(proj.id!)}
              style={{ marginLeft: "4px" }}
            >
              Eliminar
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export default ProjectList;

import React, { useEffect, useState } from "react";
import ProjectForm from "../components/ProjectForm";
import { useAuth } from "../contexts/AuthContext";
import { getProjects, deleteProject } from "../services/projectService";
import { useNavigate } from "react-router-dom";
import Logout from "../components/Logout";
import type { Project } from "../types/Project";

const ProjectListPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProjects = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getProjects(user.uid);
    setProjects(data);
    setLoading(false);
  };

  useEffect(() => {
    if (user) loadProjects();
  }, [user]);

  if (user === undefined) return <div>Cargando usuario...</div>;
  if (user === null) return <div>No estás logueado</div>;
  if (loading) return <div>Cargando proyectos...</div>;

  const handleDelete = async (proj: Project) => {
    if (!proj.id) return;
    if (!window.confirm("¿Seguro que quieres eliminar este proyecto?")) return;
    await deleteProject(proj.id);
    await loadProjects();
  };

  return (
    <div className="page-container">
      {/* TOP BAR */}
      <div className="top-bar">
        <Logout />
      </div>

      {/* CREAR PROYECTO */}
      <div className="card create-project-card">
        <h2>Crear proyecto</h2>
        <ProjectForm onCreated={loadProjects} />
      </div>

      {/* LISTA DE PROYECTOS */}
      <div className="card projects-list-card">
        <h2>Mis proyectos</h2>
        {projects.length === 0 ? (
          <p>No tienes proyectos aún.</p>
        ) : (
          <ul className="projects-list">
            {projects.map((proj) => (
              <li key={proj.id} className="project-item">
                <span>
                  <strong>{proj.title}</strong> — Participantes:{" "}
                  {proj.participants.map((p, index) => (
                    <span key={p.id}>
                      {p.name}
                      {index === 0 ? " (propietario)" : ""}
                      {index < proj.participants.length - 1 ? ", " : ""}
                    </span>
                  ))}
                </span>
                <div className="project-buttons">
                  <button onClick={() => navigate(`/projects/${proj.id}`)}>
                    Ver
                  </button>
                  <button onClick={() => navigate(`/projects/${proj.id}/edit`)}>
                    Editar
                  </button>
                  <button onClick={() => handleDelete(proj)}>Eliminar</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ProjectListPage;

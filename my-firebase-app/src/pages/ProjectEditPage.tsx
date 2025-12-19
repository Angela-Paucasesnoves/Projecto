import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProject, updateProject } from "../services/projectService";
import type { Project } from "../types/Project";
import type { Participant } from "../types/Participant";
import { fixExpensesAfterParticipantsUpdate } from "../services/expenseService";
import { v4 as uuidv4 } from "uuid";
import Logout from "../components/Logout";

const ProjectEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [title, setTitle] = useState("");
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [newParticipantName, setNewParticipantName] = useState("");

  useEffect(() => {
    const loadProject = async () => {
      if (!id) return;
      const p = await getProject(id);
      setProject(p);
      setTitle(p.title);
      setParticipants(p.participants);
    };
    loadProject();
  }, [id]);

  // Añadir nuevo participante
  const handleAddParticipant = () => {
    if (!newParticipantName.trim()) return;
    setParticipants([
      ...participants,
      { id: uuidv4(), name: newParticipantName.trim() },
    ]);
    setNewParticipantName("");
  };

  const handleRemoveParticipant = (pid: string) => {
    if (!project) return;
    if (pid === project.owner) return;
    setParticipants(participants.filter((p) => p.id !== pid));
  };

  const handleNameChange = (pid: string, name: string) => {
    if (!project) return;
    setParticipants(
      participants.map((p) =>
        p.id === pid && p.id !== project.owner ? { ...p, name } : p
      )
    );
  };

  const handleSave = async () => {
    if (!project) return;

    await updateProject(project.id!, { title, participants });
    await fixExpensesAfterParticipantsUpdate(
      project.id!,
      participants.map((p) => p.id)
    );

    navigate("/projects");
  };

  if (!project) return <div>Cargando...</div>;

  return (
    <div className="project-edit-page">
      {/* TOP BAR */}
      <div className="project-edit-topbar">
        <button onClick={() => navigate("/projects")}>
          ← Volver a proyectos
        </button>
        <Logout />
      </div>

      {/* CARD DE EDICIÓN */}
      <div className="project-edit-card">
        <h2>Editar proyecto</h2>

        {/* Título */}
        <div className="edit-row">
          <label>Título:</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <h3>Participantes</h3>

        {/* Lista de participantes */}
        {participants.map((p) => (
          <div key={p.id} className="participant-edit-row">
            <input
              type="text"
              value={p.name}
              disabled={p.id === project.owner}
              onChange={(e) => handleNameChange(p.id, e.target.value)}
            />
            {p.id === project.owner ? (
              <span className="owner-label">Propietario</span>
            ) : (
              <button onClick={() => handleRemoveParticipant(p.id)}>
                Eliminar
              </button>
            )}
          </div>
        ))}

        {/* Añadir participante */}
        <div className="add-participant-row">
          <input
            type="text"
            placeholder="Nuevo participante"
            value={newParticipantName}
            onChange={(e) => setNewParticipantName(e.target.value)}
          />
          <button onClick={handleAddParticipant}>Agregar</button>
        </div>

        {/* Guardar cambios */}
        <div className="save-button-wrapper">
          <button onClick={handleSave}>Guardar cambios</button>
        </div>
      </div>
    </div>
  );
};

export default ProjectEditPage;

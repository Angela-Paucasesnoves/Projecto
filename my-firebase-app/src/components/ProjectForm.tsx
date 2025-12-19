import React, { useEffect, useState } from "react";
import type { Participant } from "../types/Participant";
import type { Project } from "../types/Project";
import { createProject } from "../services/projectService";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";

interface ProjectFormProps {
  onCreated: () => Promise<void>;
}

const ProjectForm: React.FC<ProjectFormProps> = ({ onCreated }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [newParticipantName, setNewParticipantName] = useState("");

  useEffect(() => {
    if (user) {
      setParticipants([
        {
          id: user.uid,
          name: user.displayName || user.email || user.uid,
        },
      ]);
    }
  }, [user]);

  const handleAddParticipant = () => {
    if (!newParticipantName.trim()) return;

    if (participants.some((p) => p.name === newParticipantName.trim())) return;

    setParticipants([
      ...participants,
      { id: uuidv4(), name: newParticipantName.trim() },
    ]);
    setNewParticipantName("");
  };

  const handleRemoveParticipant = (id: string) => {
    if (participants[0]?.id === id) return;

    setParticipants(participants.filter((p) => p.id !== id));
  };

  const handleCreateProject = async () => {
    if (!user) return;
    if (!title.trim()) return alert("El proyecto debe tener un nombre");

    const project: Omit<Project, "id" | "createdAt"> = {
      title,
      owner: user.uid,
      createdBy: user.displayName || user.email || user.uid,
      participants,
    };

    const projectId = await createProject(project);

    await onCreated();
    navigate(`/projects/${projectId}`);
  };

  return (
    <div>
      <input
        type="text"
        placeholder="Nombre del proyecto"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={{ width: "100%", marginBottom: 10 }}
      />

      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        <input
          type="text"
          placeholder="Nuevo participante"
          value={newParticipantName}
          onChange={(e) => setNewParticipantName(e.target.value)}
          style={{ flex: 1 }}
        />
        <button onClick={handleAddParticipant}>Agregar</button>
      </div>

      <div style={{ marginBottom: 10 }}>
        <strong>Participantes:</strong>{" "}
        {participants.map((p, index) => (
          <span key={p.id} style={{ marginRight: 6 }}>
            {p.name}
            {index === 0 ? " (propietario)" : ""}
            {index !== 0 && (
              <button
                onClick={() => handleRemoveParticipant(p.id)}
                style={{
                  marginLeft: 2,
                  padding: "0 0.3rem",
                  backgroundColor: "#ff4d4f",
                  color: "#fff",
                  border: "none",
                  borderRadius: 4,
                  cursor: "pointer",
                }}
              >
                X
              </button>
            )}
            {index < participants.length - 1 ? "," : ""}
          </span>
        ))}
      </div>

      <button onClick={handleCreateProject} style={{ width: "100%" }}>
        Crear proyecto
      </button>
    </div>
  );
};

export default ProjectForm;

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Logout from "../components/Logout";

import type { Project } from "../types/Project";
import type { Expense } from "../types/Expense";

import { getProject } from "../services/projectService";
import {
  getExpenses,
  addExpense,
  deleteExpense,
  updateExpense,
} from "../services/expenseService";

import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";

const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState<Project | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      const p = await getProject(id);
      setProject(p);
      const exp = await getExpenses(id);
      setExpenses(exp);
    };
    load();
  }, [id]);

  if (!user) return <div>Cargando...</div>;
  if (!project) return <div>Cargando proyecto...</div>;

  const handleAddExpense = async (
    concept: string,
    amount: number,
    paidById: string,
    splitWithIds: string[]
  ) => {
    if (!id) return;
    await addExpense(id, concept, amount, paidById, splitWithIds, user.uid);
    const exp = await getExpenses(id);
    setExpenses(exp);
  };

  const handleEditExpense = async (expense: Expense) => {
    if (!id || !expense.id) return;
    await updateExpense(id, expense.id, expense);
    const exp = await getExpenses(id);
    setExpenses(exp);
  };

  const handleDeleteExpense = async (expenseId: string) => {
    if (!id) return;
    await deleteExpense(id, expenseId);
    const exp = await getExpenses(id);
    setExpenses(exp);
  };

  const totalProject = expenses.reduce((sum, e) => sum + e.amount, 0);
  const participantSummary = project.participants.map((p) => {
    let paid = 0;
    let owes = 0;

    expenses.forEach((e) => {
      if (e.paidById === p.id) paid += e.amount;
      else if (e.splitWithIds.includes(p.id))
        owes += e.amount / e.splitWithIds.length;
    });

    return { id: p.id, name: p.name, paid, owes };
  });

  return (
    <div className="project-detail-page">
      <div className="top-bar">
        <button onClick={() => navigate("/projects")}>
          ← Volver a proyectos
        </button>
        <Logout />
      </div>

      <div className="card project-info">
        <h2>Proyecto: {project.title}</h2>
        <p>
          <strong>Propietario:</strong>{" "}
          {project.participants[0]?.name || project.createdBy}
        </p>
        <p>
          <strong>Participantes:</strong>{" "}
          {project.participants.map((p, index) => (
            <span key={p.id}>
              {p.name}
              {index < project.participants.length - 1 ? ", " : ""}
            </span>
          ))}
        </p>
      </div>

      <div className="card expense-form">
        <h3>Añadir un nuevo gasto</h3>
        <ExpenseForm
          participants={project.participants}
          currentUserId={user.uid}
          onAdd={handleAddExpense}
        />
      </div>

      <div className="card expense-list">
        <h3>Lista de los gastos</h3>

        {expenses.length === 0 ? (
          <p
            style={{ textAlign: "center", fontStyle: "italic", color: "#aaa" }}
          >
            No hay gastos registrados aún.
          </p>
        ) : (
          <ExpenseList
            expenses={expenses}
            participants={project.participants}
            onDelete={handleDeleteExpense}
            onEdit={handleEditExpense}
          />
        )}
      </div>

      <div className="card summary">
        <h3>Resumen</h3>
        <p>Total proyecto: {totalProject.toFixed(2)} €</p>
        {participantSummary.map((p) => (
          <p key={p.id}>
            {p.name}: pagó {p.paid.toFixed(2)}€, debe {p.owes.toFixed(2)}€
          </p>
        ))}
      </div>
    </div>
  );
};

export default ProjectDetailPage;

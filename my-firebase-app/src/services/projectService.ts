import { db } from "../firebase";
import {
  collection,
  addDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import type { Project } from "../types/Project";

export const createProject = async (
  project: Omit<Project, "id" | "createdAt">
): Promise<string> => {
  const docRef = await addDoc(collection(db, "projects"), {
    ...project,
    createdAt: Timestamp.now(),
  });
  return docRef.id;
};

export const getProjects = async (userId: string): Promise<Project[]> => {
  const projectsCol = collection(db, "projects");

  const q = query(projectsCol, where("owner", "==", userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Project));
};

export const getProject = async (id: string): Promise<Project> => {
  const docRef = doc(db, "projects", id);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) throw new Error("Proyecto no encontrado");
  return { id: docSnap.id, ...docSnap.data() } as Project;
};

export const updateProject = async (
  id: string,
  updates: Partial<Project>
): Promise<void> => {
  await updateDoc(doc(db, "projects", id), updates);
};

export const deleteProject = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, "projects", id));
};

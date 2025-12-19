import { Timestamp } from "firebase/firestore";
import type { Participant } from "./Participant";

export interface Project {
  id?: string;
  title: string;
  participants: Participant[];
  owner: string;
  createdBy: string;
  createdAt: Timestamp;
}

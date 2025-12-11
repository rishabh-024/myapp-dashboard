export type Role = 'lead' | 'member'

export interface Task {
  id: string
  title: string
  dueDate: string // ISO date string
  progress: number
  completed: boolean
}

export interface Member {
  id: string;
  firstName: string;
  lastName: string;
  name: string
  avatar?: string
  status: 'Working' | 'Break' | 'Meeting' | 'Offline'
  role: 'member' | 'lead';
  statusText?: string;
  tasks: Task[];
}
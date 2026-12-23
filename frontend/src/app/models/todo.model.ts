export type Priority = 'Low' | 'Medium' | 'High';

export type NavView = 'all' | 'today' | 'upcoming' | 'completed';

export type StatusFilter = 'all' | 'active' | 'completed';

export interface Todo {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  createdAt: string;
}

export interface TodoDraft {
  title: string;
  description?: string;
  priority: Priority;
  dueDate: string;
}

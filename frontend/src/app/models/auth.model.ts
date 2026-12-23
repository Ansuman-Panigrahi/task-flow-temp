export type UserRole = 'USER' | 'ADMIN';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  picture?: string;
  provider: 'GOOGLE';
  role: UserRole;
  createdAt: string;
}

export interface AdminOverview {
  totalUsers: number;
  adminCount: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
}

export interface AdminUserSummary {
  id: string;
  name: string;
  email: string;
  picture?: string;
  role: UserRole;
  taskCount: number;
  createdAt: string;
}

export interface AdminTask {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate?: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

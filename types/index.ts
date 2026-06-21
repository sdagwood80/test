export type Quadrant = 
  | 'urgent-important'
  | 'not-urgent-important'
  | 'urgent-not-important'
  | 'not-urgent-not-important';

export interface Task {
  id: string;
  title: string;
  description: string;
  quadrant: Quadrant;
  isCompleted: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface QuadrantConfig {
  key: Quadrant;
  label: string;
  subtitle: string;
  color: string;
  icon: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  quadrant: Quadrant;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  quadrant?: Quadrant;
  isCompleted?: boolean;
}

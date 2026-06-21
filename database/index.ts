import { Task, Quadrant, CreateTaskInput, UpdateTaskInput } from '../types';
import { v4 as uuidv4 } from 'uuid';

export function initializeDatabase(db: import('expo-sqlite').SQLiteDatabase): void {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      quadrant TEXT NOT NULL,
      is_completed INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_tasks_quadrant ON tasks(quadrant);
    CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at);
  `);
}

export function getTasksByQuadrant(
  db: import('expo-sqlite').SQLiteDatabase,
  quadrant: Quadrant
): Task[] {
  const result = db.getAllSync<{
    id: string;
    title: string;
    description: string;
    quadrant: string;
    is_completed: number;
    created_at: number;
    updated_at: number;
  }>('SELECT * FROM tasks WHERE quadrant = ? ORDER BY created_at DESC', [quadrant]);

  return result.map(mapRowToTask);
}

export function getAllTasks(
  db: import('expo-sqlite').SQLiteDatabase
): Task[] {
  const result = db.getAllSync<{
    id: string;
    title: string;
    description: string;
    quadrant: string;
    is_completed: number;
    created_at: number;
    updated_at: number;
  }>('SELECT * FROM tasks ORDER BY created_at DESC');

  return result.map(mapRowToTask);
}

export function addTask(
  db: import('expo-sqlite').SQLiteDatabase,
  input: CreateTaskInput
): Task {
  const id = uuidv4();
  const now = Date.now();
  const task: Task = {
    id,
    title: input.title,
    description: input.description || '',
    quadrant: input.quadrant,
    isCompleted: false,
    createdAt: now,
    updatedAt: now,
  };

  db.runSync(
    'INSERT INTO tasks (id, title, description, quadrant, is_completed, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [task.id, task.title, task.description, task.quadrant, task.isCompleted ? 1 : 0, task.createdAt, task.updatedAt]
  );

  return task;
}

export function updateTask(
  db: import('expo-sqlite').SQLiteDatabase,
  id: string,
  input: UpdateTaskInput
): Task | null {
  const existing = db.getFirstSync<{
    id: string;
    title: string;
    description: string;
    quadrant: string;
    is_completed: number;
    created_at: number;
    updated_at: number;
  }>('SELECT * FROM tasks WHERE id = ?', [id]);

  if (!existing) return null;

  const now = Date.now();
  const updated: Task = {
    id: existing.id,
    title: input.title ?? existing.title,
    description: input.description ?? existing.description,
    quadrant: input.quadrant ?? (existing.quadrant as Quadrant),
    isCompleted: input.isCompleted ?? (existing.is_completed === 1),
    createdAt: existing.created_at,
    updatedAt: now,
  };

  db.runSync(
    'UPDATE tasks SET title = ?, description = ?, quadrant = ?, is_completed = ?, updated_at = ? WHERE id = ?',
    [updated.title, updated.description, updated.quadrant, updated.isCompleted ? 1 : 0, updated.updatedAt, id]
  );

  return updated;
}

export function deleteTask(
  db: import('expo-sqlite').SQLiteDatabase,
  id: string
): boolean {
  const result = db.runSync('DELETE FROM tasks WHERE id = ?', [id]);
  return result.changes > 0;
}

export function toggleTaskComplete(
  db: import('expo-sqlite').SQLiteDatabase,
  id: string
): Task | null {
  const existing = db.getFirstSync<{
    id: string;
    title: string;
    description: string;
    quadrant: string;
    is_completed: number;
    created_at: number;
    updated_at: number;
  }>('SELECT * FROM tasks WHERE id = ?', [id]);

  if (!existing) return null;

  const now = Date.now();
  const newCompleted = existing.is_completed === 1 ? 0 : 1;

  db.runSync(
    'UPDATE tasks SET is_completed = ?, updated_at = ? WHERE id = ?',
    [newCompleted, now, id]
  );

  return {
    ...mapRowToTask(existing),
    isCompleted: newCompleted === 1,
    updatedAt: now,
  };
}

export function searchTasks(
  db: import('expo-sqlite').SQLiteDatabase,
  query: string
): Task[] {
  const searchPattern = `%${query}%`;
  const result = db.getAllSync<{
    id: string;
    title: string;
    description: string;
    quadrant: string;
    is_completed: number;
    created_at: number;
    updated_at: number;
  }>(
    'SELECT * FROM tasks WHERE title LIKE ? OR description LIKE ? ORDER BY created_at DESC',
    [searchPattern, searchPattern]
  );

  return result.map(mapRowToTask);
}

function mapRowToTask(row: {
  id: string;
  title: string;
  description: string;
  quadrant: string;
  is_completed: number;
  created_at: number;
  updated_at: number;
}): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    quadrant: row.quadrant as Quadrant,
    isCompleted: row.is_completed === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

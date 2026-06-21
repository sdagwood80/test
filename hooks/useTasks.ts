import { useState, useCallback, useEffect } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { Task, Quadrant, CreateTaskInput, UpdateTaskInput } from '../types';
import {
  getAllTasks,
  getTasksByQuadrant,
  addTask as dbAddTask,
  updateTask as dbUpdateTask,
  deleteTask as dbDeleteTask,
  toggleTaskComplete as dbToggleTaskComplete,
  searchTasks as dbSearchTasks,
} from '../database';

export function useTasks() {
  const db = useSQLiteContext();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Task[] | null>(null);

  const fetchTasks = useCallback(() => {
    try {
      const allTasks = getAllTasks(db);
      setTasks(allTasks);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    if (searchQuery.trim()) {
      const results = dbSearchTasks(db, searchQuery);
      setSearchResults(results);
    } else {
      setSearchResults(null);
    }
  }, [searchQuery, db]);

  const addTask = useCallback(
    (input: CreateTaskInput): Task => {
      const task = dbAddTask(db, input);
      setTasks((prev) => [task, ...prev]);
      return task;
    },
    [db]
  );

  const updateTask = useCallback(
    (id: string, input: UpdateTaskInput): Task | null => {
      const updated = dbUpdateTask(db, id, input);
      if (updated) {
        setTasks((prev) =>
          prev.map((t) => (t.id === id ? updated : t))
        );
      }
      return updated;
    },
    [db]
  );

  const deleteTask = useCallback(
    (id: string): boolean => {
      const success = dbDeleteTask(db, id);
      if (success) {
        setTasks((prev) => prev.filter((t) => t.id !== id));
      }
      return success;
    },
    [db]
  );

  const toggleComplete = useCallback(
    (id: string): Task | null => {
      const updated = dbToggleTaskComplete(db, id);
      if (updated) {
        setTasks((prev) =>
          prev.map((t) => (t.id === id ? updated : t))
        );
      }
      return updated;
    },
    [db]
  );

  const getTasksByQuadrantFiltered = useCallback(
    (quadrant: Quadrant): Task[] => {
      return tasks.filter((t) => t.quadrant === quadrant);
    },
    [tasks]
  );

  const getTaskCountByQuadrant = useCallback(
    (quadrant: Quadrant): number => {
      return tasks.filter((t) => t.quadrant === quadrant).length;
    },
    [tasks]
  );

  const clearSearch = useCallback(() => {
    setSearchQuery('');
    setSearchResults(null);
  }, []);

  return {
    tasks,
    loading,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
    getTasksByQuadrant: getTasksByQuadrantFiltered,
    getTasksByQuadrantFromDB: (quadrant: Quadrant) => getTasksByQuadrant(db, quadrant),
    getTaskCountByQuadrant,
    searchQuery,
    setSearchQuery,
    searchResults,
    clearSearch,
    refresh: fetchTasks,
  };
}

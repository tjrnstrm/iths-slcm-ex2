import { isSaveFailureSimulated } from "./incident";
import { logger } from "./logger";
import type { Task } from "./tasks";

export const STORAGE_KEY = "task-manager:tasks";

export class StorageError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "StorageError";
  }
}

export function loadTasks(): Task[] {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch (err) {
    logger.error("Failed to read tasks from localStorage", err);
    return [];
  }
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      logger.error("Failed to load tasks: stored data is not a list");
      return [];
    }
    return parsed as Task[];
  } catch (err) {
    logger.error("Failed to load tasks: stored data is not valid JSON", err);
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    if (isSaveFailureSimulated()) {
      // Same error a full or blocked localStorage would throw.
      throw new DOMException("Simulated incident: localStorage is unavailable", "QuotaExceededError");
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    // Callers decide what the failed action was and log it with context.
    throw new StorageError("Failed to save tasks to localStorage", { cause: err });
  }
}

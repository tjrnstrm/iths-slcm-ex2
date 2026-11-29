// Pure business logic for tasks. No side effects here (no localStorage,
// no React) so the functions can be unit tested in isolation.

export const STATUS = {
  IN_PROGRESS: "In progress",
  DONE: "Completed",
} as const;

export type TaskStatus = (typeof STATUS)[keyof typeof STATUS];

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export function createTask(title: string, description = ""): Task {
  const trimmedTitle = title; // DEMO: trim() removed on purpose to show a failing CI run
  if (!trimmedTitle) {
    throw new ValidationError("Title is required");
  }

  return {
    id: crypto.randomUUID(),
    title: trimmedTitle,
    description: description.trim(),
    status: STATUS.IN_PROGRESS,
    createdAt: new Date().toISOString(),
  };
}

export function addTask(tasks: Task[], task: Task): Task[] {
  return [...tasks, task];
}

export function setTaskStatus(tasks: Task[], id: string, status: TaskStatus): Task[] {
  return tasks.map((task) => (task.id === id ? { ...task, status } : task));
}

export function completeTask(tasks: Task[], id: string): Task[] {
  return setTaskStatus(tasks, id, STATUS.DONE);
}

export function deleteTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id);
}

export function countCompleted(tasks: Task[]): number {
  return tasks.filter((task) => task.status === STATUS.DONE).length;
}

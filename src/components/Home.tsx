import { useState } from "react";
import {
  STATUS,
  addTask,
  countCompleted,
  createTask,
  deleteTask,
  setTaskStatus,
  type Task,
} from "../lib/tasks";
import { loadTasks, saveTasks } from "../lib/storage";
import { logger } from "../lib/logger";
import { monitor } from "../lib/monitor";
import MonitoringPanel from "./MonitoringPanel";
import TaskModal from "./TaskModal";
import TaskList from "./TaskList";

// Read storage once when the module loads instead of inside a useState
// initializer: React StrictMode calls initializers twice in development,
// which would log any load error twice.
const initialTasks = loadTasks();

// "StorageError: Failed to save … (QuotaExceededError: …)" for the log line.
function describeError(err: unknown): string {
  if (!(err instanceof Error)) return String(err);
  const cause = err.cause instanceof Error ? ` (${err.cause.name}: ${err.cause.message})` : "";
  return `${err.message}${cause}`;
}

const sectionHeadingClass = "mb-2 text-xs font-medium uppercase tracking-wider";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [modalOpen, setModalOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Save first, then update state: if saving fails, the UI never
  // shows a task that wasn't actually persisted.
  function commit(next: Task[]) {
    saveTasks(next);
    setTasks(next);
  }

  // Called from the modal. Errors are re-thrown so the modal can show them.
  function handleCreate(title: string, description: string) {
    let task: Task;
    try {
      task = createTask(title, description);
    } catch (err) {
      logger.error(`Failed to create task: ${err instanceof Error ? err.message : String(err)}`, err);
      throw err;
    }

    try {
      commit(addTask(tasks, task));
    } catch (err) {
      logger.error(`Failed to save task: "${task.title}" - ${describeError(err)}`, err);
      throw new Error("Could not save the task. Please try again.", { cause: err });
    }
    logger.info(`Task created: "${task.title}"`);
    monitor.recordTaskCreated();
  }

  function handleToggle(id: string) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const next = task.status === STATUS.DONE ? STATUS.IN_PROGRESS : STATUS.DONE;
    try {
      commit(setTaskStatus(tasks, id, next));
    } catch (err) {
      logger.error(`Failed to update task status: "${task.title}" - ${describeError(err)}`, err);
      setActionError("Could not update the task. Please try again.");
      return;
    }
    setActionError(null);
    logger.info(`Task status changed to ${next}: "${task.title}"`);
  }

  function handleDelete(id: string) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    try {
      commit(deleteTask(tasks, id));
    } catch (err) {
      logger.error(`Failed to delete task: "${task.title}" - ${describeError(err)}`, err);
      setActionError("Could not delete the task. Please try again.");
      return;
    }
    setActionError(null);
    logger.info(`Task deleted: "${task.title}"`);
  }

  const completed = countCompleted(tasks);
  const inProgress = tasks.filter((t) => t.status === STATUS.IN_PROGRESS);
  const done = tasks.filter((t) => t.status === STATUS.DONE);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-300 antialiased">
      <main className="mx-auto max-w-2xl px-5 py-10">
        <header className="mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-medium tracking-tight text-zinc-100">Tasks</h1>
            <p className="mt-1 text-sm text-zinc-500" data-testid="task-summary">
              {completed} of {tasks.length} completed
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            aria-label="New task"
            title="New task"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-700 text-xl leading-none text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
          >
            +
          </button>
        </header>

        {actionError && (
          <div
            role="alert"
            className="mb-6 flex items-start justify-between gap-4 rounded-md border border-rose-900/50 bg-rose-950/30 px-4 py-3 text-sm text-rose-300/80"
          >
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              aria-label="Dismiss error"
              className="text-rose-300/60 hover:text-rose-200"
            >
              ×
            </button>
          </div>
        )}

        {tasks.length === 0 ? (
          <p className="py-12 text-center text-sm text-zinc-600">No tasks yet.</p>
        ) : (
          <div className="space-y-10">
            {inProgress.length > 0 && (
              <section aria-labelledby="in-progress-heading">
                <h2 id="in-progress-heading" className={`${sectionHeadingClass} text-amber-500/60`}>
                  In progress · {inProgress.length}
                </h2>
                <TaskList label="In progress tasks" tasks={inProgress} onToggle={handleToggle} onDelete={handleDelete} />
              </section>
            )}
            {done.length > 0 && (
              <section aria-labelledby="completed-heading">
                <h2 id="completed-heading" className={`${sectionHeadingClass} text-emerald-500/50`}>
                  Completed · {done.length}
                </h2>
                <TaskList label="Completed tasks" tasks={done} onToggle={handleToggle} onDelete={handleDelete} />
              </section>
            )}
          </div>
        )}

        <MonitoringPanel />

        <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} onCreate={handleCreate} />
      </main>
    </div>
  );
}

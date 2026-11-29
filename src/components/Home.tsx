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
import TaskModal from "./TaskModal";
import TaskList from "./TaskList";

const sectionHeadingClass = "mb-2 text-xs font-medium uppercase tracking-wider";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [modalOpen, setModalOpen] = useState(false);

  // Save first, then update state: if saving fails, the UI never
  // shows a task that wasn't actually persisted.
  function commit(next: Task[]) {
    saveTasks(next);
    setTasks(next);
  }

  function handleCreate(title: string, description: string) {
    commit(addTask(tasks, createTask(title, description)));
  }

  function handleToggle(id: string) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const next = task.status === STATUS.DONE ? STATUS.IN_PROGRESS : STATUS.DONE;
    commit(setTaskStatus(tasks, id, next));
  }

  function handleDelete(id: string) {
    commit(deleteTask(tasks, id));
  }

  const completed = countCompleted(tasks);
  const inProgress = tasks.filter((t) => t.status === STATUS.IN_PROGRESS);
  const done = tasks.filter((t) => t.status === STATUS.DONE);

  return (
    <>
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

      <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} onCreate={handleCreate} />
    </>
  );
}

import { STATUS, type Task } from "../lib/tasks";

interface Props {
  label: string;
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
      <path
        d="M2.5 4h11M6 4V2.75h4V4M4 4l.75 9.25h6.5L12 4M6.75 6.5v4.5M9.25 6.5v4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function TaskList({ label, tasks, onToggle, onDelete }: Props) {
  return (
    <ul aria-label={label} className="divide-y divide-zinc-800/80 border-y border-zinc-800/80">
      {tasks.map((task) => {
        const done = task.status === STATUS.DONE;
        return (
          <li key={task.id} data-testid="task-item" className="group flex items-start gap-3 py-4">
            <div className="min-w-0 flex-1 space-y-1">
              <h3 className={`text-sm font-medium ${done ? "text-zinc-600 line-through" : "text-zinc-200"}`}>
                {task.title}
              </h3>
              {task.description && (
                <p className={`text-sm whitespace-pre-line ${done ? "text-zinc-600" : "text-zinc-500"}`}>
                  {task.description}
                </p>
              )}
            </div>

            <div className="flex shrink-0 flex-col items-center gap-1.5">
              <button
                type="button"
                onClick={() => onToggle(task.id)}
                aria-label={`${done ? "Mark as in progress" : "Mark as completed"}: ${task.title}`}
                aria-pressed={done}
                title={done ? "Mark as in progress" : "Mark as completed"}
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 ${
                  done
                    ? "border-emerald-700/60 bg-emerald-900/30 text-emerald-500/70"
                    : "border-zinc-700 text-transparent hover:border-zinc-500 hover:text-zinc-500"
                }`}
              >
                <CheckIcon />
              </button>

              <button
                type="button"
                onClick={() => onDelete(task.id)}
                aria-label={`Delete: ${task.title}`}
                title="Delete"
                className="shrink-0 rounded p-1 text-zinc-600 transition-colors hover:text-rose-400/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
              >
                <TrashIcon />
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

import { useEffect, useRef, useState, type FormEvent } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (title: string, description: string) => void;
}

const fieldClass =
  "w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-zinc-200 placeholder-zinc-600 focus:border-zinc-600 focus:outline-none";

export default function TaskModal({ open, onClose, onCreate }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Native <dialog> gives us focus trapping, Escape-to-close and a backdrop.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function reset() {
    setTitle("");
    setDescription("");
    setError(null);
  }

  function handleClose() {
    reset();
    onClose();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      onCreate(title, description);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      onClick={(e) => {
        // Click on the backdrop (the dialog element itself) closes it.
        if (e.target === e.currentTarget) handleClose();
      }}
      aria-labelledby="new-task-heading"
      className="m-auto w-full max-w-md rounded-lg border border-zinc-800 bg-zinc-900 p-0 text-zinc-300 backdrop:bg-black/70"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6">
        <h2 id="new-task-heading" className="text-base font-medium text-zinc-100">
          New task
        </h2>

        <div className="space-y-1.5">
          <label htmlFor="task-title" className="block text-xs uppercase tracking-wider text-zinc-500">
            Title
          </label>
          <input
            id="task-title"
            type="text"
            autoFocus
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError(null);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "task-form-error" : undefined}
            className={fieldClass}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="task-description" className="block text-xs uppercase tracking-wider text-zinc-500">
            Description
          </label>
          <textarea
            id="task-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${fieldClass} resize-none`}
          />
        </div>

        {error && (
          <p id="task-form-error" role="alert" className="text-sm text-rose-400/80">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md px-3 py-1.5 text-sm text-zinc-400 hover:text-zinc-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-md bg-zinc-200 px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-white"
          >
            Create task
          </button>
        </div>
      </form>
    </dialog>
  );
}

import { describe, expect, it } from "vitest";
import {
  STATUS,
  ValidationError,
  addTask,
  completeTask,
  countCompleted,
  createTask,
  deleteTask,
  type Task,
} from "./tasks";

// Helper to build a list of tasks with fixed statuses.
function makeTasks(statuses: Task["status"][]): Task[] {
  return statuses.map((status, i) => ({ ...createTask(`Task ${i + 1}`), status }));
}

describe("createTask", () => {
  it("creates a task with the given title and description, status In progress", () => {
    const task = createTask("Learn Vitest", "Write unit tests");

    expect(task.title).toBe("Learn Vitest");
    expect(task.description).toBe("Write unit tests");
    expect(task.status).toBe(STATUS.IN_PROGRESS);
    expect(task.id).toEqual(expect.any(String));
    expect(task.id).not.toBe("");
    expect(Number.isNaN(Date.parse(task.createdAt))).toBe(false);
  });

  it("throws a ValidationError when the title is missing", () => {
    expect(() => createTask("", "No title")).toThrow(ValidationError);
    expect(() => createTask("", "No title")).toThrow("Title is required");
  });

  // VG: empty/invalid input. A title of only spaces looks filled in but is empty.
  it("rejects a title that only contains whitespace", () => {
    expect(() => createTask("   ")).toThrow(ValidationError);
    expect(() => createTask("\t\n ")).toThrow(ValidationError);
  });

  // VG: edge case. Accidental spaces should not end up in the saved task.
  it("trims surrounding whitespace from title and description", () => {
    const task = createTask("  Learn Vitest  ", "  Write unit tests \n");

    expect(task.title).toBe("Learn Vitest");
    expect(task.description).toBe("Write unit tests");
  });
});

describe("completeTask", () => {
  it("changes the status of the matching task to Completed and leaves others untouched", () => {
    const [first, second] = makeTasks([STATUS.IN_PROGRESS, STATUS.IN_PROGRESS]);

    const result = completeTask([first, second], first.id);

    expect(result.find((t) => t.id === first.id)?.status).toBe(STATUS.DONE);
    expect(result.find((t) => t.id === second.id)?.status).toBe(STATUS.IN_PROGRESS);
    // The original list is not mutated.
    expect(first.status).toBe(STATUS.IN_PROGRESS);
  });

  // VG: edge case. A stale id (e.g. a task deleted in another tab) must not change anything.
  it("leaves the list unchanged when the id does not exist", () => {
    const tasks = makeTasks([STATUS.IN_PROGRESS, STATUS.DONE]);

    expect(completeTask(tasks, "does-not-exist")).toEqual(tasks);
  });
});

describe("deleteTask", () => {
  it("removes the task with the given id from the list", () => {
    const keep = createTask("Keep me");
    const remove = createTask("Remove me");
    const tasks = addTask(addTask([], keep), remove);

    const result = deleteTask(tasks, remove.id);

    expect(result).toHaveLength(1);
    expect(result).toContainEqual(keep);
    expect(result.some((t) => t.id === remove.id)).toBe(false);
  });
});

describe("countCompleted", () => {
  it("counts only tasks with status Completed", () => {
    const tasks = makeTasks([STATUS.DONE, STATUS.IN_PROGRESS, STATUS.DONE, STATUS.IN_PROGRESS, STATUS.DONE]);

    expect(countCompleted(tasks)).toBe(3);
    expect(countCompleted([])).toBe(0);
  });
});

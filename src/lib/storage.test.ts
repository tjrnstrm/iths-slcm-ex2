import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setSaveFailureSimulated } from "./incident";
import { STORAGE_KEY, StorageError, loadTasks, saveTasks } from "./storage";
import { createTask } from "./tasks";

// Vitest runs in Node, which has no real localStorage. This in-memory
// version behaves the same for the methods the app uses.
function memoryLocalStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, String(value)),
    removeItem: (key: string) => void data.delete(key),
    clear: () => data.clear(),
  };
}

beforeEach(() => {
  vi.stubGlobal("localStorage", memoryLocalStorage());
  // The code under test logs errors on purpose; keep the test output clean.
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});

afterEach(() => {
  setSaveFailureSimulated(false);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("storage", () => {
  // VG: persistence. What is saved must come back unchanged, which is what
  // makes tasks survive a page reload.
  it("loads exactly the tasks that were saved", () => {
    const tasks = [createTask("Learn Vitest", "Unit tests"), createTask("Learn Playwright")];

    saveTasks(tasks);

    expect(loadTasks()).toEqual(tasks);
  });

  // VG: invalid stored data. Corrupt data must not crash the app; it starts
  // empty and the problem is logged as an error.
  it("returns an empty list and logs an ERROR when stored data is corrupt", () => {
    localStorage.setItem(STORAGE_KEY, "{not valid json");

    expect(loadTasks()).toEqual([]);
    expect(console.error).toHaveBeenCalledWith(
      expect.stringMatching(/^\[ERROR\] \d\d:\d\d:\d\d - Failed to load tasks/),
      expect.any(SyntaxError),
    );
  });

  // VG: storage failure. A real localStorage error (full or blocked) is
  // wrapped in a StorageError that still carries the original cause.
  it("throws a StorageError with the original cause when localStorage fails", () => {
    const quotaError = new DOMException("Quota exceeded", "QuotaExceededError");
    vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw quotaError;
    });

    let caught: unknown;
    try {
      saveTasks([createTask("Too much data")]);
    } catch (err) {
      caught = err;
    }

    expect(caught).toBeInstanceOf(StorageError);
    expect((caught as StorageError).cause).toBe(quotaError);
  });

  // VG: storage failure. The simulated incident blocks saving, and saving
  // works again once normal mode is restored.
  it("fails to save during the simulated incident and recovers afterwards", () => {
    const task = createTask("Write the report");

    setSaveFailureSimulated(true);
    expect(() => saveTasks([task])).toThrow(StorageError);
    expect(loadTasks()).toEqual([]);

    setSaveFailureSimulated(false);
    saveTasks([task]);
    expect(loadTasks()).toEqual([task]);
  });
});

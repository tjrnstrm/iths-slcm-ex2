import { describe, expect, it } from "vitest";
import { createLogger } from "./logger";
import { METRICS_KEY, countLoggedErrors, createMonitor } from "./monitor";

// In-memory stand-in for localStorage.
function memoryStore() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

const silentSink = { info: () => {}, warn: () => {}, error: () => {} };

describe("monitor", () => {
  it("counts only ERROR log entries as errors", () => {
    const log = createLogger(silentSink);
    const monitor = createMonitor(memoryStore());
    countLoggedErrors(log, monitor);

    log.info('Task created: "A"');
    log.warn("Incident simulation enabled");
    log.error("Failed to save task");
    log.error("Failed to create task: Title is required");

    expect(monitor.getMetrics().errors).toBe(2);
  });

  it("persists counters so a new monitor (after reload) continues from them", () => {
    const store = memoryStore();
    const first = createMonitor(store);
    first.recordTaskCreated();
    first.recordTaskCreated();
    first.recordError();

    const afterReload = createMonitor(store);

    expect(afterReload.getMetrics()).toMatchObject({ tasksCreated: 2, errors: 1 });
    expect(store.getItem(METRICS_KEY)).not.toBeNull();
  });
});

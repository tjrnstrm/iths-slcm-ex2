// Simple monitoring: counts created tasks and errors, and persists the
// counters in localStorage so they survive a page reload.
import { logger, type Logger } from "./logger";

export const METRICS_KEY = "task-manager:metrics";

export interface Metrics {
  tasksCreated: number;
  errors: number;
  lastErrorAt: string | null;
}

export const EMPTY_METRICS: Metrics = { tasksCreated: 0, errors: 0, lastErrorAt: null };

type KeyValueStore = Pick<Storage, "getItem" | "setItem">;

function readMetrics(store: KeyValueStore | null): Metrics {
  try {
    const raw = store?.getItem(METRICS_KEY);
    if (!raw) return EMPTY_METRICS;
    const parsed = JSON.parse(raw) as Partial<Metrics>;
    return {
      tasksCreated: Number(parsed.tasksCreated) || 0,
      errors: Number(parsed.errors) || 0,
      lastErrorAt: typeof parsed.lastErrorAt === "string" ? parsed.lastErrorAt : null,
    };
  } catch {
    return EMPTY_METRICS;
  }
}

export function createMonitor(store: KeyValueStore | null, now: () => Date = () => new Date()) {
  let metrics = readMetrics(store);
  const listeners = new Set<() => void>();

  function update(next: Metrics) {
    metrics = next;
    try {
      store?.setItem(METRICS_KEY, JSON.stringify(metrics));
    } catch {
      // Deliberately not logged: logging an error would count as a new
      // error, which would try to save again, and so on.
    }
    listeners.forEach((listener) => listener());
  }

  return {
    getMetrics: (): Metrics => metrics,
    recordTaskCreated: () => update({ ...metrics, tasksCreated: metrics.tasksCreated + 1 }),
    recordError: () => update({ ...metrics, errors: metrics.errors + 1, lastErrorAt: now().toISOString() }),
    reset: () => update(EMPTY_METRICS),
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export type Monitor = ReturnType<typeof createMonitor>;

/** Every ERROR written to the log increases the error counter. */
export function countLoggedErrors(log: Logger, target: Monitor): () => void {
  return log.subscribe((entry) => {
    if (entry.level === "ERROR") target.recordError();
  });
}

function browserStorage(): KeyValueStore | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export const monitor = createMonitor(browserStorage());
countLoggedErrors(logger, monitor);

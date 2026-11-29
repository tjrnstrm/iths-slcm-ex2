// Small logger that writes timestamped lines to the browser console, e.g.
//   [INFO] 10:30:15 - Task created: "Learn Vitest"
//   [ERROR] 10:35:20 - Failed to save task: "Learn Vitest"

export type LogLevel = "INFO" | "WARN" | "ERROR";

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: Date;
}

// Where log lines end up. Defaults to the console; tests pass a fake.
export interface LogSink {
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** Local time as HH:MM:SS. */
export function formatTime(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function formatLogEntry(entry: LogEntry): string {
  return `[${entry.level}] ${formatTime(entry.timestamp)} - ${entry.message}`;
}

// How many entries the in-memory history keeps (shown in the monitoring panel).
const MAX_HISTORY = 200;

export function createLogger(sink: LogSink = console, now: () => Date = () => new Date()) {
  let history: LogEntry[] = [];
  const listeners = new Set<(entry: LogEntry) => void>();

  function log(level: LogLevel, message: string, error?: unknown): LogEntry {
    const entry: LogEntry = { level, message, timestamp: now() };
    const line = formatLogEntry(entry);

    // The original error is passed as a second argument so the browser
    // console still shows its stack trace.
    const extra = error === undefined ? [] : [error];
    if (level === "ERROR") sink.error(line, ...extra);
    else if (level === "WARN") sink.warn(line, ...extra);
    else sink.info(line, ...extra);

    // A new array on every change lets React detect updates.
    history = [...history, entry].slice(-MAX_HISTORY);
    listeners.forEach((listener) => listener(entry));
    return entry;
  }

  return {
    info: (message: string) => log("INFO", message),
    warn: (message: string, error?: unknown) => log("WARN", message, error),
    error: (message: string, error?: unknown) => log("ERROR", message, error),
    getEntries: (): LogEntry[] => history,
    subscribe(listener: (entry: LogEntry) => void): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Contents of a downloadable log.txt, one formatted entry per line. */
export function formatLogFile(entries: LogEntry[], exportedAt: Date = new Date()): string {
  const header = `# Task Manager log, exported ${exportedAt.toISOString()}`;
  return [header, ...entries.map(formatLogEntry)].join("\n") + "\n";
}

export type Logger = ReturnType<typeof createLogger>;

export const logger = createLogger();

/** Logs errors that nothing else caught, so no failure goes unnoticed. */
export function installGlobalErrorLogging(target: Window = window, log: Logger = logger): void {
  target.addEventListener("error", (event) => {
    log.error(`Uncaught error: ${event.message}`, event.error);
  });
  target.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason instanceof Error ? event.reason.message : String(event.reason);
    log.error(`Unhandled promise rejection: ${reason}`, event.reason);
  });
}

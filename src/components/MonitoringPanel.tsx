import { useSyncExternalStore } from "react";
import { formatLogEntry, formatLogFile, logger, type LogLevel } from "../lib/logger";
import { monitor } from "../lib/monitor";
import { isSaveFailureSimulated, setSaveFailureSimulated, subscribeToIncident } from "../lib/incident";

const RECENT_ENTRIES = 8;

const levelClass: Record<LogLevel, string> = {
  INFO: "text-zinc-500",
  WARN: "text-amber-500/70",
  ERROR: "text-rose-400/80",
};

function downloadLogFile() {
  const blob = new Blob([formatLogFile(logger.getEntries())], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "log.txt";
  link.click();
  URL.revokeObjectURL(url);
}

const buttonClass =
  "rounded-md border border-zinc-800 px-3 py-1.5 text-xs text-zinc-400 transition-colors hover:border-zinc-600 hover:text-zinc-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500";

export default function MonitoringPanel() {
  const metrics = useSyncExternalStore(monitor.subscribe, monitor.getMetrics);
  const entries = useSyncExternalStore(logger.subscribe, logger.getEntries);
  const incident = useSyncExternalStore(subscribeToIncident, isSaveFailureSimulated);

  const recent = entries.slice(-RECENT_ENTRIES).reverse();

  return (
    <details className="group mt-16 border-t border-zinc-800/80 pt-4" aria-label="Monitoring">
      <summary className="flex cursor-pointer list-none items-center justify-between text-xs uppercase tracking-wider text-zinc-500 hover:text-zinc-300 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${incident ? "bg-rose-500/80" : "bg-emerald-500/60"}`}
          />
          Monitoring
        </span>
        <span className="normal-case tracking-normal">
          {metrics.tasksCreated} created · {metrics.errors} {metrics.errors === 1 ? "error" : "errors"}
        </span>
      </summary>

      <div className="mt-6 space-y-6">
        <dl className="grid grid-cols-3 gap-4">
          <div>
            <dt className="text-xs text-zinc-600">Tasks created</dt>
            <dd className="mt-1 text-2xl font-light text-zinc-200" data-testid="metric-tasks-created">
              {metrics.tasksCreated}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-zinc-600">Errors</dt>
            <dd
              className={`mt-1 text-2xl font-light ${metrics.errors > 0 ? "text-rose-400/80" : "text-zinc-200"}`}
              data-testid="metric-errors"
            >
              {metrics.errors}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-zinc-600">Status</dt>
            <dd
              className={`mt-2 text-sm ${incident ? "text-rose-400/80" : "text-emerald-500/60"}`}
              data-testid="system-status"
            >
              {incident ? "Incident: saving fails" : "Operational"}
            </dd>
          </div>
        </dl>

        <div>
          <h3 className="mb-2 text-xs text-zinc-600">Recent log</h3>
          {recent.length === 0 ? (
            <p className="text-xs text-zinc-700">No log entries yet.</p>
          ) : (
            <ol aria-label="Recent log entries" className="space-y-1 font-mono text-xs">
              {recent.map((entry, i) => (
                <li key={`${entry.timestamp.getTime()}-${i}`} className={`break-words ${levelClass[entry.level]}`}>
                  {formatLogEntry(entry)}
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSaveFailureSimulated(!incident)}
            aria-pressed={incident}
            className={
              incident
                ? "rounded-md border border-rose-900/60 bg-rose-950/30 px-3 py-1.5 text-xs text-rose-300/80 hover:text-rose-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
                : buttonClass
            }
          >
            {incident ? "Restore normal mode" : "Simulate save failure"}
          </button>
          <button type="button" onClick={downloadLogFile} className={buttonClass}>
            Download log.txt
          </button>
          <button type="button" onClick={monitor.reset} className={buttonClass}>
            Reset metrics
          </button>
        </div>
      </div>
    </details>
  );
}

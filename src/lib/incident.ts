// Controlled incident: when enabled, every attempt to save tasks fails as if
// localStorage were unavailable. The flag is stored in localStorage (under its
// own key, which is not affected) so it survives a reload until it is turned off.
import { logger } from "./logger";

export const INCIDENT_KEY = "task-manager:simulate-save-failure";

const listeners = new Set<() => void>();

function readFlag(): boolean {
  try {
    return localStorage.getItem(INCIDENT_KEY) === "true";
  } catch {
    return false;
  }
}

let active = readFlag();

export function isSaveFailureSimulated(): boolean {
  return active;
}

export function setSaveFailureSimulated(on: boolean): void {
  if (on === active) return;
  active = on;
  try {
    if (on) localStorage.setItem(INCIDENT_KEY, "true");
    else localStorage.removeItem(INCIDENT_KEY);
  } catch {
    // The in-memory flag still works for this session.
  }

  if (on) logger.warn("Incident simulation enabled: saving tasks will fail");
  else logger.info("Incident simulation disabled: normal mode restored");
  listeners.forEach((listener) => listener());
}

export function subscribeToIncident(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

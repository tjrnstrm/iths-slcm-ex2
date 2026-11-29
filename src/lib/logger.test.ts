import { describe, expect, it, vi } from "vitest";
import { createLogger, formatTime } from "./logger";

// A fixed local time (10:30:15) so the output is predictable.
const fixedNow = () => new Date(2026, 10, 29, 10, 30, 15);

function fakeSink() {
  return { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
}

describe("logger", () => {
  it("formats time as HH:MM:SS with leading zeros", () => {
    expect(formatTime(new Date(2026, 0, 1, 9, 5, 7))).toBe("09:05:07");
  });

  it("writes INFO lines with timestamp and message to console.info", () => {
    const sink = fakeSink();
    const log = createLogger(sink, fixedNow);

    log.info('Task created: "Learn Vitest"');

    expect(sink.info).toHaveBeenCalledWith('[INFO] 10:30:15 - Task created: "Learn Vitest"');
    expect(sink.error).not.toHaveBeenCalled();
  });

  it("writes ERROR lines to console.error and passes the original error along", () => {
    const sink = fakeSink();
    const log = createLogger(sink, fixedNow);
    const cause = new Error("QuotaExceededError");

    log.error("Failed to save task", cause);

    expect(sink.error).toHaveBeenCalledWith("[ERROR] 10:30:15 - Failed to save task", cause);
    expect(sink.info).not.toHaveBeenCalled();
  });
});

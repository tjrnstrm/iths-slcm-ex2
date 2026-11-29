import { expect, test, type Page } from "@playwright/test";

// VG: edge cases and failure handling, tested the way a user experiences them.
// Each test gets a fresh browser context, so localStorage starts empty.

async function openNewTaskModal(page: Page) {
  await page.getByRole("button", { name: "New task" }).click();
}

async function createTask(page: Page, title: string, description = "") {
  await openNewTaskModal(page);
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Description").fill(description);
  await page.getByRole("button", { name: "Create task" }).click();
}

async function openMonitoring(page: Page) {
  await page.getByText("Monitoring", { exact: true }).click();
}

test("keeps tasks and their status after a page reload", async ({ page }) => {
  await page.goto("/");
  await createTask(page, "Survive reload", "Saved in localStorage");
  await createTask(page, "Still in progress");
  await page.getByRole("button", { name: "Mark as completed: Survive reload" }).click();

  await page.reload();

  const completed = page.getByRole("list", { name: "Completed tasks" });
  const inProgress = page.getByRole("list", { name: "In progress tasks" });
  await expect(completed.getByRole("heading", { name: "Survive reload" })).toBeVisible();
  await expect(completed.getByText("Saved in localStorage")).toBeVisible();
  await expect(inProgress.getByRole("heading", { name: "Still in progress" })).toBeVisible();
  await expect(page.getByTestId("task-summary")).toHaveText("1 of 2 completed");
});

test("rejects empty and whitespace-only titles without creating a task", async ({ page }) => {
  await page.goto("/");
  await openNewTaskModal(page);
  const dialog = page.getByRole("dialog");

  await dialog.getByRole("button", { name: "Create task" }).click();
  await expect(dialog.getByRole("alert")).toHaveText("Title is required");

  await dialog.getByLabel("Title").fill("    ");
  await dialog.getByRole("button", { name: "Create task" }).click();
  await expect(dialog.getByRole("alert")).toHaveText("Title is required");

  // The modal stays open, nothing was added, and both attempts were counted.
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByText("No tasks yet.")).toBeVisible();
  await openMonitoring(page);
  await expect(page.getByTestId("metric-errors")).toHaveText("2");
  await expect(page.getByTestId("metric-tasks-created")).toHaveText("0");
});

test("storage incident: the failed save is logged and counted, and the app recovers", async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });

  await page.goto("/");
  await createTask(page, "Before the incident");
  await openMonitoring(page);
  await expect(page.getByTestId("metric-errors")).toHaveText("0");
  await expect(page.getByTestId("system-status")).toHaveText("Operational");

  // Activate the controlled incident and try to save a new task.
  await page.getByRole("button", { name: "Simulate save failure" }).click();
  await expect(page.getByTestId("system-status")).toHaveText("Incident: saving fails");
  await createTask(page, "Write the report");

  // The user sees an error and the task is not added.
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("alert")).toHaveText("Could not save the task. Please try again.");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("heading", { name: "Write the report" })).toHaveCount(0);

  // The error is logged (console and panel) and counted by the monitoring.
  await expect(page.getByTestId("metric-errors")).toHaveText("1");
  await expect(page.getByTestId("metric-tasks-created")).toHaveText("1");
  await expect(
    page.getByRole("list", { name: "Recent log entries" }).getByText(/\[ERROR\] .* Failed to save task: "Write the report"/),
  ).toBeVisible();
  expect(consoleErrors.some((line) => /^\[ERROR\] \d\d:\d\d:\d\d - Failed to save task: "Write the report"/.test(line))).toBe(
    true,
  );

  // Restore normal mode: the same task can now be saved and survives a reload.
  await page.getByRole("button", { name: "Restore normal mode" }).click();
  await expect(page.getByTestId("system-status")).toHaveText("Operational");
  await createTask(page, "Write the report");
  await expect(page.getByRole("heading", { name: "Write the report" })).toBeVisible();
  await expect(page.getByTestId("metric-tasks-created")).toHaveText("2");
  await expect(page.getByTestId("metric-errors")).toHaveText("1");

  await page.reload();
  await expect(page.getByRole("heading", { name: "Write the report" })).toBeVisible();
});

test("starts with an empty list and records the error when stored data is corrupt", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("task-manager:tasks", "{not valid json");
  });

  await page.goto("/");

  await expect(page.getByText("No tasks yet.")).toBeVisible();
  await openMonitoring(page);
  await expect(page.getByTestId("metric-errors")).toHaveText("1");
  await expect(page.getByRole("list", { name: "Recent log entries" })).toContainText(
    "Failed to load tasks: stored data is not valid JSON",
  );
});

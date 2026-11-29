import { expect, test, type Page } from "@playwright/test";

// Each test gets a fresh browser context, so localStorage starts empty.

async function createTask(page: Page, title: string, description = "") {
  await page.getByRole("button", { name: "New task" }).click();
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Description").fill(description);
  await page.getByRole("button", { name: "Create task" }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("creates a task and shows it in the list", async ({ page }) => {
  await createTask(page, "Learn Playwright", "Write E2E tests");

  await expect(page.getByRole("dialog")).toBeHidden();
  const inProgress = page.getByRole("list", { name: "In progress tasks" });
  await expect(inProgress.getByRole("heading", { name: "Learn Playwright" })).toBeVisible();
  await expect(inProgress.getByText("Write E2E tests")).toBeVisible();
});

test("completes a task and shows the Completed status", async ({ page }) => {
  await createTask(page, "Finish the report");

  await page.getByRole("button", { name: "Mark as completed: Finish the report" }).click();

  const completed = page.getByRole("list", { name: "Completed tasks" });
  await expect(completed.getByRole("heading", { name: "Finish the report" })).toBeVisible();
  await expect(page.getByRole("list", { name: "In progress tasks" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Completed · 1/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Mark as in progress: Finish the report" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByTestId("task-summary")).toHaveText("1 of 1 completed");
});

test("deletes a task so it is no longer shown", async ({ page }) => {
  await createTask(page, "Temporary task");
  await expect(page.getByRole("heading", { name: "Temporary task" })).toBeVisible();

  await page.getByRole("button", { name: "Delete: Temporary task" }).click();

  await expect(page.getByRole("heading", { name: "Temporary task" })).toHaveCount(0);
  await expect(page.getByText("No tasks yet.")).toBeVisible();
});

import { test, expect, type Page } from "@playwright/test";

const EMAIL = process.env.PLAYWRIGHT_TEST_EMAIL || "playwright.tester@example.com";
const PASSWORD = process.env.PLAYWRIGHT_TEST_PASSWORD || "TestPass123!";

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByRole("heading", { name: "Kanban Board" }),
  ).toBeVisible({ timeout: 15_000 });
}

function columnHeader(page: Page, title: string) {
  return page.getByRole("button", { name: title, exact: true });
}

function card(page: Page, title: string) {
  return page.getByTestId("card").filter({ hasText: title });
}

function addCardForm(page: Page, columnIndex: number) {
  return page.locator('[data-testid="column"]').nth(columnIndex).getByRole("button", { name: /add a card/i });
}

function cardTitleInput(page: Page) {
  return page.getByPlaceholder("Card title");
}

function cardDetailsInput(page: Page) {
  return page.getByPlaceholder("Details (optional)");
}

function addButton(page: Page) {
  return page.getByRole("button", { name: "Add", exact: true });
}

test("redirects unauthenticated users to login", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/login/);
});

test("logs in and shows the seeded board", async ({ page }) => {
  await login(page);
  await expect(columnHeader(page, "Backlog")).toBeVisible();
  await expect(columnHeader(page, "To Do")).toBeVisible();
  await expect(columnHeader(page, "In Progress")).toBeVisible();
  await expect(columnHeader(page, "Review")).toBeVisible();
  await expect(columnHeader(page, "Done")).toBeVisible();
  await expect(card(page, "Set up project repo")).toBeVisible();
});

test("adds and deletes a card", async ({ page }) => {
  await login(page);

  await addCardForm(page, 0).click();
  await cardTitleInput(page).fill("E2E test card");
  await cardDetailsInput(page).fill("Created by Playwright");
  await addButton(page).click();

  const newCard = card(page, "E2E test card");
  await expect(newCard).toBeVisible();

  await newCard.hover();
  await newCard.getByLabel("Delete card").click();

  await expect(card(page, "E2E test card")).toHaveCount(0);
});

test("renames a column and persists after reload", async ({ page }) => {
  await login(page);

  const newName = `Done ${Date.now()}`;
  await columnHeader(page, "Done").click();
  const renameInput = page.locator('[data-testid="column"][data-column-title="Done"] input');
  await renameInput.fill(newName);
  await renameInput.press("Enter");

  await expect(columnHeader(page, newName)).toBeVisible();

  await page.reload();
  await expect(columnHeader(page, newName)).toBeVisible();

  await columnHeader(page, newName).click();
  const revertInput = page.locator('[data-testid="column"][data-column-title="' + newName + '"] input');
  await revertInput.fill("Done");
  await revertInput.press("Enter");
  await expect(columnHeader(page, "Done")).toBeVisible();
});

test("drags a card into another column", async ({ page }) => {
  await login(page);

  const source = card(page, "Build drag-and-drop");
  const target = card(page, "Review auth flow");

  const sourceBox = await source.boundingBox();
  const targetBox = await target.boundingBox();
  if (!sourceBox || !targetBox) throw new Error("Card not found");

  await page.mouse.move(
    sourceBox.x + sourceBox.width / 2,
    sourceBox.y + sourceBox.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    targetBox.x + targetBox.width / 2,
    targetBox.y + targetBox.height / 2 - 10,
    { steps: 10 },
  );
  await page.mouse.move(
    targetBox.x + targetBox.width / 2,
    targetBox.y + targetBox.height / 2,
    { steps: 5 },
  );
  await page.mouse.up();

  const reviewColumn = page.locator('[data-testid="column"][data-column-title="Review"]');
  await expect(
    reviewColumn.getByTestId("card").filter({ hasText: "Build drag-and-drop" }),
  ).toBeVisible();

  await page.reload();
  await expect(
    reviewColumn.getByTestId("card").filter({ hasText: "Build drag-and-drop" }),
  ).toBeVisible();
});

test("signs out and redirects to login", async ({ page }) => {
  await login(page);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
});

test("shows error toast on failed mutation", async ({ page }) => {
  await login(page);

  // Try to add card with empty title - should show validation error
  await addCardForm(page, 0).click();
  await addButton(page).click();

  await expect(page.getByRole("alert")).toContainText("Card title is required");
});
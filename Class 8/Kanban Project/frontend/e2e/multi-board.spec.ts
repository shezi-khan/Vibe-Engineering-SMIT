import { test, expect, type Page } from "@playwright/test";

const EMAIL = process.env.PLAYWRIGHT_TEST_EMAIL || "playwright.tester@example.com";
const PASSWORD = process.env.PLAYWRIGHT_TEST_PASSWORD || "TestPass123!";

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Kanban" })).toBeVisible({
    timeout: 15_000,
  });
}

test.describe("Multi-board functionality", () => {
  test("can create a new board", async ({ page }) => {
    await login(page);

    // Click board switcher
    await page.getByRole("button", { name: /select board/i }).click();
    await expect(page.getByText("New Board")).toBeVisible();

    // Click new board button
    await page.getByRole("button", { name: "New Board" }).click();
    await expect(page).toHaveURL(/\/boards\/new/);

    // Fill in board details
    await page.getByLabel("Board Title").fill("Test Board");
    await page.getByLabel("Description").fill("A test board for E2E testing");

    // Create board
    await page.getByRole("button", { name: "Create Board" }).click();

    // Should redirect back to board view
    await expect(page).toHaveURL(/\?board=/);
    await expect(page.getByRole("heading", { name: "Kanban" })).toBeVisible();
  });

  test("can switch between boards", async ({ page }) => {
    await login(page);

    // Open board switcher
    await page.getByRole("button", { name: /select board/i }).click();

    // Should show at least one board
    const boardOptions = page.locator('[data-testid="board-option"]');
    const count = await boardOptions.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test("displays correct columns for each board", async ({ page }) => {
    await login(page);

    // First board should have 5 default columns
    const columnCount = await page.locator('[data-testid="column"]').count();
    expect(columnCount).toBe(5);
  });
});

test.describe("Search and filtering", () => {
  test("can search for cards", async ({ page }) => {
    await login(page);

    // Click search button
    await page.getByRole("button", { name: /search/i }).click();
    await expect(page.getByPlaceholder("Card title or details...")).toBeVisible();

    // Type search query
    await page.getByPlaceholder("Card title or details...").fill("test");

    // Perform search
    await page.getByRole("button", { name: "Search" }).click();

    // Wait for results
    await page.waitForTimeout(500);
  });

  test("can filter by priority", async ({ page }) => {
    await login(page);

    // Click search button
    await page.getByRole("button", { name: /search/i }).click();

    // Select priority
    await page.getByLabel("Priority").selectOption("high");

    // Perform search
    await page.getByRole("button", { name: "Search" }).click();

    // Wait for results
    await page.waitForTimeout(500);
  });

  test("can clear search filters", async ({ page }) => {
    await login(page);

    // Click search button
    await page.getByRole("button", { name: /search/i }).click();

    // Fill search
    await page.getByPlaceholder("Card title or details...").fill("test");

    // Clear
    await page.getByRole("button", { name: "Clear" }).click();

    // Input should be empty
    const input = page.getByPlaceholder("Card title or details...");
    await expect(input).toHaveValue("");
  });
});

test.describe("User profile", () => {
  test("can access profile settings", async ({ page }) => {
    await login(page);

    // Click user profile menu
    const profileButton = page.locator("button").filter({ hasText: /^[A-Z]/ }).first();
    await profileButton.click();

    // Click profile settings
    await page.getByRole("button", { name: "Profile Settings" }).click();

    // Should be on profile page
    await expect(page).toHaveURL(/\/profile/);
    await expect(page.getByRole("heading", { name: "Profile Settings" })).toBeVisible();
  });

  test("can update display name", async ({ page }) => {
    await login(page);

    // Go to profile
    const profileButton = page.locator("button").filter({ hasText: /^[A-Z]/ }).first();
    await profileButton.click();
    await page.getByRole("button", { name: "Profile Settings" }).click();

    // Update display name
    await page.getByLabel("Display Name").clear();
    await page.getByLabel("Display Name").fill("Test User");

    // Save
    await page.getByRole("button", { name: "Save Changes" }).click();

    // Should show success message
    await expect(page.getByText(/updated successfully/i)).toBeVisible();
  });

  test("can sign out from profile menu", async ({ page }) => {
    await login(page);

    // Click user profile menu
    const profileButton = page.locator("button").filter({ hasText: /^[A-Z]/ }).first();
    await profileButton.click();

    // Click sign out
    await page.getByRole("button", { name: "Sign Out" }).click();

    // Should be redirected to login
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("Comments functionality", () => {
  test("can add a comment to a card", async ({ page }) => {
    await login(page);

    // Find first card and click it
    const firstCard = page.locator('[data-testid="card"]').first();
    await firstCard.click({ timeout: 5000 });

    // Wait for modal to appear
    await expect(page.getByRole("button", { name: "Comments" })).toBeVisible();

    // Click comments button
    await page.getByRole("button", { name: "Comments" }).click();

    // Add comment
    await page.getByPlaceholder("Add a comment...").fill("Great card!");
    await page.getByRole("button", { name: "Send" }).click();

    // Comment should appear
    await expect(page.getByText("Great card!")).toBeVisible();
  });
});

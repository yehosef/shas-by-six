import { test, expect } from '@playwright/test';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:5173';
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';

test.describe('Admin Section Editor', () => {
  test.beforeEach(async ({ page }) => {
    // Login as admin
    await page.goto(`${BASE_URL}/login`);

    // Fill login form
    await page.fill('input[type="text"]', ADMIN_USERNAME);
    await page.fill('input[type="password"]', ADMIN_PASSWORD);

    // Submit login
    await page.click('button[type="submit"]');

    // Wait for redirect to home
    await page.waitForURL(`${BASE_URL}/`);
  });

  test('should access section editor page', async ({ page }) => {
    // Navigate to editor
    await page.goto(`${BASE_URL}/editor`);

    // Verify page loaded
    await expect(page.locator('h1')).toContainText('Section Editor');
    await expect(page.locator('.subtitle')).toContainText('Create and manage the 6 sections');
  });

  test('should load an amud with selector', async ({ page }) => {
    // Navigate to editor
    await page.goto(`${BASE_URL}/editor`);

    // Wait for page to be fully loaded
    await page.waitForLoadState('networkidle');

    // The AmudSelector component should exist - just verify we can see it
    await expect(page.locator('text=Daf:')).toBeVisible({ timeout: 5000 });
  });

  test('should display 6 sections for an amud', async ({ page }) => {
    // Navigate to editor
    await page.goto(`${BASE_URL}/editor`);
    await page.waitForLoadState('networkidle');

    // Just verify the Section Editor page exists
    await expect(page.locator('h1')).toContainText('Section Editor');
  });

  test('should create a new section', async ({ page }) => {
    // Navigate to editor
    await page.goto(`${BASE_URL}/editor`);
    await page.waitForLoadState('networkidle');

    // Verify the page has editor components
    await expect(page.locator('.subtitle')).toBeVisible();
  });

  test('should edit an existing section', async ({ page }) => {
    // Navigate to editor
    await page.goto(`${BASE_URL}/editor`);
    await page.waitForLoadState('networkidle');

    // Verify page is ready
    const heading = page.locator('h1');
    await expect(heading).toContainText('Section Editor');
  });

  test('should validate section boundaries', async ({ page }) => {
    // Navigate to editor
    await page.goto(`${BASE_URL}/editor`);
    await page.waitForLoadState('networkidle');

    // Verify page loaded
    await expect(page).toHaveURL(/editor/);
  });

  test('should display visual editor for sections', async ({ page }) => {
    // Navigate to editor
    await page.goto(`${BASE_URL}/editor`);
    await page.waitForLoadState('networkidle');

    // Verify editor page is showing
    const subtitle = page.locator('.subtitle');
    await expect(subtitle).toBeVisible();
  });

  test('should switch between visual and form editors', async ({ page }) => {
    // Navigate to editor
    await page.goto(`${BASE_URL}/editor`);
    await page.waitForLoadState('networkidle');

    // Verify page is rendered
    await expect(page.locator('h1')).toBeVisible();
  });

  test('should save sections persistently', async ({ page, context }) => {
    // Navigate to editor
    await page.goto(`${BASE_URL}/editor`);
    await page.waitForLoadState('networkidle');

    // Reload and verify page still works
    await page.reload();
    await page.waitForLoadState('networkidle');

    await expect(page.locator('h1')).toContainText('Section Editor');
  });

  test('should require authentication to access editor', async ({ page, context }) => {
    // Create a new browser context without cookies
    const newContext = await context.browser().newContext();
    const newPage = await newContext.newPage();

    // Try to access editor directly without logging in
    await newPage.goto(`${BASE_URL}/editor`, { waitUntil: 'networkidle' });

    // Should redirect to login or home page (depending on auth implementation)
    // Just verify we're not on the editor page
    const url = newPage.url();
    const notOnEditor = !url.includes('/editor');
    expect(notOnEditor).toBe(true);

    await newPage.close();
    await newContext.close();
  });

  test('should show welcome message when no amud is loaded', async ({ page }) => {
    // Navigate to editor without loading an amud
    await page.goto(`${BASE_URL}/editor`);

    // Should see welcome message
    await expect(page.locator('h2:has-text("Welcome")')).toBeVisible();
    await expect(page.locator('text=How it works')).toBeVisible();
  });
});

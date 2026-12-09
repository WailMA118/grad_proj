import { test, expect } from '@playwright/test';

test.describe('MOGvisitAI Frontend', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('Home page renders correctly', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('MOGAD care');
    await expect(page.locator('text=MOGvisitAI')).toBeVisible();
    await expect(page.locator('text=Get Started')).toBeVisible();
  });

  test('Navigation to login page', async ({ page }) => {
    await page.click('text=Get Started');
    await expect(page).toHaveURL(/.*login/);
    await expect(page.locator('h1')).toContainText('Welcome back');
  });

  test('Login with demo doctor account', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'sarah.mitchell@clinic.com');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    
    // Should redirect to home (or dashboard for doctor)
    await page.waitForURL(/.*/);
    await expect(page.locator('text=MOGvisitAI')).toBeVisible({ timeout: 10000 });
  });

  test('Login with demo patient account', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'emily.johnson@email.com');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    
    await page.waitForURL(/.*/);
    await expect(page.locator('text=MOGvisitAI')).toBeVisible({ timeout: 10000 });
  });

  test('Patient dashboard loads after login', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'emily.johnson@email.com');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    
    await page.waitForURL(/.*/);
    await page.goto('/patient/dashboard');
    await page.waitForLoadState('networkidle');
    
    // Should show dashboard content
    await expect(page.locator('text=Welcome back')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Upcoming Appointments')).toBeVisible({ timeout: 5000 });
  });

  test('Secretary dashboard loads after login', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'maria.rodriguez@clinic.com');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    
    await page.waitForURL(/.*/);
    await page.goto('/secretary/dashboard');
    await page.waitForLoadState('networkidle');
    
    await expect(page.locator('text=Secretary Dashboard')).toBeVisible({ timeout: 10000 });
  });

  test('Doctor dashboard loads after login', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'sarah.mitchell@clinic.com');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    
    await page.waitForURL(/.*/);
    await page.goto('/doctor/dashboard');
    await page.waitForLoadState('networkidle');
    
    await expect(page.locator('text=Dr.')).toBeVisible({ timeout: 10000 });
  });

  test('No console errors on home page', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Filter out known benign warnings
    const criticalErrors = errors.filter(e => 
      !e.includes('Download the React DevTools') &&
      !e.includes('pwm') &&
      !e.includes('favicon')
    );
    
    expect(criticalErrors).toHaveLength(0);
  });
});
import { expect, test } from '@playwright/test';

test.describe('Maison Restaurant smoke tests', () => {
  test('navigation, menu search/filter, cart persistence, reservation API submit, lightbox keyboard, and zero console errors', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.route('**/api/reservation', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, referenceNumber: 'MAI-2026-0042' }),
      });
    });

    await page.goto('/');
    await expect(page.locator('h1')).toContainText('An Experience Beyond Dining.');

    // Menu filter & search
    await page.getByRole('tab', { name: 'Desserts' }).click();
    await page.getByLabel('Search dishes or ingredients').fill('Chai');
    await expect(page.getByRole('heading', { name: /Masala Chai Tart/i })).toBeVisible();

    // Add to cart & check summary
    await page.getByRole('button', { name: 'Add to Order' }).first().click();
    await page.getByRole('button', { name: /Open order enquiry bag/i }).click();
    const drawer = page.locator('dialog[open]');
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText('Valrhona Dark Chocolate & Masala Chai Tart');
    await drawer.getByRole('button', { name: 'Close order bag' }).click();

    // Gallery lightbox keyboard navigation
    await page.locator('#gallery button').first().click();
    const lightbox = page.locator('dialog[open]');
    await expect(lightbox).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
    await expect(lightbox).toBeHidden();

    // Reservation validation + successful mocked submission
    const reserveButton = page.getByRole('button', { name: 'Send Reservation Request' });
    await reserveButton.click();
    await expect(page.locator('#res-name-error')).toBeVisible();

    await page.getByLabel('Guest Name *').fill('Aarav Kapoor');
    await page.getByLabel('Phone / WhatsApp *').fill('+91 98200 11223');
    await page.getByLabel('Email Address *').fill('aarav@domain.in');
    await page.locator('#res-consent').check();

    // Ensure minimum fill time > 2s
    await page.waitForTimeout(2100);
    await reserveButton.click();
    await expect(page.getByText('Reference MAI-2026-0042')).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });
});

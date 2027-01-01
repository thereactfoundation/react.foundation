import { expect, test } from '@playwright/test';

test('the summits archive links to the London program and back', async ({ page }) => {
  await page.goto('/summit');
  await expect(page.getByRole('heading', { level: 1, name: 'Contributors Summits' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Past summits' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'London 2026' })).toBeVisible();
  await expect(page.getByText('10–12 November 2026')).toBeVisible();

  await page.getByRole('link', { name: 'View the 2026 summit' }).click();
  await expect(page).toHaveURL('/summit/2026');
  await expect(page.getByRole('heading', { level: 1, name: 'Contributors Summit 2026' })).toBeVisible();
  await expect(page.locator('#program h3')).toHaveCount(3);
  await expect(page.getByRole('heading', { name: 'Summit goals' })).toBeVisible();
  await expect(page.getByText(/Self-nomination form|Add to calendar/i)).toHaveCount(0);

  await page.getByRole('link', { name: 'All summits' }).click();
  await expect(page).toHaveURL('/summit#past');
  await expect(page.getByRole('heading', { name: 'Past summits' })).toBeInViewport();
});

test('Events links directly to the archived summit', async ({ page }) => {
  await page.goto('/events');
  await expect(page.locator('#event-contributors-summit-2026').getByRole('link')).toHaveAttribute(
    'href', '/summit/2026',
  );
});

test('desktop navigation links to the summit', async ({ page }) => {
  await page.goto('/');

  const summitLink = page.locator('header').getByRole('link', {
    name: 'Summits',
    exact: true,
  });
  await expect(summitLink).toBeVisible();
  await expect(summitLink).toHaveAttribute('href', '/summit');

  await summitLink.click();
  await expect(page).toHaveURL('/summit');
});

test('mobile navigation links to the summit', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();

  const summitLink = page.getByRole('link', { name: 'Summits', exact: true }).last();
  await expect(summitLink).toBeVisible();
  await expect(summitLink).toHaveAttribute('href', '/summit');

  await summitLink.click();
  await expect(page).toHaveURL('/summit');
});

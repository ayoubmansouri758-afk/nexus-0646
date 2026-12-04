import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// A 2-second clip stands in for both transmission files, so the test never waits 30 real seconds.
const clip = readFileSync(fileURLToPath(new URL('../fixtures/transmission-2s.mp4', import.meta.url)));

test.beforeEach(async ({ page }) => {
  await page.route('**/media/nexus-0646-teaser*.mp4', (route) =>
    route.fulfill({ status: 200, contentType: 'video/mp4', body: clip }),
  );
});

test('the transmission plays once, then HD replay is locked and 360p is offered', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Lire la transmission de 2046' })).toBeVisible();

  await page.getByRole('button', { name: 'Démarrer le Détour' }).click();
  await expect(page.getByText('Transmission terminée.')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText(/Relecture haute définition dans/)).toBeVisible();
  await expect(page.getByRole('button', { name: /Revoir en haute définition/ })).toHaveAttribute('aria-disabled', 'true');

  await page.getByRole('button', { name: /Revoir en qualité réduite/ }).click();
  await expect(page.locator('.projection__q')).toHaveText('360p');

  // the cooldown survives a reload
  await page.reload();
  await expect(page.getByText(/Relecture haute définition dans/)).toBeVisible();
});

test('the visitor can always enter without the video', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explorer sans vidéo' }).click();
  await expect(page).toHaveURL(/#\/musee/);
  await expect(page.getByRole('slider', { name: 'Année du musée' })).toBeVisible();
});

test('the timeline answers the keyboard', async ({ page }) => {
  await page.goto('/#/musee/2017');
  const slider = page.getByRole('slider', { name: 'Année du musée' });
  await slider.focus();
  await page.keyboard.press('ArrowDown');
  await expect(slider).toHaveAttribute('aria-valuenow', '2018');
  await page.keyboard.press('End');
  await expect(slider).toHaveAttribute('aria-valuenow', '2046');
  await expect(page).toHaveURL(/#\/musee\/2046/);
});

test('the artifact dock opens an overlay that Escape closes', async ({ page, isMobile }) => {
  await page.goto('/#/musee');
  if (isMobile) await page.getByRole('button', { name: 'Objets' }).click();
  await page.getByRole('button', { name: 'Marteau : Casse-site' }).click();
  await expect(page.getByRole('dialog', { name: 'Casse-site' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

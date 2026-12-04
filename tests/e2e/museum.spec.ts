import { expect, test } from '@playwright/test';

// Part 03: the Détour, the timeline, the year panel, rooms, the guided tour, the 2D fallback.

test('the Détour plays, can be skipped, and lands in the 2026 room', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Explorer sans vidéo' }).click();
  await expect(page.getByRole('dialog', { name: 'Le Détour' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Le Détour' })).toHaveCount(0);
  await expect(page).toHaveURL(/#\/musee/);
  await expect(page.locator('#museum-title')).toHaveText('Salle du 20e anniversaire');
  await expect(page.locator('#museum-title')).toBeFocused();
});

test('the timeline is keyboard operable and keeps the URL in sync', async ({ page }) => {
  await page.goto('/#/musee/2026');
  const slider = page.getByRole('slider', { name: 'Année du musée' });
  await slider.focus();
  await page.keyboard.press('Home');
  await expect(slider).toHaveAttribute('aria-valuenow', '2006');
  await expect(slider).toHaveAttribute('aria-valuetext', /Année 2006, salle des origines, \d+ événements?/);
  await page.keyboard.press('PageDown');
  await expect(slider).toHaveAttribute('aria-valuenow', '2011');
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#\/musee\/2012$/);
  await page.keyboard.press('End');
  await expect(page.locator('#museum-title')).toHaveText('Salle Horizon');
  await expect(page.getByText('Fiction prospective').first()).toBeVisible();
});

test('a deep link opens a year, and an empty year says so honestly', async ({ page }) => {
  await page.goto('/#/musee/2017');
  await expect(page.locator('#museum-title')).toHaveText('Salle des Réseaux');
  await page.goto('/#/musee/2042');
  await expect(page.getByText(/n’a pas d’entrée pour 2042/)).toBeVisible();
});

test('a room opens over the museum and Escape returns to the year', async ({ page }) => {
  await page.goto('/#/musee/2017');
  await page.getByRole('link', { name: 'Visiter cette salle' }).click();
  await expect(page).toHaveURL(/#\/salle\/reseaux$/);
  await expect(page.getByRole('dialog', { name: 'Salle des Réseaux' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/musee\/2017$/);
});

test('the anniversary room links to the five challenges', async ({ page }) => {
  await page.goto('/#/salle/2026');
  const dialog = page.getByRole('dialog', { name: 'Salle du 20e anniversaire' });
  for (const name of ['Jouer', 'Entrer', 'Analyser', 'Parler à Nexi', 'Regarder']) {
    await expect(dialog.getByRole('link', { name })).toBeVisible();
  }
  await expect(dialog.getByText('Site non officiel, réalisé dans le cadre de la Nuit de l’Info 2026.')).toBeVisible();
});

test('the guided tour advances, pauses and exits', async ({ page }) => {
  await page.goto('/#/musee/2031');
  await page.getByRole('button', { name: 'Visite guidée' }).click();
  const slider = page.getByRole('slider', { name: 'Année du musée' });
  await expect(slider).toHaveAttribute('aria-valuenow', '2026');
  await page.getByRole('button', { name: 'Suivant' }).click();
  await expect(slider).toHaveAttribute('aria-valuenow', '2007');
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.waitForTimeout(6500);
  await expect(slider).toHaveAttribute('aria-valuenow', '2007');
  await page.getByRole('button', { name: 'Quitter' }).click();
  await expect(page.getByRole('region', { name: 'Visite guidée' })).toHaveCount(0);
});

test('without WebGL the 2D gallery shows the same content', async ({ browser }) => {
  const context = await browser.newContext();
  await context.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    // @ts-expect-error simulate a browser without WebGL
    HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : get.call(this, type as '2d', ...(rest as []));
    };
  });
  const page = await context.newPage();
  await page.goto('/#/musee/2017');
  await expect(page.locator('.museum-stage[data-mode="2d"]')).toBeVisible();
  await expect(page.locator('#museum-title')).toHaveText('Salle des Réseaux');
  await context.close();
});

test('the museum opens in the light theme and remembers the dark one', async ({ page }) => {
  await page.goto('/#/musee/2024');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Passer au thème sombre' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByText('+1,28 °C', { exact: false }).first()).toBeVisible();
});

test('the climate instrument opens from the dock and the deep link, and keeps baselines apart', async ({ page }) => {
  await page.goto('/#/musee/2024');
  await page.getByRole('button', { name: 'Ouvrir l’Observatoire du climat' }).click();
  const panel = page.getByRole('dialog', { name: 'Observatoire du climat' });
  await expect(panel).toBeVisible();
  await expect(page).toHaveURL(/panneau=climat/);
  await panel.getByRole('slider').focus();
  await page.keyboard.press('End');
  await expect(panel.locator('.climate__readout')).toContainText('1850–1900');
  await expect(panel.locator('.climate__readout')).toContainText('Pas une prévision annuelle');
  await panel.getByRole('tab', { name: 'Ozone' }).click();
  await panel.getByRole('button', { name: '2006' }).click();
  await expect(panel.locator('.climate__readout')).toContainText('84 DU');
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Ouvrir l’Observatoire du climat' })).toBeFocused();
  await page.goto('/#/musee/2026?panneau=climat');
  await expect(page.getByRole('dialog', { name: 'Observatoire du climat' })).toBeVisible();
});

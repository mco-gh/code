const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { pick } = require('./helpers');

test('the language changes during a game and is remembered', async ({ page }) => {
  await page.goto('/');
  await button(page, 'Play the computer').click();
  await pick(page, 'Red Blue');

  await button(page, 'Settings').click();
  await page.getByLabel('Language').selectOption('Français');
  await button(page, 'Terminé').click();
  await expect(button(page, 'Pion 1 : Rouge')).toBeVisible(); // the half-filled row is kept
  await expect(button(page, 'Pion 2 : Bleu')).toBeVisible();
  await expect(button(page, 'Pion 3 : vide')).toBeVisible();

  await page.reload();
  await expect(button(page, 'Lancer une partie')).toBeVisible();
});

const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { lockIn, guess } = require('./helpers');

test.use({ serviceWorkers: 'allow' });

test('after one visit the computer can be played without a network', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready); // the offline copy is saved
  await context.setOffline(true);
  await page.reload();
  await button(page, 'Play the computer').click();
  await lockIn(page, 'Red Red Blue Green');
  await expect(page.getByText('Crack their code!')).toBeVisible();
  await guess(page, 1, 'Red Orange Yellow Green', /^\d exact, \d close$/);
});

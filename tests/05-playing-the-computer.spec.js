const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { lockIn, guess, theirGuess, expectTheirCode } = require('./helpers');

test('the computer hides a code, guesses yours, and can be beaten', async ({ page }) => {
  // With the browser's randomness fixed, its code is always Red Orange Yellow Green.
  await page.addInitScript(() => {
    crypto.getRandomValues = (bytes) => bytes.map((_, i) => { bytes[i] = i; return i; });
    Math.random = () => 0;
  });
  await page.goto('/');
  await page.getByRole('radio', { name: 'Hard' }).check();
  await button(page, 'Play the computer').click();
  await lockIn(page, 'Purple Purple Purple Purple');
  await expect(page.getByText('Crack their code!')).toBeVisible();

  await guess(page, 1, 'Red Orange Green Yellow', '2 exact, 2 close');
  await guess(page, 2, 'Red Orange Yellow Green', '4 exact, 0 close');
  await expect(theirGuess(page, 2)).toBeVisible({ timeout: 15_000 }); // the computer gets its fair two tries
  await expect(page.getByText('Cracked it in 2 tries!')).toBeVisible();
  await expect(page.getByText('They hadn’t cracked yours after 2 tries.')).toBeVisible();
  await expectTheirCode(page, 'Red Orange Yellow Green');

  await page.reload();
  await expect(page.getByRole('radio', { name: 'Hard' })).toBeChecked(); // the level is remembered
});

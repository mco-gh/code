const { test, expect, button, gameCode } = require('./players');
const { expectStatus, pick, lockIn, guess, theirGuess, expectTheirCode, startWithFriend } = require('./helpers');

test('two friends hide a code each, and guesses are scored on both screens', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer);
  await lockIn(host, 'Red Red Blue Green');
  await expectStatus(host, 'Code locked in. Waiting for them to make theirs…');
  await lockIn(guest, 'Yellow Orange Purple Yellow');

  await guess(guest, 1, 'Green Red Blue Red', '2 exact, 2 close');
  const seen = theirGuess(host, 1);
  await expect(seen.getByRole('img', { name: '2 exact, 2 close' })).toBeVisible();
  await expect(seen.getByRole('img', { name: 'Red' })).toHaveCount(2);
  await expectStatus(host, '1 of 10 tries');
  await expectTheirCode(guest, 'Hidden Hidden Hidden Hidden'); // still a secret
});

test('the host\'s level applies to both players', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer, { level: 'Fiendish' });
  for (const page of [host, guest]) {
    await expect(button(page, 'White (8)')).toBeVisible();
    await expect(button(page, /^Peg \d: empty$/)).toHaveCount(5);
  }
});

test('a friend can join with the copied link, but a third person can\'t', async ({ newPlayer }) => {
  const host = await newPlayer();
  await button(host, 'Start a game').click();
  await gameCode(host);
  await button(host, 'Copy link').click();
  await expect(host.getByText('Copied').first()).toBeVisible();
  const link = new URL(await host.evaluate(() => navigator.clipboard.readText()));
  const guest = await newPlayer(link.pathname + link.hash);
  await expectStatus(guest, 'Connected');
  const stranger = await newPlayer(link.pathname + link.hash);
  await expect(stranger.getByText('That game already has two players.')).toBeVisible();
});

test('a row can be corrected before it is sent', async ({ newPlayer }) => {
  const { host } = await startWithFriend(newPlayer);
  await pick(host, 'Red Red');
  await button(host, 'Clear').click();
  await expect(button(host, 'Peg 2: empty')).toBeVisible();
  await expect(button(host, 'Lock it in')).toBeDisabled();
  await host.keyboard.press('5'); // the keyboard works too
  await expect(button(host, 'Peg 2: Blue')).toBeVisible();
});

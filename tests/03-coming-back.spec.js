const { test, expect } = require('./players');
const { button, joinWith } = require('./players');
const { expectStatus, guess, theirGuess, startGuessing } = require('./helpers');

test('a player who drops out comes back with their code and guesses', async ({ newPlayer }) => {
  const { host, guest, code } = await startGuessing(newPlayer);
  await guess(guest, 1, 'Red Blue Blue Red', '2 exact, 1 close');

  await guest.goto('about:blank'); // their tab goes away
  await expectStatus(host, `Away. They can rejoin with ${code}`);
  await guest.goto('/');
  await joinWith(guest, code);

  await expectStatus(host, 'Connected');
  await expect(guest.getByRole('list', { name: 'Your guesses' }).getByRole('img', { name: '2 exact, 1 close' })).toBeVisible();
  await guess(guest, 2, 'Red Red Blue Red', '3 exact, 0 close');
  await guess(host, 1, 'Yellow Yellow Yellow Yellow', '2 exact, 0 close'); // their code came back with them
  await expect(theirGuess(guest, 1).getByRole('img', { name: '2 exact, 0 close' })).toBeVisible();
});

test('when the host leaves, the guest is told and goes back to the start', async ({ newPlayer }) => {
  const { host, guest } = await startGuessing(newPlayer);
  await button(host, 'Leave game').click();
  await host.getByRole('dialog', { name: 'Leave this game?' }).getByRole('button', { name: 'Leave' }).click();
  await expect(guest.getByText('Your opponent left the game.')).toBeVisible();
  await expect(button(guest, 'Start a game')).toBeVisible();
});

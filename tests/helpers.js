// Shared helpers for playing Code. Changes to this file need the user's approval (see .claude/hooks).
const { expect, button, gameCode, joinWith } = require('./players');

const expectStatus = (page, text) => expect(page.getByText(text, { exact: true })).toBeVisible();

/** Fill the row with colors, such as "Red Red Blue Green". */
async function pick(page, colors) {
  for (const color of colors.split(' ')) await button(page, new RegExp(`^${color} \\(`)).click();
}

async function lockIn(page, colors) {
  await pick(page, colors);
  await button(page, 'Lock it in').click();
}

/** Guess a code and check the score it gets, such as "2 exact, 1 close". */
async function guess(page, number, colors, score) {
  await pick(page, colors);
  await button(page, 'Check').click();
  const row = page.getByRole('list', { name: 'Your guesses' }).getByRole('listitem').nth(number - 1);
  await expect(row.getByRole('img', { name: score })).toBeVisible();
}

const theirGuess = (page, number) =>
  page.getByRole('list', { name: 'Their guesses at your code' }).getByRole('listitem').nth(number - 1);

/** The other side's code: "Hidden" pegs until the round is over, then their colors. */
const expectTheirCode = (page, colors) => expect.poll(() => page.getByLabel('Their secret code').getByRole('img')
  .evaluateAll((pegs) => pegs.map((peg) => peg.getAttribute('aria-label')).join(' '))).toBe(colors);

async function startWithFriend(newPlayer, { level = 'Classic' } = {}) {
  const host = await newPlayer();
  await host.getByRole('radio', { name: level }).check();
  await button(host, 'Start a game').click();
  const code = await gameCode(host);
  const guest = await newPlayer();
  await joinWith(guest, code);
  for (const page of [host, guest]) await expectStatus(page, 'Connected');
  return { host, guest, code };
}

/** Start a game in which both codes are already locked in. */
async function startGuessing(newPlayer) {
  const game = await startWithFriend(newPlayer);
  await lockIn(game.host, 'Red Red Blue Green');
  await lockIn(game.guest, 'Yellow Orange Purple Yellow');
  for (const page of [game.host, game.guest]) await expectStatus(page, 'Crack their code! Fill a row and press Check.');
  return game;
}

module.exports = { expectStatus, pick, lockIn, guess, theirGuess, expectTheirCode, startWithFriend, startGuessing };

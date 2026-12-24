const { test, expect, button } = require('./players');
const { expectStatus, guess, expectTheirCode, startGuessing } = require('./helpers');

test('fewest tries wins, the codes are revealed, and a new round can start', async ({ newPlayer }) => {
  const { host, guest } = await startGuessing(newPlayer);
  await guess(guest, 1, 'Red Red Red Red', '2 exact, 0 close');
  await guess(guest, 2, 'Red Red Blue Green', '4 exact, 0 close');
  await expectStatus(guest, 'You cracked it in 2! Waiting to see if they can do better…'); // the host has had no try yet
  await guess(host, 1, 'Green Green Green Green', '0 exact, 0 close');
  await expect(host.getByText('Your guess.')).toBeVisible(); // one more chance to draw
  await guess(host, 2, 'Yellow Yellow Orange Purple', '1 exact, 3 close');

  await expect(guest.getByText('Cracked it in 2 tries!')).toBeVisible();
  await expect(host.getByText('They cracked it in 2 tries')).toBeVisible();
  await expectTheirCode(guest, 'Red Red Blue Green');
  await expectTheirCode(host, 'Yellow Orange Purple Yellow');
  await expect(guest.getByText('doesn’t match the scores')).toBeHidden(); // everyone played fair

  await button(guest, 'Play again').click();
  for (const page of [host, guest]) {
    await expectStatus(page, 'Pick a color for each peg. They won’t see it.');
    await expectStatus(page, '1 win');
  }
});

test('the same number of tries is a draw', async ({ newPlayer }) => {
  const { host, guest } = await startGuessing(newPlayer);
  await guess(guest, 1, 'Red Red Blue Green', '4 exact, 0 close');
  await guess(host, 1, 'Yellow Orange Purple Yellow', '4 exact, 0 close');
  for (const page of [host, guest]) await expect(page.getByText('You both needed 1 try.')).toBeVisible();
});

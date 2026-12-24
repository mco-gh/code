const { test, expect, button } = require('./players');
const { expectTheirCode, startGuessing } = require('./helpers');

test('giving up ends the round and shows both codes, after a second thought', async ({ newPlayer }) => {
  const { host, guest } = await startGuessing(newPlayer);
  const sure = host.getByRole('dialog', { name: 'Give up this round?' });
  await button(host, 'Give up').click();
  await sure.getByRole('button', { name: 'Keep going' }).click();
  await expect(sure).toBeHidden();
  await expect(host.getByText('Crack their code!')).toBeVisible();

  await button(host, 'Give up').click();
  await sure.getByRole('button', { name: 'Give up' }).click();
  await expect(host.getByText('You gave up')).toBeVisible();
  await expect(guest.getByText('Your opponent gave up.')).toBeVisible();
  await expectTheirCode(host, 'Yellow Orange Purple Yellow');
  await expectTheirCode(guest, 'Red Red Blue Green');
});

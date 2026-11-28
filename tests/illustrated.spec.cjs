const { test, expect } = require('@playwright/test');

async function addPerson(page, name) {
  await page.getByRole('button', { name: 'Add your first person' }).or(page.getByRole('button', { name: 'Add someone to the list' })).click();
  const dialog = page.locator('#personDlg');
  await dialog.getByLabel('Name', { exact: true }).fill(name);
  await dialog.getByRole('button', { name: 'Save', exact: true }).click();
}

test('add a gift, change its status and keep its IDs through reorder and reload', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Plan your first gift' })).toBeVisible();
  await addPerson(page, 'Mum');
  await addPerson(page, 'Dad');
  const dad = page.locator('.person').filter({ hasText: 'Dad' });
  await dad.getByRole('button', { name: /Show gifts/ }).click();
  await dad.getByRole('button', { name: 'Add Main gifts' }).click();
  const gift = page.locator('#giftDlg');
  await gift.getByLabel('Present').fill('Garden gloves');
  await gift.getByLabel('Price (£)', { exact: true }).fill('12');
  await gift.getByRole('button', { name: 'Save gift' }).click();
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('santas-list-v1')));
  const initial = (await stored())[1];
  await dad.getByRole('button', { name: 'Gift idea', exact: true }).click();
  await page.locator('#statusDlg').getByRole('button', { name: 'Ordered' }).click();
  await dad.getByRole('button', { name: /Reorder Dad/ }).press('ArrowUp');
  await expect(page.locator('.person').first()).toContainText('Dad');
  await page.reload();
  await expect(page.locator('.person').first()).toContainText('Dad');
  const [first] = await stored();
  expect(first.id).toBe(initial.id);
  expect(first.gifts[0]).toMatchObject({ id: initial.gifts[0].id, name: 'Garden gloves', status: 1 });
});

test('restore a v11.7 backup, download it again and recover an automatic backup', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Settings' }).click();
  const legacy = { version: 10, people: [{ name: 'Gran', budget: 50, gifts: [{ name: 'Tea', price: 8, status: 1 }] }], overallBudget: 50 };
  await page.locator('#restoreFile').setInputFiles({ name: 'legacy.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(legacy)) });
  await page.locator('#confirmDlg').getByRole('button', { name: 'Restore' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download backup' }).click();
  const output = await download;
  const backup = JSON.parse(await require('node:fs/promises').readFile(await output.path(), 'utf8'));
  expect(backup.people[0]).toMatchObject({ name: 'Gran', id: expect.any(Number), gifts: [{ name: 'Tea', id: expect.any(Number), price: 8, status: 1 }] });
  const latest = page.locator('#infoBody').getByRole('button', { name: /^Restore / }).first();
  await expect(async () => {
    await page.getByRole('button', { name: 'Automatic backups' }).click();
    await expect(page.locator('#infoDlg')).toBeVisible();
    const available = await latest.isVisible();
    if (!available) await page.locator('#infoDlg').getByRole('button', { name: 'Close' }).click();
    expect(available).toBe(true);
  }).toPass();
  await latest.click();
  await page.locator('#confirmDlg').getByRole('button', { name: 'Restore' }).click();
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await expect(page.locator('.person')).toContainText('Gran');
});

test('loads the installed shell offline with existing saves', async ({ page, context, request }) => {
  const manifest = await (await request.get('/manifest.webmanifest')).json();
  expect(manifest.display).toBe('standalone');
  expect(manifest.icons.map(icon => icon.sizes)).toEqual(['192x192', '512x512']);
  await page.goto('/');
  await addPerson(page, 'Offline person');
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.person')).toContainText('Offline person');
  await expect(page.locator('.village')).toBeVisible();
  await expect.poll(() => page.evaluate(async () => {
    const faces = await document.fonts.load('16px Nunito');
    return faces.some(face => face.status === 'loaded');
  })).toBe(true);
});

test('shows posting dates and flags an order arriving after 22 December', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-28T12:00:00Z'));
  await page.addInitScript(() => localStorage.setItem('santas-list-v1', JSON.stringify([{
    name: 'Gran', gifts: [
      { name: 'Tea', price: 8, status: 1, eta: '2026-12-22' },
      { name: 'Teapot', price: 18, status: 1, eta: '2026-12-23' },
    ],
  }])));
  await page.goto('/');
  await page.getByRole('button', { name: 'Delivery' }).click();
  await expect(page.getByRole('heading', { name: 'Christmas posting dates' })).toBeVisible();
  await expect(page.locator('.gift').filter({ hasText: 'Teapot' })).toContainText('Expected after 22 December');
  await expect(page.locator('.gift').filter({ has: page.getByText('Tea', { exact: true }) })).not.toContainText('Expected after 22 December');
});

test('requests persistent storage and prepares a backup for the system share sheet', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.storage, 'persisted', { value: async () => false });
    Object.defineProperty(navigator.storage, 'persist', { value: async () => true });
    Object.defineProperty(navigator, 'canShare', { value: () => true });
    Object.defineProperty(navigator, 'share', { value: async ({ files }) => {
      window.sharedBackup = JSON.parse(await files[0].text());
    } });
  });
  await page.goto('/');
  await addPerson(page, 'Recipient');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Protect saved data' }).click();
  await expect(page.getByText('Browser storage protection is on.')).toBeVisible();
  await page.getByRole('button', { name: 'Email myself a backup' }).click();
  await expect.poll(() => page.evaluate(() => window.sharedBackup?.people[0].name)).toBe('Recipient');
});

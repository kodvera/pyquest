// Gerçek uygulamada tıklama akışları. Her test kendi geçici profiliyle başlar.
const { test, expect } = require('@playwright/test');
const { launch, newProfile, removeProfile } = require('./launch.js');

let profile;
let session;
test.beforeEach(async () => {
  profile = newProfile();
  session = await launch(profile);
});
test.afterEach(async () => {
  await session?.app.close();
  removeProfile(profile);
});

const nav = (page, view) => page.click(`.nav-btn[data-view="${view}"]`);

test('açılış ve menüden gezinme', async () => {
  const { page } = session;
  // Açılış ekranı öğrenme yolu.
  await expect(page.locator('#view-path')).toHaveClass(/active/);
  await nav(page, 'dashboard');
  await expect(page.locator('#view-dashboard')).toHaveClass(/active/);
  await nav(page, 'path');
  await expect(page.locator('.journey-card').first()).toBeVisible();
  await nav(page, 'sandbox');
  await expect(page.locator('#view-sandbox')).toHaveClass(/active/);
  await nav(page, 'settings');
  await expect(page.locator('#view-settings')).toHaveClass(/active/);
});

test('ders: yanlış çıktı farkı gösterir, doğru çözüm tamamlar, ilerleme yeniden açılışta kalır', async () => {
  let { page } = session;
  // Alıştırma bulmacaları bu akışın konusu değil; bitmiş say.
  await page.evaluate(() => saveStudyState(LESSONS[0].id, { practice: true }));
  await nav(page, 'path');
  await page.locator('.journey-card').first().click();
  await expect(page.locator('#view-lesson')).toHaveClass(/active/);
  await expect(page.locator('#lesson-title')).toHaveText(await page.evaluate(() => LESSONS[0].title));

  await page.fill('#code-editor', 'print("yanlis")');
  await page.click('#run-code');
  await expect(page.locator('#term-status')).toHaveClass(/err/);
  await expect(page.locator('#output-diff')).toBeVisible();

  await page.fill('#code-editor', await page.evaluate(() => LESSONS[0].solution));
  await page.click('#run-code');
  await expect(page.locator('#term-status')).toHaveClass(/ok/);
  await expect(page.locator('#victory-bar')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('pyquest_done'))).toBe('[1]');
  const xp = await page.evaluate(() => Number(localStorage.getItem('pyquest_xp')));
  expect(xp).toBeGreaterThan(0);

  await session.app.close();
  session = await launch(profile);
  ({ page } = session);
  expect(await page.evaluate(() => [localStorage.getItem('pyquest_done'), Number(localStorage.getItem('pyquest_xp'))])).toEqual(['[1]', xp]);
});

test('serbest editör: Python çalışır, çıktı görünür', async () => {
  const { page } = session;
  await nav(page, 'sandbox');
  await page.fill('#sandbox-editor', 'print(6 * 7, "ğüş")');
  await page.click('#sandbox-run');
  await expect(page.locator('#sandbox-out')).toContainText('42 ğüş');
});

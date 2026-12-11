// Gerçek uygulamada tıklama akışları. Her test kendi geçici profiliyle başlar.
const { test, expect } = require('@playwright/test');
const { launch, newProfile, removeProfile } = require('./launch.js');

let profile;
let session;
test.beforeEach(async () => {
  profile = newProfile();
  session = await launch(profile);
  // İlk açılış turu kendi testinde; diğer akışları modal kapatmasın.
  await session.page.evaluate(() => localStorage.setItem('pyquest_onboarding_v1', 'done'));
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
  // Bugünün hedefi ve seri kartı ders bitince güncellenir.
  await page.click('#celebrate-close');
  await nav(page, 'dashboard');
  await expect(page.locator('.dash-today .dash-caption')).toHaveText('1 / 3');
  await expect(page.locator('.dash-today-row').first()).toHaveClass(/is-done/);
  await expect(page.locator('.dash-streak')).toContainText('İyi başlangıç!');
  await expect(page.locator('.dash-streak-warn')).toHaveCount(0);
  await expect(page.locator('.day-dot.is-today')).toHaveClass(/is-done/);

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

test('ilk açılış turu, seri kartı ve bugünün hedefi (TR + EN)', async () => {
  const { page } = session;
  await page.evaluate(() => localStorage.removeItem('pyquest_onboarding_v1'));
  await nav(page, 'dashboard');
  const tour = page.locator('dialog.pq-onboarding');
  await expect(tour).toBeVisible();
  // Atla: ders açılmaz, yalnız işaretlenir.
  await tour.getByRole('button', { name: 'Atla' }).click();
  await expect(tour).toHaveCount(0);
  await expect(page.locator('#view-dashboard')).toHaveClass(/active/);
  expect(await page.evaluate(() => localStorage.getItem('pyquest_onboarding_v1'))).toBe('done');
  await nav(page, 'path');
  await nav(page, 'dashboard');
  await expect(tour).toHaveCount(0);

  // Kartlar: seri ilk sırada, bugünün hedefi 3 ders.
  await expect(page.locator('#dashboard-grid > :first-child')).toHaveClass(/dash-streak/);
  await expect(page.locator('.dash-streak')).toContainText('Bugün başla, seriyi kur');
  await expect(page.locator('.dash-streak')).toContainText('Bugün henüz çalışmadın');
  await expect(page.locator('.day-dots li')).toHaveCount(7);
  await expect(page.locator('.dash-today h3')).toHaveText('Bugünün hedefi — 3 ders');
  await expect(page.locator('.dash-today-row')).toHaveCount(3);
  await expect(page.locator('.dash-today-row.is-next')).toContainText('Şimdi');

  // Hemen başla: üç adımın sonunda ders 1 açılır.
  await page.evaluate(() => localStorage.removeItem('pyquest_onboarding_v1'));
  await nav(page, 'path');
  await nav(page, 'dashboard');
  await tour.getByRole('button', { name: 'İleri' }).click();
  await tour.getByRole('button', { name: 'Geri' }).click();
  await tour.getByRole('button', { name: 'İleri' }).click();
  await tour.getByRole('button', { name: 'İleri' }).click();
  await tour.getByRole('button', { name: 'Hemen başla' }).click();
  await expect(page.locator('#view-lesson')).toHaveClass(/active/);
  await expect(page.locator('#lesson-title')).toHaveText(await page.evaluate(() => LESSONS[0].title));

  // İngilizce metinler.
  await page.evaluate(() => localStorage.setItem('pyquest_lang_v1', 'en'));
  await page.reload();
  await page.waitForFunction(() => document.readyState === 'complete' && window.PyQuestApp);
  await nav(page, 'dashboard');
  await expect(page.locator('.dash-streak')).toContainText('Start today, build your streak');
  await expect(page.locator('.dash-streak')).toContainText("You haven't studied yet today");
  await expect(page.locator('.dash-today h3')).toHaveText("Today's goal — 3 lessons");
  await expect(page.locator('.dash-today-row.is-next')).toContainText('Now');

  // Azaltılmış hareket: şerit geçişi kapalı.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.locator('.day-dot-mark').first().evaluate((node) => parseFloat(getComputedStyle(node).transitionDuration))).toBeLessThan(0.001);
});

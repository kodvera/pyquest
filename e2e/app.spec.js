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

test('ders: beklenen çıktıyı hazır yazı olarak yazdırmak dersi geçirmez', async () => {
  const { page } = session;
  // İlk üç ders bitmiş: "Devam et" dördüncü derse (type()) götürür.
  await page.evaluate(() => {
    localStorage.setItem('pyquest_done', JSON.stringify(LESSONS.slice(0, 3).map((lesson) => lesson.id)));
    saveStudyState(LESSONS[3].id, { practice: true });
  });
  await page.reload();
  await nav(page, 'path');
  await page.click('#continue-btn');
  await expect(page.locator('#lesson-title')).toHaveText(await page.evaluate(() => LESSONS[3].title));

  const expected = await page.evaluate(() => LESSONS[3].expectedOutput.split('\n'));
  const copy = `t = type(1)\n${expected.map((line) => `print("${line}")`).join('\n')}`;
  await page.fill('#code-editor', copy);
  await page.click('#run-code');
  await expect(page.locator('#term-status')).toHaveClass(/err/);
  await expect(page.locator('#error-help')).toContainText('hazır yazı');
  await expect(page.locator('#victory-bar')).toBeHidden();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('pyquest_done')).includes(LESSONS[3].id))).toBe(false);

  await page.fill('#code-editor', await page.evaluate(() => LESSONS[3].solution));
  await page.click('#run-code');
  await expect(page.locator('#term-status')).toHaveClass(/ok/);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('pyquest_done')).includes(LESSONS[3].id))).toBe(true);
});

test('taşınabilir yedek: parolayla indirilir, yanlış parola reddedilir, doğru parolayla geri yüklenir', async () => {
  const { page } = session;
  await page.evaluate(() => {
    localStorage.setItem('pyquest_xp', '123');
    localStorage.setItem('pyquest_done', '[1]');
    // İndirme penceresi açılmasın: oluşan dosya sayfada tutulur.
    URL.createObjectURL = (blob) => { window.__blob = blob; return 'blob:pyquest-test'; };
    HTMLAnchorElement.prototype.click = function click() { window.__download = { name: this.download }; };
  });
  await nav(page, 'settings');
  await page.getByRole('button', { name: 'Taşınabilir yedek indir' }).click();
  const dialog = page.locator('dialog.pq-modal');
  await dialog.locator('input[type="password"]').nth(0).fill('kisa');
  await dialog.locator('input[type="password"]').nth(1).fill('kisa');
  await dialog.getByRole('button', { name: 'Tamam' }).click();
  await expect(dialog.locator('.backup-password-error')).toHaveText('Parola en az 8 karakter olmalı.');
  await dialog.locator('input[type="password"]').nth(0).fill('gizli-parola-1');
  await dialog.locator('input[type="password"]').nth(1).fill('gizli-parola-2');
  await dialog.getByRole('button', { name: 'Tamam' }).click();
  await expect(dialog.locator('.backup-password-error')).toHaveText('İki parola aynı değil.');
  await dialog.locator('input[type="password"]').nth(1).fill('gizli-parola-1');
  await dialog.getByRole('button', { name: 'Tamam' }).click();
  await expect(dialog).toHaveCount(0);
  await page.waitForFunction(() => window.__download);
  const file = await page.evaluate(async () => ({ name: window.__download.name, text: await window.__blob.text() }));
  expect(file.name).toMatch(/^pyquest-tasinabilir-yedek-/);
  expect(JSON.parse(file.text).format).toBe('pyquest-backup-portable-v1');
  expect(file.text).not.toContain('pyquest_xp');

  await page.evaluate(() => localStorage.setItem('pyquest_xp', '0'));
  const input = page.locator('#view-settings input[type="file"]');
  const upload = { name: file.name, mimeType: 'application/json', buffer: Buffer.from(file.text) };
  await input.setInputFiles(upload);
  await dialog.locator('input[type="password"]').fill('yanlis-parola');
  await dialog.getByRole('button', { name: 'Tamam' }).click();
  await expect(page.locator('#view-settings .settings-status').filter({ hasText: 'Parola yanlış' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('pyquest_xp'))).toBe('0');

  await input.setInputFiles(upload);
  await dialog.locator('input[type="password"]').fill('gizli-parola-1');
  await dialog.getByRole('button', { name: 'Tamam' }).click();
  await dialog.getByRole('button', { name: 'Onayla' }).click();
  await page.waitForLoadState('domcontentloaded');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('pyquest_xp'))).toBe('123');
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

test('yerel sıralama: kendi rekorların ağ isteği atmaz (TR + EN)', async () => {
  const { page } = session;
  const key = (ago) => {
    const d = new Date();
    d.setDate(d.getDate() - ago);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  // Bu hafta 120 XP; önceki hafta 90 XP (+%33); 20 gün önce 300 XP (aylık toplamı değiştirir).
  const history = { [key(0)]: 60, [key(2)]: 60, [key(9)]: 90, [key(20)]: 300 };
  await page.evaluate((h) => {
    localStorage.setItem('pyquest_activity_v1', JSON.stringify(h));
    localStorage.setItem('pyquest_xp', '1234');
    localStorage.setItem('pyquest_daily_goal', '50');
    window.__fetchCalls = 0;
    const real = window.fetch;
    window.fetch = (...args) => { window.__fetchCalls += 1; return real(...args); };
  }, history);
  const requests = [];
  page.on('request', (request) => { if (/^(https?|wss?):/.test(request.url())) requests.push(request.url()); });

  await nav(page, 'leaderboard');
  await page.click('#lb-mode-local');
  const local = page.locator('.lb-local');
  await expect(local).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('pyquest_lb_tab_v1'))).toBe('local');
  await expect(page.locator('.lb-chart[role="img"]')).toHaveAttribute('aria-label', /hedef 50 XP/);
  await expect(page.locator('.lb-chart-bar')).toHaveCount(7);
  await expect(page.locator('.lb-chart-bar:not(.is-empty)')).toHaveCount(2);
  await expect(page.locator('.lb-chart-goal')).toBeVisible();
  await expect(page.locator('.lb-big')).toHaveText('120 XP');
  await expect(page.locator('.lb-delta')).toHaveText('+%33 geçen haftaya göre');
  await expect(page.locator('.lb-delta')).toHaveClass(/is-up/);
  await expect(page.locator('.lb-record')).toHaveCount(4);
  await expect(page.locator('.lb-record').first()).toContainText('300 XP');

  await page.click('#lb-period-month');
  await expect(page.locator('.lb-big')).toHaveText('510 XP');
  await expect(page.locator('.lb-chart-bar')).toHaveCount(30);
  await page.click('#lb-period-all');
  await expect(page.locator('.lb-big')).toHaveText('1.234 XP');

  // Seçim hatırlanır; İngilizce metinler.
  await page.evaluate(() => localStorage.setItem('pyquest_lang_v1', 'en'));
  await page.reload();
  await page.waitForFunction(() => document.readyState === 'complete' && window.PyQuestApp);
  await page.evaluate(() => { window.__fetchCalls = 0; const real = window.fetch; window.fetch = (...a) => { window.__fetchCalls += 1; return real(...a); }; });
  await nav(page, 'leaderboard');
  await expect(page.locator('#lb-mode-local')).toHaveText('Your records');
  await expect(page.locator('#lb-mode-local')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.lb-delta')).toHaveText('+33% vs last week');
  await expect(page.locator('.lb-chart-bar')).toHaveCount(7);

  // Kanıt: yerel mod açıkken hiçbir ağ isteği ve fetch çağrısı yok.
  expect(await page.evaluate(() => window.__fetchCalls)).toBe(0);
  expect(requests).toEqual([]);

  // Hiç veri yoksa boş durum ve derse başla.
  await page.evaluate(() => { localStorage.removeItem('pyquest_activity_v1'); localStorage.setItem('pyquest_xp', '0'); });
  await nav(page, 'path');
  await nav(page, 'leaderboard');
  await expect(page.locator('.lb-local-empty')).toContainText('No records yet');
  await page.click('#lb-local-start');
  await expect(page.locator('#view-lesson')).toHaveClass(/active/);
});

// Basılı tut onayı: tıklamak diyalog açmaz ve silmez; 3 sn basılı tutmak siler, erken bırakmak silmez.
const noDialogs = (page) => {
  const seen = [];
  page.on('dialog', (dialog) => { seen.push(dialog.message()); dialog.dismiss(); });
  return seen;
};
const seedProgress = (page) => page.evaluate(() => { localStorage.setItem('pyquest_xp', '500'); localStorage.setItem('pyquest_done', '[1]'); });
const xpOf = (page) => page.evaluate(() => localStorage.getItem('pyquest_xp'));
async function holdMouse(page, selector, ms) {
  const box = await page.locator(selector).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

for (const lang of ['tr', 'en']) {
  test(`ilerlemeyi sıfırla: tıklama diyalog açmaz, erken bırakmak silmez, 3 sn basılı tutmak siler (${lang})`, async () => {
    const { page } = session;
    const dialogs = noDialogs(page);
    if (lang === 'en') {
      await page.evaluate(() => localStorage.setItem('pyquest_lang_v1', 'en'));
      await page.reload();
      await page.waitForFunction(() => document.readyState === 'complete' && window.PyQuestApp);
    }
    await seedProgress(page);
    await nav(page, 'settings');
    const reset = page.locator('#reset-progress');
    await expect(reset).toHaveAttribute('type', 'button');
    await expect(reset).toContainText(lang === 'en' ? 'Reset progress' : 'İlerlemeyi sıfırla');
    const hintId = await reset.getAttribute('aria-describedby');
    await expect(page.locator(`#${hintId}`)).toHaveText(lang === 'en' ? 'Press and hold for 3 seconds to confirm' : 'Onaylamak için 3 saniye basılı tutun');

    await reset.click();
    // Erken bırakınca görünür ipucu (toast) çıkar.
    await expect(page.locator('#toast-container .toast').last()).toContainText(lang === 'en' ? 'Press and hold for 3 seconds' : '3 saniye basılı tutun');
    expect(await xpOf(page)).toBe('500');
    await expect(page.locator('dialog.pq-modal')).toHaveCount(0);

    await holdMouse(page, '#reset-progress', 1200);
    await page.waitForTimeout(2200); // eşik geçse bile bırakılmış basış silmez
    expect(await xpOf(page)).toBe('500');
    expect(await reset.evaluate((b) => b.style.getPropertyValue('--hold-progress'))).toBe('0');

    await holdMouse(page, '#reset-progress', 3400);
    await expect.poll(() => xpOf(page)).not.toBe('500');
    expect(await page.evaluate(() => localStorage.getItem('pyquest_done'))).not.toBe('[1]');
    expect(dialogs).toEqual([]);
  });
}

test('klavye: Tab ile sıfırla düğmesine gelinir, Space basılı tutulunca silinir, erken bırakınca silinmez', async () => {
  const { page } = session;
  const dialogs = noDialogs(page);
  await seedProgress(page);
  await nav(page, 'settings');
  await page.locator('#reset-progress').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.activeElement?.blur());
  let reached = false;
  for (let i = 0; i < 200 && !reached; i += 1) {
    await page.keyboard.press('Tab');
    reached = await page.evaluate(() => document.activeElement?.id === 'reset-progress');
  }
  expect(reached).toBe(true);
  // Odak halkası görünür (yalnız :focus değil, :focus-visible).
  expect(await page.locator('#reset-progress').evaluate((b) => b.matches(':focus-visible') && getComputedStyle(b).outlineStyle !== 'none')).toBe(true);

  await page.keyboard.down('Space');
  await page.waitForTimeout(1200);
  await page.keyboard.up('Space');
  await page.waitForTimeout(2200);
  expect(await xpOf(page)).toBe('500');

  await page.keyboard.down('Space');
  await page.waitForTimeout(3400);
  await page.keyboard.up('Space');
  await expect.poll(() => xpOf(page)).not.toBe('500');
  expect(dialogs).toEqual([]);
});

test('sıralamadan ayrıl: tıklama diyalog açmaz ve leave() çağırmaz; 3 sn basılı tutunca bir kez çağrılır', async () => {
  const { page } = session;
  const dialogs = noDialogs(page);
  const requests = [];
  page.on('request', (request) => { if (/^(https?|wss?):/.test(request.url())) requests.push(request.url()); });
  // Gerçek sunucuya dokunmamak için katılım ve ayrılma sayfa içinde taklit edilir.
  await page.evaluate(() => {
    window.__left = 0;
    window.PyQuestHub = { ...window.PyQuestHub, active: () => true }; // asıl nesne dondurulmuş
    window.PyQuestLeaderboard.leave = async () => { window.__left += 1; return null; };
  });
  await nav(page, 'settings');
  const leave = page.locator('#leave-leaderboard');
  await expect(leave).toBeVisible();
  await leave.click();
  await page.waitForTimeout(300);
  await expect(page.locator('dialog.pq-modal')).toHaveCount(0);
  await holdMouse(page, '#leave-leaderboard', 1000);
  await page.waitForTimeout(2500);
  expect(await page.evaluate(() => window.__left)).toBe(0);
  await holdMouse(page, '#leave-leaderboard', 3400);
  await expect.poll(() => page.evaluate(() => window.__left)).toBe(1);
  expect(dialogs).toEqual([]);
  expect(requests).toEqual([]);
});

test('düğme hijyeni: görünür her düğmenin type özniteliği ve erişilebilir adı var', async () => {
  const { page } = session;
  const problems = new Set();
  for (const view of ['dashboard', 'path', 'sandbox', 'settings', 'leaderboard']) {
    await nav(page, view);
    const found = await page.evaluate(() => [...document.querySelectorAll('button')]
      .filter((b) => b.offsetParent !== null)
      .filter((b) => !b.hasAttribute('type') || !(b.getAttribute('aria-label') || b.getAttribute('aria-labelledby') || b.textContent.trim() || b.title))
      .map((b) => b.outerHTML.slice(0, 120)));
    found.forEach((item) => problems.add(item));
  }
  expect([...problems]).toEqual([]);
});

// PyQuest giriş noktası (ES modülü). Modüller şu sırayla değerlendirilir: core, lesson, sandbox, nav, dashboard.
// Import sırası eski üst düzey kodun sırasını korur (tek fark: nav'ın dinleyicileri artık lesson/sandbox'tan sonra kurulur; ortak öğe yok); değiştirme.
import {
  hooks, completedIds, currentLessonIdx, xp, readStoredJSON, trackLessons, applyTheme, flushStudyTime, todayKey, getStreak,
  escapeHtml, highlightCode, emitGameEvent, awardXp, getProfileName, updateSoundBtn, updateHUD, nextLessonIndex, getDailyGoal,
} from './js/app-core.js';
import { openLesson, setStepProgress } from './js/app-lesson.js';
import './js/app-sandbox.js';
import { switchView } from './js/app-nav.js';
import { saveProfileName, renderDashboard, renderStats, renderSettings } from './js/app-dashboard.js';

Object.assign(hooks, { openLesson, switchView, renderDashboard, renderStats, renderSettings });

// KÖPRÜ: klasik betikler (study.js, profile.js, shop.js, games.js, bosses.js, quests.js, achievements.js,
// leaderboard.js, animations.js) bu adları eskiden olduğu gibi çıplak ad ya da window.X ile kullanır.
// Yeniden atanan durum getter ile verilir ki okumalar hep güncel kalsın; dışarıdan atayan betik yok.
Object.assign(window, {
  readStoredJSON, trackLessons, applyTheme, flushStudyTime, todayKey, getStreak, escapeHtml, highlightCode,
  switchView, setStepProgress, openLesson, emitGameEvent, awardXp, getProfileName, saveProfileName, nextLessonIndex, getDailyGoal,
});
Object.defineProperties(window, {
  completedIds: { get: () => completedIds },
  currentLessonIdx: { get: () => currentLessonIdx },
});

// Init
Icons.hydrate();
updateSoundBtn();
const themeRefund = PyQuestEconomy.removeThemeItems();
if (themeRefund > 0) Animator.showToast(t('Temalar kaldırıldı; satın aldığın temalar için {n} PyCoin iade edildi.', { n: themeRefund }), 'info', 'info');
if (window.pyquestAPI?.restoredFrom) Animator.showToast(t('Kayıtların okunamadı; {date} tarihli otomatik yedek geri yüklendi.', { date: new Date(window.pyquestAPI.restoredFrom).toLocaleString(LANG) }), 'info', 'info');
updateHUD();
saveProfileName(getProfileName());
openLesson(currentLessonIdx);
switchView('path', true);
updateReviewBadge();

window.PyQuestApp = {
  awardXp,
  xp: () => xp,
  level: () => Math.floor(xp / 200) + 1,
  switchView,
};
// Bir modülün hatası uygulamanın geri kalanını durdurmasın.
[window.PyQuestQuests, window.PyQuestProfile, window.PyQuestLeaderboard, window.PyQuestAchievements, window.PyQuestLearnStats, window.PyQuestLevelUp, window.PyQuestTitles].forEach((mod) => {
  try { mod?.init?.(); } catch (error) { console.error(error); }
});

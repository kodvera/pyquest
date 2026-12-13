// Ders stüdyosu: ders açma, kod editörü, taslaklar, çalıştırma/doğrulama ve ders tamamlama.
import {
  hooks, setCurrentLessonIdx, currentLessonIdx, highlightCode, track, setTrack, TRACKS, updateHUD, completedIds, awardXp,
  emitGameEvent,
} from './app-core.js';

// Lesson Studio Elements
const stepBar = document.getElementById('lesson-step-bar');
const stepLabel = document.getElementById('lesson-step-label');
const chapterBadge = document.getElementById('lesson-chapter-badge');
const xpPill = document.getElementById('lesson-xp-pill');
const lessonTitle = document.getElementById('lesson-title');
const lessonDesc = document.getElementById('lesson-desc');
const animStage = document.getElementById('anim-stage');
const animCaption = document.getElementById('anim-caption');
const stageTimelineFill = document.getElementById('stage-timeline-fill');
const playAnimIco = document.getElementById('play-anim-ico');
const playAnimLabel = document.getElementById('play-anim-label');

function updatePlayBtn(playing) {
  playAnimIco.innerHTML = Icons.svg(playing ? 'pause' : 'play', 14);
  playAnimLabel.textContent = t(playing ? 'Duraklat' : 'Oynat');
}
const lessonTask = document.getElementById('lesson-task');
const hintBtn = document.getElementById('hint-btn');
const hintBox = document.getElementById('hint-box');
const codeEditor = document.getElementById('code-editor');
const codeHighlight = document.getElementById('code-highlight');
const lineNumbers = document.getElementById('line-numbers');
const consoleOut = document.getElementById('console-out');
const outputDiff = document.getElementById('output-diff');
const diffExpected = document.getElementById('diff-expected');
const diffActual = document.getElementById('diff-actual');
const termStatus = document.getElementById('term-status');
const errorHelp = document.getElementById('error-help');
const victoryBar = document.getElementById('victory-bar');

export function syncEditorVisuals(editor, numEl, highlightEl) {
  const count = editor.value.split('\n').length;
  numEl.textContent = Array.from({ length: count }, (_, i) => i + 1).join('\n');
  highlightEl.innerHTML = highlightCode(editor.value, highlightEl === codeHighlight ? LESSONS[currentLessonIdx].track : 'python');
}

function lessonDraftKey(lessonId) {
  // Code differs between languages, so English drafts are kept separately.
  return `pyquest_lesson_draft_v1_${LANG === 'en' ? 'en_' : ''}${lessonId}`;
}

function saveLessonDraft(value = codeEditor.value) {
  const lesson = LESSONS[currentLessonIdx];
  if (lesson) localStorage.setItem(lessonDraftKey(lesson.id), value);
}

export function bindCodeEditor(editor, numEl, highlightEl, onRun, onChange = () => {}, onSave = () => {}) {
  editor.addEventListener('input', () => {
    syncEditorVisuals(editor, numEl, highlightEl);
    onChange(editor.value);
  });
  editor.addEventListener('scroll', () => {
    numEl.scrollTop = editor.scrollTop;
    highlightEl.scrollTop = editor.scrollTop;
    highlightEl.scrollLeft = editor.scrollLeft;
  });
  // Esc'ten sonraki Tab / Shift+Tab editörden çıkar (klavye tuzağı olmasın).
  const hint = document.getElementById(editor.getAttribute('aria-describedby'));
  let tabLeaves = false;
  const setTabLeaves = (value) => {
    if (tabLeaves === value) return;
    tabLeaves = value;
    hint.textContent = t(value ? 'Şimdi Tab ile editörden çıkabilirsin' : 'Esc, sonra Tab → editörden çık');
    hint.classList.toggle('armed', value);
  };
  editor.addEventListener('blur', () => setTabLeaves(false));
  editor.addEventListener('keydown', (e) => {
    SoundFX.keyFromEvent(e);
    if (e.key === 'Escape') { setTabLeaves(true); return; }
    if (e.key === 'Shift' || (e.key === 'Tab' && tabLeaves)) return;
    setTabLeaves(false);
    // insertText keeps Ctrl+Z working and fires 'input', which syncs and saves.
    const insert = (text) => document.execCommand('insertText', false, text);
    if (e.key === 'Tab') {
      e.preventDefault();
      const { selectionStart: s, selectionEnd: end, value } = editor;
      if (value.slice(s, end).includes('\n')) {
        const from = value.slice(0, s).lastIndexOf('\n') + 1;
        const to = value[end - 1] === '\n' ? end - 1 : end;
        editor.setSelectionRange(from, to);
        insert(value.slice(from, to).replace(/^/gm, '    '));
        editor.setSelectionRange(from, editor.selectionEnd);
      } else {
        insert('    ');
      }
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onRun();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      onSave();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const line = editor.value.slice(0, editor.selectionStart).split('\n').pop();
      const indent = (line.match(/^\s*/) || [''])[0] + (/[:{[(]$/.test(line.trimEnd()) ? '    ' : '');
      insert(`\n${indent}`);
    }
  });
}

export function setStepProgress(step) {
  stepBar.style.width = `${(step / 3) * 100}%`;
  stepLabel.textContent = t('Adım {n}/3', { n: step });
}

export function openLesson(idx) {
  if (!canLeaveExam(() => openLesson(idx))) return;
  const safeIndex = Math.max(0, Math.min(LESSONS.length - 1, Number(idx) || 0));
  setCurrentLessonIdx(safeIndex);
  const lesson = LESSONS[safeIndex];
  localStorage.setItem('pyquest_last_lesson_id', String(lesson.id));
  const ch = CHAPTERS.find((c) => c.id === lesson.chapter);
  if (lesson.track !== track) setTrack(lesson.track);
  document.getElementById('lesson-filename').textContent = TRACKS[lesson.track].file;
  document.getElementById('lesson-runtime').textContent = lesson.track === 'python' ? t('Python · Pyodide') : TRACKS.js.name;
  document.getElementById('prev-lesson-btn').disabled = LESSONS[safeIndex - 1]?.track !== lesson.track;
  updateHUD();

  chapterBadge.textContent = ch.title;
  xpPill.textContent = `+${lesson.xp} XP`;
  lessonTitle.textContent = lesson.title;
  lessonDesc.innerHTML = lesson.description;
  renderGuide(lesson, document.getElementById('lesson-guide'));
  document.querySelector('.studio-left').scrollTop = 0;
  lessonTask.textContent = lesson.task;
  hintBox.classList.add('hidden');
  hintBtn.setAttribute('aria-expanded', 'false');

  const savedDraft = localStorage.getItem(lessonDraftKey(lesson.id));
  codeEditor.value = savedDraft === null ? lesson.starterCode : savedDraft;
  syncEditorVisuals(codeEditor, lineNumbers, codeHighlight);

  consoleOut.textContent = t('Kodu çalıştırmak için "Çalıştır" butonuna bas (veya Ctrl+Enter)...');
  outputDiff.classList.add('hidden');
  termStatus.textContent = t('Hazır');
  termStatus.className = 'term-status';
  victoryBar.classList.add('hidden');
  errorHelp.classList.add('hidden');
  document.getElementById('input-note').textContent = lesson.inputs
    ? t('Bu derste input() cevapları otomatik verilir: {list}', { list: lesson.inputs.join(', ') })
    : '';

  renderLessonMeta(lesson);

  hooks.switchView('lesson');
  const ready = completedIds.has(lesson.id) || readStudyState(lesson.id).practice;
  setLessonStep(ready ? 'code' : 'learn');
  Animator.renderStage(animStage, lesson, animCaption, stageTimelineFill, updatePlayBtn);
  if (ready) Animator.stopAutoPlay();
  startPractice(lesson);
  updateAssistUI(lesson);
}

document.getElementById('play-anim').onclick = () => {
  SoundFX.click();
  const playing = Animator.togglePlay();
  updatePlayBtn(playing);
};

document.getElementById('replay-anim').onclick = () => {
  SoundFX.click();
  Animator.renderStage(animStage, LESSONS[currentLessonIdx], animCaption, stageTimelineFill, updatePlayBtn);
};

document.getElementById('step-anim').onclick = () => {
  SoundFX.snap();
  Animator.stepStage(animStage, LESSONS[currentLessonIdx], animCaption);
};

// Code Editor Interactions
bindCodeEditor(
  codeEditor,
  lineNumbers,
  codeHighlight,
  runLessonCode,
  (value) => saveLessonDraft(value),
  () => Animator.showToast(t('Ders taslağı bu cihazda kaydedildi.'), 'info', 'check'),
);

async function canReplaceDraft(nextCode) {
  const current = codeEditor.value;
  if (current === nextCode || current === LESSONS[currentLessonIdx].starterCode) return true;
  return PyQuestUI.confirm({ message: t('Yazdığın kod silinip yerine yenisi gelsin mi?'), danger: true });
}

document.getElementById('lesson-load-starter').onclick = async () => {
  if (!(await canReplaceDraft(LESSONS[currentLessonIdx].starterCode))) return;
  codeEditor.value = LESSONS[currentLessonIdx].starterCode;
  saveLessonDraft(codeEditor.value);
  syncEditorVisuals(codeEditor, lineNumbers, codeHighlight);
};

document.getElementById('copy-lesson-code').onclick = async () => {
  try {
    await navigator.clipboard.writeText(codeEditor.value);
    Animator.showToast(t('Kod panoya kopyalandı.'), 'info', 'check');
  } catch (_) {
    codeEditor.focus();
    codeEditor.select();
    document.execCommand('copy');
    codeEditor.setSelectionRange(codeEditor.value.length, codeEditor.value.length);
    Animator.showToast(t('Kod panoya kopyalandı.'), 'info', 'check');
  }
};

hintBtn.onclick = () => {
  SoundFX.click();
  const lesson = LESSONS[currentLessonIdx];
  const { assist } = readStudyState(lesson.id);
  // 1. basış ipucunu açar, 2. basış büyük ipucunu verir, sonrakiler açıp kapatır.
  if (assist === 1 && !hintBox.classList.contains('hidden')) raiseAssist(lesson, 2);
  else if (assist === 0) raiseAssist(lesson, 1);
  else hintBox.classList.toggle('hidden');
  if (assist < 2) hintBox.classList.remove('hidden');
  hintBtn.setAttribute('aria-expanded', String(!hintBox.classList.contains('hidden')));
  updateAssistUI(lesson);
};

document.getElementById('solution-btn').onclick = async () => {
  SoundFX.click();
  const lesson = LESSONS[currentLessonIdx];
  const costsXp = !completedIds.has(lesson.id) && readStudyState(lesson.id).assist < 3;
  if (costsXp) {
    const replaces = codeEditor.value !== lesson.solution && codeEditor.value !== lesson.starterCode;
    const message = [
      t('Çözümü görürsen bu dersten {full} XP yerine {xp} XP kazanırsın.', { full: lesson.xp, xp: PyQuestPractice.xpFor(lesson.xp, 3) }),
      replaces ? t('Yazdığın kod silinip yerine yenisi gelsin mi?') : t('Çözüm gösterilsin mi?'),
    ];
    if (!(await PyQuestUI.confirm({ message: message.join(' ') }))) return;
  } else if (!(await canReplaceDraft(lesson.solution))) return;
  codeEditor.value = LESSONS[currentLessonIdx].solution;
  saveLessonDraft(codeEditor.value);
  syncEditorVisuals(codeEditor, lineNumbers, codeHighlight);
  raiseAssist(LESSONS[currentLessonIdx], 3);
  updateAssistUI(LESSONS[currentLessonIdx]);
};

document.getElementById('reset-code').onclick = async () => {
  SoundFX.click();
  const lesson = LESSONS[currentLessonIdx];
  if (codeEditor.value !== lesson.starterCode && !(await PyQuestUI.confirm({ message: t('Bu dersteki taslak başlangıç koduna döndürülsün mü?'), danger: true }))) return;
  localStorage.removeItem(lessonDraftKey(lesson.id));
  codeEditor.value = lesson.starterCode;
  syncEditorVisuals(codeEditor, lineNumbers, codeHighlight);
};

function completeLesson(lesson, runBtn) {
  const prevBadges = new Set(BADGES.filter((b) => b.check(completedIds)).map((b) => b.id));
  const earned = PyQuestPractice.xpFor(lesson.xp, readStudyState(lesson.id).assist);
  completedIds.add(lesson.id);
  localStorage.setItem('pyquest_done', JSON.stringify([...completedIds]));
  scheduleLesson(lesson.id, true, true);
  awardXp(earned);
  updateReviewBadge();
  Animator.flyCoinsToHUD(runBtn, document.getElementById('xp-target'), 7);
  setTimeout(() => showCelebration(lesson, earned), 500);
  emitGameEvent('lesson-complete', { lesson, earned, assist: readStudyState(lesson.id).assist });
  // Başarım modülü yüklüyse rozet bildirimini o gösterir (çift bildirim olmasın).
  if (!window.PyQuestAchievements) BADGES.forEach((b) => {
    if (!prevBadges.has(b.id) && b.check(completedIds)) {
      setTimeout(() => {
        SoundFX.badge();
        Animator.showToast(t('Yeni Rozet: {title}', { title: b.title }), 'gold', 'trophy');
      }, 700);
    }
  });
}

// Doğru çıktıdan sonra: kopyalanmış çıktı, istenen yapılar ve gizli testler. Sorun varsa açıklamasını döndürür.
async function verifySolution(lesson, code) {
  const copied = PyQuestPractice.copiedOutputLines(code, lesson);
  if (copied.length) {
    return t('Çıktı doğru görünüyor, ama "{line}" satırını hazır yazı olarak yazdırdın. Bu sonucu kodunla hesapla.', { line: copied[0] });
  }
  const missing = PyQuestPractice.missingRequirements(code, lesson.id, lesson.track, lesson.need);
  if (missing.length) {
    return t('Çıktı doğru, ama görev şunları kullanmanı istiyor: {list}', { list: missing.join('  ') });
  }
  const normalize = PyQuestCore.normalizeOutput;
  for (const test of PyQuestPractice.testsFor(lesson.id, LANG, lesson)) {
    const source = test.append ? `${code}\n${test.append}` : code;
    const runner = runnerFor(test.inputs ? { ...lesson, inputs: test.inputs } : lesson);
    const result = await runner(source);
    const expected = test.append ? `${lesson.expectedOutput}\n${test.out}` : test.out;
    if (!result.ok || normalize(result.stdout) !== normalize(expected)) {
      return t('Gizli test geçmedi: kodun başka değerlerle de doğru çalışmalı.');
    }
  }
  return null;
}

async function runLessonCode() {
  const lesson = LESSONS[currentLessonIdx];
  const runBtn = document.getElementById('run-code');
  if (runBtn.disabled) return;
  const hadFocus = document.activeElement === runBtn;
  runBtn.disabled = true;
  termStatus.textContent = t('Çalışıyor...');
  termStatus.className = 'term-status';
  outputDiff.classList.add('hidden');
  errorHelp.classList.add('hidden');
  const fail = (status) => {
    SoundFX.error();
    termStatus.textContent = status;
    termStatus.className = 'term-status err';
    victoryBar.classList.add('hidden');
  };

  try {
    const code = codeEditor.value;
    const res = await runnerFor(lesson)(code);
    if (LESSONS[currentLessonIdx] !== lesson) return; // user moved to another lesson meanwhile

    emitGameEvent('code-run', { ok: Boolean(res.ok), where: 'lesson', track: lesson.track });
    if (!res.ok) {
      consoleOut.textContent = [res.stdout, localizeRunnerText(res.stderr)].filter(Boolean).join('\n') || t('Hata oluştu.');
      showErrorHelp(errorHelp, res.stderr, lesson.track);
      fail(t('{lang} Hatası', { lang: TRACKS[lesson.track].name }));
      return;
    }
    const actual = PyQuestCore.normalizeOutput(res.stdout);
    const expected = PyQuestCore.normalizeOutput(lesson.expectedOutput);
    consoleOut.textContent = res.stdout || t('(Çıktı yok)');
    if (actual !== expected) {
      fail(t('Çıktı beklenenden farklı'));
      diffExpected.textContent = expected;
      diffActual.textContent = actual || t('(boş)');
      outputDiff.classList.remove('hidden');
      return;
    }
    const problem = await verifySolution(lesson, code);
    if (LESSONS[currentLessonIdx] !== lesson) return;
    if (problem) {
      fail(t('Bir adım kaldı'));
      errorHelp.innerHTML = '';
      errorHelp.appendChild(make('p', '', problem));
      errorHelp.classList.remove('hidden');
      return;
    }
    if (!completedIds.has(lesson.id) && !readStudyState(lesson.id).practice) {
      termStatus.textContent = t('Önce alıştırmaları bitir');
      Animator.showToast(t('Kodun doğru! Alıştırmaları bitir, sonra tekrar çalıştır.'), 'info', 'puzzle');
      return;
    }
    termStatus.textContent = t('Görev Tamam');
    termStatus.className = 'term-status ok';
    victoryBar.classList.remove('hidden');
    SoundFX.success();
    Animator.launchConfetti();
    if (!completedIds.has(lesson.id)) completeLesson(lesson, runBtn);
    updateStepProgress();
  } finally {
    runBtn.disabled = false;
    if (hadFocus && document.activeElement === document.body) runBtn.focus();
  }
}

document.getElementById('run-code').onclick = runLessonCode;

document.getElementById('next-lesson-btn').onclick = () => {
  if (LESSONS[currentLessonIdx + 1]?.track === LESSONS[currentLessonIdx].track) {
    openLesson(currentLessonIdx + 1);
  } else {
    hooks.switchView('badges');
  }
};

document.getElementById('prev-lesson-btn').onclick = () => {
  if (LESSONS[currentLessonIdx - 1]?.track === LESSONS[currentLessonIdx].track) openLesson(currentLessonIdx - 1);
};

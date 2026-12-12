// Ders adımları, alıştırma kartları, ipuçları, tekrar oturumu, hata kutusu ve yedek.
// app.js'teki ortak durumu (LESSONS, completedIds, xp...) yalnızca çağrıldığında kullanır.
const STUDY_KEY = 'pyquest_study_state_v1';
const REVIEW_KEY = 'pyquest_review_v1';
const REVIEW_SIZE = 5;
const REVIEW_XP = 10;

function readStudyState(lessonId) {
  const state = { practice: false, ...readStoredJSON(STUDY_KEY, {})[lessonId] };
  state.assist = Number(state.assist) || 0;
  return state;
}

function saveStudyState(lessonId, patch) {
  const all = readStoredJSON(STUDY_KEY, {});
  all[lessonId] = { ...readStudyState(lessonId), ...patch };
  localStorage.setItem(STUDY_KEY, JSON.stringify(all));
}

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function actionButton(label, kind, onClick) {
  const button = make('button', `duo-btn ${kind} small-btn`, label);
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}

// IPC reddedilirse de normal bir hata sonucu döner; arayüz "Çalışıyor"da kalmaz.
async function safeRun(run) {
  try {
    return await run();
  } catch (error) {
    return { ok: false, stdout: '', stderr: `Kod çalıştırılamadı: ${error?.message || error}` };
  }
}

const runnerFor = (lesson) => (code) => safeRun(() => (lesson.track === 'js'
  ? window.pyquestAPI.runJavaScript(code)
  : window.pyquestAPI.runPython(code, { inputs: lesson.inputs || [] })));

// Başlık/kart gibi normalde odaklanamayan bir yere de odağı taşır.
function focusOn(element) {
  if (!element.matches('button, input, textarea, [tabindex]')) element.tabIndex = -1;
  element.focus();
}

// role="tablist": ok tuşları, Home ve End sekmeler arasında gezer.
document.querySelectorAll('[role="tablist"]').forEach((list) => {
  list.addEventListener('keydown', (event) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const index = tabs.indexOf(document.activeElement);
    const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (index < 0 || next === undefined) return;
    event.preventDefault();
    const tab = tabs[(next + tabs.length) % tabs.length];
    tab.focus();
    tab.click();
  });
});

const EXERCISE_TITLES = {
  concept: 'Kavram Sorusu',
  blocks: 'Kod Bloklarını Diz',
  predict: 'Çıktıyı Tahmin Et',
  fill: 'Boşluğu Doldur',
  order: 'Satırları Sırala',
  bug: 'Hatayı Bul',
};
const EXERCISE_PROMPTS = {
  predict: 'Bu kod çalışınca ekranda ne görünür?',
  fill: 'Boşluğa hangisi gelmeli?',
  order: 'Satırlara sırayla dokunarak programı kur. Girintiye dikkat et.',
  bug: 'Bir satırda hata var. Hatalı satıra dokun.',
};

// onAnswer(correct) her denemede çağrılır. retry false ise tek hak vardır ve doğru cevap gösterilir.
function renderExercise(host, exercise, lesson, { counter, retry = true, onAnswer }) {
  host.innerHTML = '';
  const card = make('section', 'quiz-card exercise-card');
  const head = make('div', 'quiz-head');
  head.append(make('span', 'head-title', t(EXERCISE_TITLES[exercise.type])), make('span', 'exercise-counter', counter));
  const status = make('p', 'quiz-status');
  status.setAttribute('aria-live', 'polite');
  card.append(head, make('p', 'quiz-prompt', exercise.prompt || t(EXERCISE_PROMPTS[exercise.type])));
  let locked = false;

  const answer = (correct, solutionText) => {
    if (locked) return;
    card.classList.remove('shake', 'passed');
    void card.offsetWidth;
    status.className = `quiz-status ${correct ? 'ok' : 'err'}`;
    if (correct) {
      SoundFX.success();
      status.textContent = t('Harika!');
      card.classList.add('passed');
    } else {
      SoundFX.error();
      status.textContent = retry ? t('Tekrar dene') : t('Doğru cevap: {answer}', { answer: solutionText });
      card.classList.add('shake');
    }
    if (exercise.why && (correct || !retry) && !card.querySelector('.exercise-why')) {
      const why = make('p', 'exercise-why');
      why.innerHTML = inlineMarkup(exercise.why);
      status.after(why);
    }
    if (correct) Animator.burst(card, 10);
    locked = correct || !retry;
    if (!correct && !retry) {
      // Tek haklı sorularda doğru seçenek de işaretlenir.
      const right = exercise.type === 'bug'
        ? card.querySelectorAll('.bug-line')[exercise.answer]
        : [...card.querySelectorAll('.option-btn')].find((button) => button.textContent === exercise.answer);
      right?.classList.add('right');
    }
    if (locked) card.querySelectorAll('.exercise-body button').forEach((button) => { button.disabled = true; });
    const mode = { 'review-root': 'review', 'exam-root': 'exam' }[host.id] || 'practice';
    emitGameEvent('exercise', { correct, lessonId: lesson.id, track: lesson.track, mode });
    onAnswer(correct);
    // Seçenekler kilitlenince odak "sıradaki" düğmesine geçsin.
    if (locked) focusOn(card.querySelector(':scope > .duo-btn') || card);
  };

  const body = make('div', 'exercise-body');
  if (exercise.code) body.appendChild(make('pre', 'exercise-code', exercise.code));

  if (exercise.type === 'blocks' || exercise.type === 'order') {
    const isOrder = exercise.type === 'order';
    const pool = isOrder ? exercise.lines : exercise.tokens;
    const picked = [];
    const slots = make('div', `answer-slots${isOrder ? ' line-slots' : ''}`);
    const bank = make('div', `token-bank${isOrder ? ' line-slots' : ''}`);
    const draw = () => {
      slots.innerHTML = '';
      if (!picked.length) slots.appendChild(make('span', 'slot-placeholder', t('Aşağıdaki bloklara tıkla...')));
      picked.forEach((index, position) => {
        const chip = make('button', 'token-chip', pool[index]);
        chip.type = 'button';
        chip.setAttribute('aria-label', t('{text} bloğunu kaldır', { text: pool[index] }));
        chip.onclick = () => { SoundFX.click(); picked.splice(position, 1); draw(); bank.children[index].focus(); };
        slots.appendChild(chip);
      });
      bank.innerHTML = '';
      pool.forEach((text, index) => {
        const chip = make('button', `token-chip${picked.includes(index) ? ' used' : ''}`, text);
        chip.type = 'button';
        chip.disabled = picked.includes(index);
        chip.onclick = () => { SoundFX.snap(); picked.push(index); draw(); (bank.querySelector('button:enabled') || check).focus(); };
        bank.appendChild(chip);
      });
    };
    draw();
    const check = actionButton(t('Kontrol et'), 'duo-cyan', async () => {
      const chosen = picked.map((index) => pool[index]);
      const joiner = isOrder ? '\n' : ' ';
      let correct = chosen.join(joiner) === exercise.answer.join(joiner);
      // Bağımsız satırlar farklı sırada da doğru olabilir: çıktıya bakılır.
      if (!correct && isOrder && chosen.length === pool.length) {
        check.disabled = true;
        const result = await runnerFor(lesson)(chosen.join('\n'));
        check.disabled = false;
        correct = result.ok && PyQuestCore.normalizeOutput(result.stdout) === PyQuestCore.normalizeOutput(exercise.expected);
        if (document.activeElement === document.body) check.focus();
      }
      answer(correct, exercise.answer.join(joiner));
    });
    const actions = make('div', 'quiz-actions');
    actions.append(actionButton(t('Temizle'), 'duo-ghost', () => { if (!locked) { picked.length = 0; draw(); } }), check);
    body.append(slots, bank, actions);
  } else if (exercise.type === 'bug') {
    const list = make('div', 'bug-lines');
    exercise.lines.forEach((line, index) => {
      const button = make('button', 'bug-line', line || ' ');
      button.type = 'button';
      button.onclick = () => {
        button.classList.add(index === exercise.answer ? 'right' : 'wrong');
        answer(index === exercise.answer, t('{n}. satır', { n: exercise.answer + 1 }));
      };
      list.appendChild(button);
    });
    body.appendChild(list);
  } else {
    const options = make('div', 'option-list');
    exercise.options.forEach((option) => {
      const button = make('button', 'option-btn', option);
      button.type = 'button';
      button.onclick = () => {
        button.classList.add(option === exercise.answer ? 'right' : 'wrong');
        answer(option === exercise.answer, exercise.answer);
      };
      options.appendChild(button);
    });
    body.appendChild(options);
  }

  card.append(body, status);
  host.appendChild(card);
  return card;
}

// ---------- Ders bilgileri: hedefler, ön bilgiler, tamamlama ölçütü ----------
function renderLessonMeta(lesson) {
  const host = document.getElementById('lesson-meta');
  host.innerHTML = '';
  const addSection = (className, title, body) => {
    const section = make('section', className);
    section.append(make('h3', '', title), body);
    host.appendChild(section);
  };
  if (lesson.goals?.length) {
    const list = make('ul');
    lesson.goals.forEach((goal) => {
      const item = make('li');
      item.innerHTML = inlineMarkup(goal);
      list.appendChild(item);
    });
    addSection('lesson-goals', t('Bu derste öğreneceklerin'), list);
  }
  const prereqs = (lesson.prereqs || []).map((id) => LESSONS.findIndex((item) => item.id === id)).filter((index) => index >= 0);
  if (prereqs.length) {
    const row = make('div', 'prereq-list');
    prereqs.forEach((index) => {
      const { id, title } = LESSONS[index];
      const done = completedIds.has(id);
      const chip = make('button', `prereq-chip${done ? ' done' : ''}`, done ? `✓ ${title}` : title);
      chip.type = 'button';
      if (done) chip.setAttribute('aria-label', `${title} (${t('Tamamlandı')})`);
      chip.addEventListener('click', () => openLesson(index));
      row.appendChild(chip);
    });
    addSection('lesson-prereqs', t('Ön bilgiler'), row);
  }

  const need = lesson.need || PyQuestPractice.REQUIRED[lesson.id] || [];
  const tests = PyQuestPractice.testsFor(lesson.id, LANG, lesson).length;
  document.getElementById('lesson-criteria').textContent = t('Tamamlama ölçütü: {list}.', {
    list: [
      t('alıştırmaları bitir'),
      t('çıktın beklenenle aynı olsun'),
      need.length ? t('kodunda {list} bulunsun', { list: need.join(', ') }) : '',
      tests ? t('{n} gizli testi geç', { n: tests }) : '',
    ].filter(Boolean).join(' · '),
  });
}

// ---------- Ders adımları ----------
let lessonStep = 'learn';
let practice = { lesson: null, exercises: [], index: 0 };

function setLessonStep(step) {
  lessonStep = step;
  document.querySelector('.studio-grid').dataset.step = step;
  document.querySelectorAll('[data-lesson-step]').forEach((button) => {
    button.setAttribute('aria-selected', String(button.dataset.lessonStep === step));
    button.tabIndex = button.dataset.lessonStep === step ? 0 : -1;
  });
  // 960px altında kaydırılan kap .studio-grid'dir.
  document.querySelector('.studio-grid').scrollTop = 0;
  document.querySelector('.studio-left').scrollTop = 0;
  if (step !== 'learn') Animator.stopAutoPlay();
  updateStepProgress();
}

function updateStepProgress() {
  const lesson = LESSONS[currentLessonIdx];
  const number = completedIds.has(lesson.id) ? 3 : { learn: 1, practice: 2, code: 3 }[lessonStep];
  setStepProgress(number);
}

function startPractice(lesson) {
  practice = { lesson, exercises: PyQuestPractice.buildExercises(lesson), index: 0, streak: 0 };
  if (readStudyState(lesson.id).practice) showPracticeDone();
  else showPracticeExercise();
}

function showPracticeDone() {
  const host = document.getElementById('exercise-host');
  host.innerHTML = '';
  const done = make('section', 'quiz-card practice-done');
  done.append(
    make('h3', '', t('Alıştırmalar tamam!')),
    make('p', 'quiz-prompt', t('Şimdi öğrendiklerini kendi kodunla göster.')),
  );
  const actions = make('div', 'quiz-actions');
  actions.append(
    actionButton(t('Yeniden çöz'), 'duo-ghost', () => { practice.index = 0; focusOn(showPracticeExercise()); }),
    actionButton(t('Kodlamaya geç'), 'duo-cyan', () => goToStep('code')),
  );
  done.appendChild(actions);
  host.appendChild(done);
}

function showPracticeExercise() {
  const { lesson, exercises, index } = practice;
  const host = document.getElementById('exercise-host');
  const card = renderExercise(host, exercises[index], lesson, {
    counter: `${index + 1} / ${exercises.length}`,
    onAnswer: (correct) => {
      if (practice.lesson !== lesson) return;
      practice.streak = correct ? practice.streak + 1 : 0;
      if (!correct) return;
      if (practice.streak >= 2) {
        SoundFX.combo(practice.streak);
        const chip = make('span', 'combo-chip', t('{n} üst üste doğru', { n: practice.streak }));
        card.querySelector('.quiz-head').appendChild(chip);
      }
      const last = index === exercises.length - 1;
      if (last) saveStudyState(lesson.id, { practice: true });
      card.appendChild(actionButton(t(last ? 'Bitir' : 'Sıradaki alıştırma'), 'duo-cyan', () => {
        if (last) { showPracticeDone(); focusOn(host.querySelector('.duo-cyan')); }
        else { practice.index += 1; focusOn(showPracticeExercise()); }
      }));
    },
  });
  return card;
}

// Tıklanan düğme gizleneceği için odak seçilen sekmeye taşınır.
function goToStep(step) {
  setLessonStep(step);
  document.getElementById(`step-tab-${step}`).focus();
}

document.querySelectorAll('[data-lesson-step]').forEach((button) => {
  button.addEventListener('click', () => { SoundFX.click(); setLessonStep(button.dataset.lessonStep); });
});
document.getElementById('to-practice').addEventListener('click', () => goToStep('practice'));

// ---------- Kademeli ipucu ----------
function bigHint(lesson) {
  const need = lesson.need || PyQuestPractice.REQUIRED[lesson.id];
  const first = lesson.solution.split('\n').find((line) => line.trim() && !lesson.starterCode.includes(line)) || lesson.solution.split('\n')[0];
  const uses = need ? `${t('Kullanman gerekenler: {list}', { list: need.join('  ') })}\n` : '';
  return `${uses}${t('Eksik satırlardan biri:')}\n${first}`;
}

function updateAssistUI(lesson) {
  const { assist } = readStudyState(lesson.id);
  const hintBox = document.getElementById('hint-box');
  const label = document.querySelector('#hint-btn span:not(.btn-ico)');
  label.textContent = t(assist === 1 ? 'Daha fazla ipucu (%80 XP)' : 'İpucu');
  hintBox.textContent = assist >= 2 ? `${lesson.hint}\n\n${bigHint(lesson)}` : lesson.hint;
  const earned = completedIds.has(lesson.id) ? lesson.xp : PyQuestPractice.xpFor(lesson.xp, assist);
  document.getElementById('lesson-xp-pill').textContent = `+${earned} XP`;
}

function raiseAssist(lesson, level) {
  if (completedIds.has(lesson.id)) return;
  saveStudyState(lesson.id, { assist: Math.max(readStudyState(lesson.id).assist, level) });
}

// ---------- Hata açıklaması ----------
function showErrorHelp(box, stderr, language) {
  const help = stderr ? PyQuestPractice.explainError(stderr, language) : null;
  box.classList.toggle('hidden', !help);
  box.innerHTML = '';
  if (!help) return;
  box.append(
    make('strong', '', help.line ? t('{n}. satıra bak', { n: help.line }) : t('Ne oldu?')),
    make('p', '', t(help.message, { name: help.name })),
  );
}

// ---------- Tekrar oturumu ----------
function dueReviewIds() {
  const done = LESSONS.filter((lesson) => completedIds.has(lesson.id)).map((lesson) => lesson.id);
  return PyQuestPractice.dueLessons(readStoredJSON(REVIEW_KEY, {}), done, todayKey());
}

function scheduleLesson(lessonId, correct, isNew = false) {
  const schedule = readStoredJSON(REVIEW_KEY, {});
  schedule[lessonId] = isNew
    ? { box: 0, due: PyQuestPractice.addDays(todayKey(), 1) }
    : PyQuestPractice.nextReview(Number.isInteger(schedule[lessonId]?.box) ? schedule[lessonId] : null, correct, todayKey());
  localStorage.setItem(REVIEW_KEY, JSON.stringify(schedule));
}

function updateReviewBadge() {
  const count = dueReviewIds().length;
  const badge = document.getElementById('nav-review-count');
  badge.textContent = Math.min(count, 99);
  badge.classList.toggle('hidden', count === 0);
}

function renderReview() {
  const root = document.getElementById('review-root');
  const due = dueReviewIds();
  root.innerHTML = '';
  const intro = make('section', 'quiz-card practice-done');
  if (!due.length) {
    intro.append(
      make('h3', '', t(completedIds.size ? 'Bugünlük tekrar bitti' : 'Henüz tekrar edilecek ders yok')),
      make('p', 'quiz-prompt', t(completedIds.size ? 'Yarın yeni sorular seni bekliyor.' : 'Bir ders tamamla; ertesi gün soruları burada görünür.')),
    );
    root.appendChild(intro);
    return;
  }
  intro.append(
    make('h3', '', t('Bugünün {n} sorusu', { n: Math.min(REVIEW_SIZE, due.length) })),
    make('p', 'quiz-prompt', t('Her doğru cevap {xp} XP kazandırır. Yanlışlar yarın tekrar gelir.', { xp: REVIEW_XP })),
  );
  const actions = make('div', 'quiz-actions');
  actions.appendChild(actionButton(t('Tekrara başla'), 'duo-cyan', () => focusOn(runReview(due.slice(0, REVIEW_SIZE), 0, 0))));
  intro.appendChild(actions);
  root.appendChild(intro);
}

function runReview(ids, index, score) {
  const root = document.getElementById('review-root');
  if (index >= ids.length) {
    root.innerHTML = '';
    const summary = make('section', 'quiz-card practice-done');
    summary.append(
      make('h3', '', t('Tekrar tamam!')),
      make('p', 'quiz-prompt', t('{score} / {total} doğru · +{xp} XP', { score, total: ids.length, xp: score * REVIEW_XP })),
    );
    root.appendChild(summary);
    Animator.launchConfetti();
    return summary;
  }
  const lesson = LESSONS.find((item) => item.id === ids[index]);
  const exercises = PyQuestPractice.buildExercises(lesson);
  const exercise = exercises[Math.floor(Math.random() * exercises.length)];
  let answered = false;
  const card = renderExercise(root, exercise, lesson, {
    counter: `${index + 1} / ${ids.length} · ${lesson.title}`,
    retry: false,
    onAnswer: (correct) => {
      if (answered) return;
      answered = true;
      scheduleLesson(lesson.id, correct);
      emitGameEvent('review', { lessonId: lesson.id, correct });
      if (correct) awardXp(REVIEW_XP);
      updateReviewBadge();
      card.appendChild(actionButton(t(index === ids.length - 1 ? 'Bitir' : 'Sıradaki soru'), 'duo-cyan', () => {
        focusOn(runReview(ids, index + 1, score + (correct ? 1 : 0)));
      }));
    },
  });
  return card;
}

// ---------- Yedek ----------
let studyTimeFrozen = false;

// Sıralama kimliği (gizli anahtar) cihaza özeldir: yedeğe yazılmaz, geri yüklemede değişmez.
const DEVICE_ONLY_KEYS = ['pyquest_lb_v1', 'pyquest_lb_cache_v1', 'pyquest_hub_queue_v1', 'pyquest_hub_sync_v1', 'pyquest_hub_claims_v1', 'pyquest_hub_seen_result_v1'];
const isProgressKey = (key) => key.startsWith('pyquest_') && !DEVICE_ONLY_KEYS.includes(key);

function replaceStoredProgress(entries) {
  Object.keys(localStorage).filter(isProgressKey).forEach((key) => localStorage.removeItem(key));
  entries.filter(([key]) => isProgressKey(key)).forEach(([key, value]) => localStorage.setItem(key, value));
}

// Ya hepsi yazılır ya hiçbiri: yazma hatasında eski kayıtlar geri konur ve hata fırlatılır.
function restoreProgress(entries) {
  const previous = Object.keys(localStorage).filter(isProgressKey).map((key) => [key, localStorage.getItem(key)]);
  studyTimeFrozen = true;
  try {
    replaceStoredProgress(entries);
  } catch (error) {
    studyTimeFrozen = false;
    replaceStoredProgress(previous);
    throw error;
  }
}

// Parola sorar; iptalde null döner. confirm: true ise parola iki kez yazılır (indirirken).
async function askBackupPassword({ title, message, confirm }) {
  const body = make('div', 'backup-password');
  body.appendChild(make('p', '', message));
  const field = (label) => {
    const wrap = make('label', 'backup-password-field');
    wrap.appendChild(make('span', '', label));
    const input = make('input', 'backup-password-input');
    input.type = 'password';
    input.autocomplete = 'new-password';
    wrap.appendChild(input);
    body.appendChild(wrap);
    return input;
  };
  const first = field(t('Parola'));
  const second = confirm ? field(t('Parola (tekrar)')) : null;
  const error = make('p', 'backup-password-error');
  error.setAttribute('role', 'alert');
  body.appendChild(error);
  let password = null;
  const value = await PyQuestUI.modal({
    title,
    body,
    actions: [
      { label: t('Vazgeç'), kind: 'ghost', value: false },
      {
        label: t('Tamam'), kind: 'primary', value: true,
        onClick: () => {
          if (confirm && [...first.value].length < 8) { error.textContent = t('Parola en az 8 karakter olmalı.'); return false; }
          if (!first.value) { error.textContent = t('Parolayı yaz.'); return false; }
          if (second && second.value !== first.value) { error.textContent = t('İki parola aynı değil.'); return false; }
          password = first.value;
          return true;
        },
      },
    ],
  });
  return value === true ? password : null;
}

function downloadBackup(text, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function backupRow() {
  const status = make('span', 'settings-status');
  status.setAttribute('role', 'status');
  const file = make('input', 'hidden');
  file.type = 'file';
  file.accept = '.json,application/json';
  file.addEventListener('change', async () => {
    let entries;
    try {
      // Şifreli (v2) dosyayı ana süreç çözer; düz metin yine parseBackup'tan geçer.
      const content = await file.files[0].text();
      let opened = window.pyquestAPI?.importBackup ? await window.pyquestAPI.importBackup(content) : { text: content };
      if (opened.needsPassword) {
        const password = await askBackupPassword({ title: t('Taşınabilir yedek'), message: t('Bu yedeği indirirken seçtiğin parolayı yaz.') });
        if (password === null) return;
        opened = await window.pyquestAPI.importBackup(content, password);
      }
      if (opened.wrongPassword) {
        status.textContent = t('Parola yanlış ya da dosya bozulmuş. Hiçbir kayıt değiştirilmedi.');
        return;
      }
      if (opened.locked) {
        status.textContent = t('Bu yedek yalnız indirildiği bilgisayarda açılır. Başka bilgisayara geçmek için eski bilgisayarda "Taşınabilir yedek indir"i kullan.');
        return;
      }
      entries = PyQuestPractice.parseBackup(opened.text);
    } catch (_) {
      status.textContent = t('Bu dosya geçerli bir PyQuest yedeği değil.');
      return;
    } finally {
      file.value = '';
    }
    if (!(await PyQuestUI.confirm({ message: t('Yedekteki kayıtlar bu cihazdaki ilerlemenin yerine geçsin mi?'), danger: true }))) return;
    if (window.pyquestAPI?.backupNow?.('yukleme') === false) {
      status.textContent = t('Otomatik yedek alınamadı, hiçbir kayıt değiştirilmedi. Diskte boş yer olduğundan emin ol.');
      return;
    }
    try {
      restoreProgress(entries);
      window.location.reload();
    } catch (_) {
      status.textContent = t('Yedek yüklenemedi: kayıt yazılamadı. Eski ilerlemen korundu.');
    }
  });
  return settingRow(t('Yedek dosyası'), t('İlerlemeni şifreli bir dosyaya kaydet. "Yedek indir" dosyası yalnız bu bilgisayarda açılır; başka bilgisayar için "Taşınabilir yedek indir"i kullan, parolayla açılır.'),
    actionButton(t('Yedek indir'), 'duo-ghost', async () => {
      flushStudyTime();
      const entries = Object.keys(localStorage).filter((key) => !DEVICE_ONLY_KEYS.includes(key)).map((key) => [key, localStorage.getItem(key)]);
      let text = PyQuestPractice.buildBackup(entries);
      try {
        if (window.pyquestAPI?.exportBackup) text = await window.pyquestAPI.exportBackup(text);
      } catch (_) {
        status.textContent = t('Yedek dosyası hazırlanamadı.');
        return;
      }
      downloadBackup(text, `pyquest-yedek-${todayKey()}.json`);
    }),
    actionButton(t('Taşınabilir yedek indir'), 'duo-ghost', async () => {
      if (!window.pyquestAPI?.exportPortableBackup) return;
      const password = await askBackupPassword({
        title: t('Taşınabilir yedek'),
        message: t('Bu dosya her bilgisayarda açılır. Açmak için bu parola gerekecek; parolayı unutursan dosya açılamaz.'),
        confirm: true,
      });
      if (password === null) return;
      flushStudyTime();
      const entries = Object.keys(localStorage).filter((key) => !DEVICE_ONLY_KEYS.includes(key)).map((key) => [key, localStorage.getItem(key)]);
      try {
        const text = await window.pyquestAPI.exportPortableBackup(PyQuestPractice.buildBackup(entries), password);
        downloadBackup(text, `pyquest-tasinabilir-yedek-${todayKey()}.json`);
      } catch (_) {
        status.textContent = t('Yedek dosyası hazırlanamadı.');
      }
    }),
    actionButton(t('Yedekten yükle'), 'duo-ghost', () => file.click()),
    file,
    status,
  );
}

// ---------- Detaylı anlatım (guide) ----------
// Blok biçimleri: 'metin', { h }, { ex: sıra } veya { code }, { tip }, { warn }, { list: [] }, { sum: [] }.
function inlineMarkup(text) {
  return escapeHtml(String(text))
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function guideExample(code, lesson, inputs) {
  const figure = make('figure', 'guide-example');
  const head = make('div', 'guide-example-head');
  head.appendChild(make('span', '', t('Örnek')));
  const run = actionButton(t('Çalıştır'), 'duo-ghost', async () => {
    run.disabled = true;
    const result = await runnerFor({ ...lesson, inputs })(code);
    run.disabled = false;
    if (document.activeElement === document.body) run.focus();
    output.classList.remove('hidden');
    output.classList.toggle('err', !result.ok);
    output.textContent = (result.ok ? result.stdout : [result.stdout, localizeRunnerText(result.stderr)].filter(Boolean).join('\n')) || t('(Çıktı yok)');
  });
  head.appendChild(run);
  const pre = make('pre', 'guide-code');
  pre.innerHTML = highlightCode(code, lesson.track);
  const output = make('pre', 'guide-output hidden');
  output.setAttribute('aria-live', 'polite');
  figure.append(head, pre, output);
  return figure;
}

function renderGuide(lesson, host) {
  host.innerHTML = '';
  (lesson.guide || []).forEach((block) => {
    if (typeof block === 'string') {
      const p = make('p');
      p.innerHTML = inlineMarkup(block);
      host.appendChild(p);
    } else if (block.h) {
      host.appendChild(make('h3', 'guide-heading', block.h));
    } else if (block.ex !== undefined || block.code) {
      const code = block.code || (lesson.examples || [])[block.ex];
      if (code) host.appendChild(guideExample(code, lesson, block.inputs));
    } else if (block.tip || block.warn) {
      const box = make('div', `guide-callout ${block.tip ? 'tip' : 'warn'}`);
      const title = make('strong', '', t(block.tip ? 'İpucu' : 'Dikkat'));
      const body = make('p');
      body.innerHTML = inlineMarkup(block.tip || block.warn);
      box.append(title, body);
      host.appendChild(box);
    } else if (block.list || block.sum) {
      const wrap = make('div', block.sum ? 'guide-summary' : '');
      if (block.sum) wrap.appendChild(make('strong', '', t('Özet')));
      const ul = make('ul');
      (block.list || block.sum).forEach((item) => {
        const li = make('li');
        li.innerHTML = inlineMarkup(item);
        ul.appendChild(li);
      });
      wrap.appendChild(ul);
      host.appendChild(wrap);
    }
  });
}

// ---------- Kutlama ----------
function countUp(element, target) {
  const start = performance.now();
  const step = (now) => {
    const progress = Math.min(1, (now - start) / 700);
    element.textContent = `+${Math.round(target * (1 - (1 - progress) ** 3))}`;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function showCelebration(lesson, earned) {
  const overlay = document.getElementById('celebrate');
  document.getElementById('celebrate-lesson').textContent = lesson.title;
  document.getElementById('celebrate-streak').textContent = getStreak();
  const list = trackLessons();
  document.getElementById('celebrate-done').textContent = `${list.filter((l) => completedIds.has(l.id)).length} / ${list.length}`;
  const hasNext = LESSONS[currentLessonIdx + 1]?.track === lesson.track;
  document.getElementById('celebrate-next').classList.toggle('hidden', !hasNext);
  if (overlay.classList.contains('hidden')) celebrationOpener = document.activeElement;
  overlay.classList.remove('hidden');
  document.getElementById('app-shell').inert = true;
  countUp(document.getElementById('celebrate-xp'), earned);
  SoundFX.fanfare();
  (hasNext ? document.getElementById('celebrate-next') : document.getElementById('celebrate-close')).focus();
}

let celebrationOpener = null;

function closeCelebration() {
  document.getElementById('celebrate').classList.add('hidden');
  document.getElementById('app-shell').inert = false;
  const usable = celebrationOpener !== document.body && celebrationOpener?.offsetParent;
  (usable ? celebrationOpener : document.getElementById('run-code')).focus();
}
document.getElementById('celebrate-close').addEventListener('click', closeCelebration);
document.getElementById('celebrate-next').addEventListener('click', () => {
  closeCelebration();
  openLesson(currentLessonIdx + 1);
  goToStep(lessonStep);
});
// Arka plana tıklamak odağı pencereden çıkarmasın.
document.getElementById('celebrate').addEventListener('mousedown', (event) => {
  if (!event.target.closest('button')) event.preventDefault();
});
document.addEventListener('keydown', (event) => {
  const overlay = document.getElementById('celebrate');
  if (overlay.classList.contains('hidden')) return;
  if (event.key === 'Escape') closeCelebration();
  if (event.key !== 'Tab') return;
  event.preventDefault();
  const buttons = [...overlay.querySelectorAll('button:not(.hidden)')];
  const step = event.shiftKey ? -1 : 1;
  buttons[(buttons.indexOf(document.activeElement) + step + buttons.length) % buttons.length].focus();
});

// ---------- Bölüm sınavları ----------
const EXAM_KEY = 'pyquest_exams_v1';
const EXAM_PASS = 0.7;
const EXAM_XP = 150;
const readExams = () => readStoredJSON(EXAM_KEY, {});

function allExamsPassed() {
  const exams = readExams();
  return CHAPTERS.filter((ch) => (ch.track || 'python') === 'python').every((ch) => ch.extra || exams[ch.id]?.passed);
}

function createExamCard(chapter, lessons) {
  const left = lessons.filter((lesson) => !completedIds.has(lesson.id)).length;
  const result = readExams()[chapter.id];
  const card = make('button', `exam-card${left ? ' locked' : ''}${result?.passed ? ' passed' : ''}`);
  card.type = 'button';
  card.style.setProperty('--chapter-accent', chapter.color);
  const icon = make('span', 'exam-icon');
  icon.innerHTML = Icons.svg(left ? 'lock' : result?.passed ? 'award' : 'target', 22);
  const body = make('span', 'journey-body');
  body.append(
    make('span', 'journey-kicker', t('Bölüm sınavı')),
    make('strong', '', chapter.title.replace(/^[^:]+: /, '')),
    make('span', 'journey-task', left
      ? t('Açılması için {n} ders daha bitir.', { n: left })
      : result?.passed
        ? t('Geçtin! En iyi sonucun: %{n}', { n: result.best })
        : t('{n} soru · geçmek için %{pass} doğru', { n: Math.min(10, lessons.length * 2), pass: EXAM_PASS * 100 })),
  );
  card.append(icon, body);
  card.disabled = Boolean(left);
  card.addEventListener('click', () => startExam(chapter.id));
  return card;
}

let examActive = false;

// Süren sınavdan ayrılmadan önce onay ister. Sınav sürüyorsa false döner; onaylanırsa retry() yeniden çalıştırılır.
function canLeaveExam(retry) {
  if (!examActive) return true;
  PyQuestUI.confirm({ message: t('Sınavdan ayrılırsan cevapların silinir. Ayrılmak istiyor musun?'), danger: true }).then((ok) => {
    if (!ok) return;
    examActive = false;
    retry?.();
  });
  return false;
}

function startExam(chapterId) {
  const chapter = CHAPTERS.find((ch) => ch.id === chapterId);
  const lessons = LESSONS.filter((lesson) => lesson.chapter === chapterId);
  const questions = PyQuestPractice.examQuestions(lessons);
  switchView('exam', true);
  examActive = true;
  document.getElementById('exam-title').textContent = `${t('Bölüm sınavı')}: ${chapter.title.replace(/^[^:]+: /, '')}`;
  focusOn(runExam(chapter, questions, 0, 0));
}

function runExam(chapter, questions, index, score) {
  const root = document.getElementById('exam-root');
  document.getElementById('exam-sub').textContent = t('Soru {n} / {total}', { n: Math.min(index + 1, questions.length), total: questions.length });
  if (index >= questions.length) return finishExam(chapter, questions, score);
  const { lesson, exercise } = questions[index];
  let answered = false;
  const card = renderExercise(root, exercise, lesson, {
    counter: `${index + 1} / ${questions.length}`,
    retry: false,
    onAnswer: (correct) => {
      if (answered) return;
      answered = true;
      card.appendChild(actionButton(t(index === questions.length - 1 ? 'Sonucu gör' : 'Sıradaki soru'), 'duo-cyan', () => {
        focusOn(runExam(chapter, questions, index + 1, score + (correct ? 1 : 0)));
      }));
    },
  });
  const bar = make('div', 'exam-progress');
  const fill = make('div');
  fill.style.width = `${(index / questions.length) * 100}%`;
  bar.appendChild(fill);
  root.prepend(bar);
  return card;
}

function finishExam(chapter, questions, score) {
  examActive = false;
  const root = document.getElementById('exam-root');
  const pct = Math.round((score / questions.length) * 100);
  const passed = pct >= EXAM_PASS * 100;
  const exams = readExams();
  const before = exams[chapter.id];
  exams[chapter.id] = { best: Math.max(pct, before?.best || 0), passed: Boolean(before?.passed || passed) };
  localStorage.setItem(EXAM_KEY, JSON.stringify(exams));

  root.innerHTML = '';
  const summary = make('section', `quiz-card practice-done exam-result ${passed ? 'pass' : 'fail'}`);
  const ring = make('div', 'chapter-ring');
  ring.style.setProperty('--chapter-accent', passed ? 'var(--accent-success)' : 'var(--accent-warning)');
  ring.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle class="ring-track" cx="32" cy="32" r="27" /><circle class="ring-fill" cx="32" cy="32" r="27" pathLength="100" stroke-dasharray="${pct} 100" /></svg><strong>${pct}%</strong>`;
  summary.append(
    ring,
    make('h3', '', t(passed ? 'Tebrikler, sınavı geçtin!' : 'Bu sefer olmadı')),
    make('p', 'quiz-prompt', t('{score} / {total} doğru.', { score, total: questions.length })
      + ' ' + t(passed ? 'Bu bölümü gerçekten öğrendin.' : 'Zorlandığın dersleri tekrar et ve yeniden dene.')),
  );
  const actions = make('div', 'quiz-actions');
  actions.append(
    actionButton(t('Öğrenme yoluna dön'), 'duo-ghost', () => switchView('path')),
    actionButton(t('Yeniden dene'), passed ? 'duo-ghost' : 'duo-cyan', () => startExam(chapter.id)),
  );
  summary.appendChild(actions);
  root.appendChild(summary);

  if (passed && !before?.passed) {
    emitGameEvent('exam-passed', { chapterId: chapter.id });
    const hadBadge = BADGES.filter((b) => b.check(completedIds)).map((b) => b.id);
    awardXp(EXAM_XP);
    SoundFX.fanfare();
    Animator.launchConfetti();
    Animator.showToast(t('Sınav geçildi: +{xp} XP', { xp: EXAM_XP }), 'gold', 'award');
    BADGES.filter((b) => !hadBadge.includes(b.id) && b.check(completedIds)).forEach((b) => {
      setTimeout(() => Animator.showToast(t('Yeni Rozet: {title}', { title: b.title }), 'gold', 'trophy'), 900);
    });
  } else if (!passed) {
    SoundFX.error();
  }
  return summary;
}
document.getElementById('exam-exit').addEventListener('click', () => switchView('path'));

// ---------- Hakkında ----------
function renderAbout() {
  window.pyquestAPI.getVersion?.().then((version) => {
    document.getElementById('about-version').textContent = t('Sürüm {v}', { v: version });
  }).catch(() => {});
  document.getElementById('about-lessons').textContent = t('{py} Python ve {js} JavaScript dersi', {
    py: LESSONS.filter((l) => l.track === 'python').length,
    js: LESSONS.filter((l) => l.track === 'js').length,
  });
}
document.getElementById('about-mail').addEventListener('click', () => window.pyquestAPI.openContact());
document.getElementById('about-privacy').addEventListener('click', () => document.getElementById('privacy-dialog').showModal());

// ---------- Ayar ekranı yapı taşları (panel, satır, anahtar, seçim düğmeleri) ----------
function settingsPanel(title, extraClass = '') {
  const panel = make('section', `set-panel${extraClass ? ` ${extraClass}` : ''}`);
  panel.appendChild(make('h3', 'set-panel-title', title));
  return panel;
}

function settingRow(title, caption, ...controls) {
  const row = make('div', 'set-row');
  const text = make('div', 'set-row-text');
  text.appendChild(make('span', 'set-row-title', title));
  // caption: metin ya da hazır bir öğe (ör. sonradan dolan durum yazısı).
  if (caption) text.appendChild(typeof caption === 'string' ? make('span', 'set-row-caption', caption) : caption);
  const side = make('div', 'set-row-control');
  side.append(...controls);
  row.append(text, side);
  return row;
}

function settingToggle(label, isOn, onToggle) {
  const button = make('button', 'set-toggle');
  button.type = 'button';
  button.setAttribute('role', 'switch');
  button.setAttribute('aria-label', label);
  const draw = () => button.setAttribute('aria-checked', String(Boolean(isOn())));
  button.addEventListener('click', () => {
    onToggle();
    draw();
  });
  draw();
  return button;
}

function segmentedButtons(label, options, current, onPick) {
  const group = make('div', 'set-segmented');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', label);
  options.forEach(([value, text]) => {
    const button = actionButton(text, value === current ? 'duo-cyan' : 'duo-ghost', () => onPick(value));
    button.setAttribute('aria-pressed', String(value === current));
    group.appendChild(button);
  });
  return group;
}

// ---------- Tema ve ses ayarları ----------
function themePicker() {
  const grid = make('div', 'theme-grid');
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', t('Tema'));
  const current = document.documentElement.dataset.theme;
  THEMES.forEach((theme) => {
    const button = make('button', 'theme-card');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(theme.id === current));
    // Önizleme kendi temasının renklerini gösterir (diğer temayı da göstermesi gerekir).
    const [bg, surface, accent] = theme.swatch;
    const preview = make('span', 'theme-preview');
    preview.style.background = bg;
    preview.innerHTML = `<i style="left:6px;top:6px;bottom:6px;width:22%;background:${surface}"></i>`
      + `<i style="left:calc(22% + 12px);right:6px;top:8px;height:6px;border-radius:999px;background:${accent}"></i>`;
    const text = make('span', 'theme-card-text');
    text.append(make('strong', '', LANG === 'en' ? theme.en : theme.name), make('small', '', LANG === 'en' ? theme.enDesc : theme.desc));
    button.append(preview, text, make('span', 'set-badge accent theme-selected', t('Seçili')));
    button.addEventListener('click', () => {
      applyTheme(theme.id);
      grid.querySelectorAll('.theme-card').forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
    });
    grid.appendChild(button);
  });
  return grid;
}

function soundRows() {
  const volume = make('input');
  volume.type = 'range';
  volume.id = 'sfx-volume';
  volume.min = '0';
  volume.max = '100';
  volume.value = String(Math.round(SoundFX.getVolume() * 100));
  volume.setAttribute('aria-label', t('Ses seviyesi'));
  volume.addEventListener('input', () => SoundFX.setVolume(Number(volume.value) / 100));
  volume.addEventListener('change', () => SoundFX.click());

  const typing = settingToggle(t('Klavye sesi'), () => SoundFX.isTyping(), () => SoundFX.setTyping(!SoundFX.isTyping()));

  const keyboard = make('select', 'theme-select');
  keyboard.id = 'keyboard-select';
  keyboard.setAttribute('aria-label', t('Klavye türü'));
  const names = { mechanical: t('Mekanik'), soft: t('Yumuşak'), typewriter: t('Daktilo') };
  keyboard.innerHTML = SoundFX.keyboards.map((name) => `<option value="${name}">${names[name]}</option>`).join('');
  keyboard.value = SoundFX.getKeyboard();
  keyboard.addEventListener('change', () => SoundFX.setKeyboard(keyboard.value));
  const tryArea = make('input');
  tryArea.type = 'text';
  tryArea.className = 'try-typing';
  tryArea.placeholder = t('Buraya yazıp dene…');
  tryArea.setAttribute('aria-label', t('Klavye sesini dene'));
  tryArea.addEventListener('keydown', (event) => SoundFX.keyFromEvent(event));

  return [
    settingRow(t('Ses seviyesi'), '', volume),
    settingRow(t('Klavye sesi'), t('Kod yazarken tuş sesi çalar.'), typing),
    settingRow(t('Klavye türü'), '', keyboard, tryArea),
  ];
}

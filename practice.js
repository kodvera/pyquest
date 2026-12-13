// Öğrenme mantığı (arayüzsüz, test edilebilir): kod kontrolü, hata açıklama,
// alıştırma üretme, ipucu XP'si, tekrar takvimi ve yedek dosyası.
(function attachPractice(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PyQuestPractice = api;
})(globalThis, () => {
  // ---------- 1. Görevin istediği yapılar ----------
  const REQUIRED = {
    3: ['type('], 5: ['f"'], 6: ['if', 'elif', 'else'], 7: ['for'], 8: ['while'], 9: ['.append', 'len('],
    11: ['def', 'return'], 12: ['try', 'except'], 13: ['for', 'if', '['], 14: ['class', '__init__'], 15: ['for', 'if'],
    17: ['.upper', 'len('], 18: ['int('], 19: ['and'], 20: ['for', '+='], 21: ['continue', 'break'], 22: ['[-1]'],
    23: ['.remove', '.sort'], 24: ['for', '.items'], 26: ['set('], 27: ['def'], 28: ['raise', 'except'], 29: ['for', '{'],
    30: ['class'], 31: ['math.'], 32: ['enumerate', 'zip'], 33: ['sorted', 'lambda'], 34: ['json.loads'], 35: ['def', 'for'],
    36: ['input('], 37: ['input(', 'int('], 38: ['while', 'input('], 39: ['while', 'input(', '.append'],
    103: ['typeof'], 104: ['${'], 105: ['if', 'else'], 106: ['for'], 107: ['.push', '.length'], 109: ['function', 'return'],
    110: ['.filter', '.map'], 111: ['class', 'new'], 112: ['for', 'if'],
  };

  // Aynı kodu başka değerlerle de dener; sabit çıktı yazdırmak yetmez.
  const TESTS = {
    11: { tr: [{ append: 'print(iki_kati(5))', out: '10' }], en: [{ append: 'print(double(5))', out: '10' }] },
    27: { tr: [{ append: 'selam("Su")', out: 'Selam Su' }], en: [{ append: 'greet("Su")', out: 'Hi Su' }] },
    35: {
      tr: [{ append: 'print(toplam([{"fiyat": 5, "adet": 2}]))', out: '10' }],
      en: [{ append: 'print(total([{"price": 5, "count": 2}]))', out: '10' }],
    },
    36: { tr: [{ inputs: ['Can'], out: 'Adın: Can\nMerhaba Can' }], en: [{ inputs: ['Can'], out: 'Name: Can\nHello Can' }] },
    37: {
      tr: [{ inputs: ['9', '3', '-'], out: 'Sayı 1: 9\nSayı 2: 3\nİşlem: -\n6' }],
      en: [{ inputs: ['9', '3', '-'], out: 'Number 1: 9\nNumber 2: 3\nOperation: -\n6' }],
    },
    38: {
      tr: [{ inputs: ['7'], out: 'Tahmin: 7\nBildin! Deneme: 1' }],
      en: [{ inputs: ['7'], out: 'Guess: 7\nCorrect! Tries: 1' }],
    },
    39: {
      tr: [{ inputs: ['su iç', 'bitti'], out: 'Görev: su iç\nGörev: bitti\n1. su iç' }],
      en: [{ inputs: ['drink water', 'done'], out: 'Task: drink water\nTask: done\n1. drink water' }],
    },
    109: { tr: [{ append: 'console.log(ikiKati(5));', out: '10' }], en: [{ append: 'console.log(double(5));', out: '10' }] },
  };

  function stripCode(code, language, keepStrings) {
    const comment = language === 'js' ? '\\/\\/[^\\n]*' : '#[^\\n]*';
    const strings = '"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'|`(?:\\\\.|[^`\\\\])*`';
    return code.replace(new RegExp(`(${strings})|${comment}`, 'g'), (match, text) => {
      if (!text) return '';
      return keepStrings ? text : text[0] + text[0];
    });
  }

  function missingRequirements(code, lessonId, language = 'python', need) {
    const bare = stripCode(code, language, false);
    const full = stripCode(code, language, true);
    return (need || REQUIRED[lessonId] || []).filter((item) => {
      if (/^\w+$/.test(item)) return !new RegExp(`\\b${item}\\b`).test(bare);
      const haystack = item === '${' || item === 'f"' ? full.replace(/f'/g, 'f"') : bare;
      return !haystack.includes(item);
    });
  }

  const testsFor = (lessonId, lang, lesson) => lesson?.tests || TESTS[lessonId]?.[lang] || [];

  // ---------- 1b. Beklenen çıktıyı hazır yazı olarak yazdırma ----------
  // Yanlış cevapta beklenen çıktı gösterildiği için öğrenci onu kopyalayıp print("...") ile geçebiliyordu.
  // Kodun yazı/sayı sabitlerinde beklenen çıktının bir satırı birebir geçiyor, dersin kendi çözümünde
  // geçmiyorsa o satır hesaplanmamış, kopyalanmıştır. Çözüm de aynı yazıyı yazdırıyorsa (ör. print("Merhaba")) serbesttir.
  const PY_STRING = /([rRbBuUfF]{0,2})("""|'''|"|')((?:\\[\s\S]|(?!\2)[^\\])*?)\2/g;
  const JS_STRING = /()(`|"|')((?:\\[\s\S]|(?!\2)[^\\])*?)\2/g;
  const ESCAPES = { n: '\n', t: '\t', r: '', '\\': '\\', '"': '"', "'": "'", '`': '`', 0: '\0' };

  function unescapeLiteral(body, raw) {
    if (raw) return body;
    return body.replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|\n|[\s\S])/g, (match, code) => {
      if (code === '\n') return '';
      if (code.startsWith('u{')) return String.fromCodePoint(parseInt(code.slice(2, -1), 16));
      if (/^[ux][0-9a-fA-F]/.test(code)) return String.fromCharCode(parseInt(code.slice(1), 16));
      return Object.hasOwn(ESCAPES, code) ? ESCAPES[code] : match;
    });
  }

  // Koddaki sabit yazıların satırları ve doğrudan yazdırılan sayılar. İçinde hesaplanan parça olan
  // f-string / şablon yazılar sayılmaz.
  function literalLines(code, language = 'python') {
    const lines = new Set();
    const add = (text) => text.split('\n').forEach((line) => { if (line.trim()) lines.add(line.trim()); });
    const source = String(code || '');
    const isJs = language === 'js';
    for (const match of source.matchAll(isJs ? JS_STRING : PY_STRING)) {
      const [, prefix, quote, body] = match;
      const formatted = isJs ? quote === '`' && body.includes('${') : /f/i.test(prefix) && /(^|[^{])\{(?!\{)/.test(body);
      if (!formatted) add(unescapeLiteral(body, /r/i.test(prefix)));
    }
    const printed = isJs ? /console\.log\(\s*(-?\d+(?:\.\d+)?)\s*\)/g : /\bprint\(\s*(-?\d+(?:\.\d+)?)\s*\)/g;
    for (const [, number] of source.matchAll(printed)) lines.add(number);
    return lines;
  }

  // Beklenen çıktının, kodda hazır yazılmış (ama çözümde hesaplanan) satırları.
  function copiedOutputLines(code, lesson) {
    const language = lesson?.track === 'js' ? 'js' : 'python';
    const expected = String(lesson?.expectedOutput || '').split('\n').map((line) => line.trim()).filter(Boolean);
    const own = literalLines(stripCode(String(code || ''), language, true), language);
    const allowed = literalLines(stripCode(String(lesson?.solution || ''), language, true), language);
    return [...new Set(expected.filter((line) => own.has(line) && !allowed.has(line)))];
  }

  // ---------- 2. Hata açıklama ----------
  const ERRORS = [
    [/SyntaxError: expected ':'/, 'Satır sonunda iki nokta (:) eksik.'],
    [/SyntaxError: .*(was never closed|unterminated|EOF while scanning)/, 'Bir parantez veya tırnak açılmış ama kapatılmamış.'],
    [/IndentationError|TabError/, 'Girinti hatalı. Blok içindeki satırlar 4 boşluk içeriden başlamalı.'],
    [/SyntaxError: Missing parentheses in call to 'print'/, 'print komutundan sonra parantez kullan: print(...).'],
    [/(?:SyntaxError)/, 'Python bu satırı anlayamadı. Parantezleri, tırnakları ve noktalama işaretlerini kontrol et.'],
    [/NameError: name '([^']+)' is not defined/, '"{name}" diye bir şey tanımlı değil. Yazımını kontrol et; metinse tırnak içine al.'],
    [/TypeError: (?:can only concatenate str|unsupported operand type)/, 'Farklı türleri birlikte kullandın (ör. yazı + sayı). int() veya str() ile dönüştür.'],
    [/TypeError: .*(?:missing \d+ required|takes \d+ positional)/, 'Fonksiyona yanlış sayıda değer gönderdin.'],
    [/ZeroDivisionError/, 'Bir sayı sıfıra bölünemez.'],
    [/IndexError/, 'Listede olmayan bir sıraya ulaşmaya çalıştın. Saymanın 0’dan başladığını unutma.'],
    [/KeyError: '?([^'\n]+)'?/, 'Sözlükte "{name}" anahtarı yok.'],
    [/ValueError: invalid literal for int\(\) with base 10: '([^']*)'/, '"{name}" sayıya çevrilemiyor. int() yalnızca rakamlardan oluşan metni kabul eder.'],
    [/AttributeError: .*has no attribute '([^']+)'/, 'Bu değerin "{name}" adında bir özelliği yok.'],
    [/ModuleNotFoundError: No module named '([^']+)'/, '"{name}" modülü PyQuest içinde yok.'],
    [/EOFError/, 'Kodun beklenenden fazla input() çağırdı. Döngünün bittiği koşulu kontrol et.'],
    [/Zaman aşımı/, 'Kodun bitmedi. Döngü koşulunun bir gün yanlış olacağından emin ol.'],
    [/ReferenceError: (\S+) is not defined/, '"{name}" diye bir şey tanımlı değil. Yazımını kontrol et; metinse tırnak içine al.'],
    [/TypeError: Assignment to constant variable/, 'const ile tanımlanan değer değiştirilemez. let kullan.'],
    [/TypeError: (\S+) is not a function/, '"{name}" bir fonksiyon değil. Adını kontrol et.'],
  ];

  function explainError(stderr, language = 'python') {
    const text = String(stderr || '');
    const found = ERRORS.find(([pattern]) => pattern.test(text));
    if (!found) return null;
    const lines = language === 'js'
      ? [...text.matchAll(/\[stdin\]:(\d+)/g)]
      : [...text.matchAll(/File "main\.py", line (\d+)/g)];
    const line = lines.length ? Number(lines[language === 'js' ? 0 : lines.length - 1][1]) : null;
    return { message: found[1], name: text.match(found[0])[1] || '', line };
  }

  // ---------- 3. Alıştırmalar ----------
  function shuffle(list, random) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // Doğru sırada gelmeyen bir karışım (tüm öğeler aynıysa olduğu gibi döner).
  function scramble(list, random) {
    let out = shuffle(list, random);
    for (let i = 0; i < 20 && out.join('\n') === list.join('\n'); i += 1) out = shuffle(list, random);
    if (out.join('\n') === list.join('\n')) out = list.slice().reverse();
    return out;
  }

  function predictExercise(lesson, random) {
    if (lesson.inputs) return null;
    const correct = lesson.expectedOutput;
    const lines = correct.split('\n');
    const wrong = [
      lines.slice().reverse().join('\n'),
      lines.length > 1 ? lines.slice(0, -1).join('\n') : null,
      correct.replace(/\d+/, (n) => String(Number(n) + 1)),
      // İngilizce metinde Türkçe büyük İ oluşmasın.
      /[çğışöüÇĞİŞÖÜ]/.test(correct) ? correct.toLocaleUpperCase('tr') : correct.toUpperCase(),
      `"${correct}"`,
      `${correct}\n${lines[lines.length - 1]}`,
    ].filter((item) => item && item !== correct);
    const options = [...new Set(wrong)].slice(0, 2);
    return { type: 'predict', code: lesson.solution, options: shuffle([correct, ...options], random), answer: correct };
  }

  const WORDS = {
    python: ['print', 'for', 'while', 'if', 'def', 'return', 'len', 'int', 'str', 'class', 'try', 'break', 'and'],
    js: ['console', 'for', 'while', 'if', 'function', 'return', 'let', 'const', 'class', 'new', 'typeof'],
  };
  const METHODS = {
    python: ['.append', '.add', '.upper', '.lower', '.sort', '.remove', '.items', '.keys'],
    js: ['.push', '.add', '.filter', '.map', '.length', '.size', '.log', '.join'],
  };

  function fillExercise(lesson, random) {
    const language = lesson.track;
    const code = lesson.solution;
    const candidates = [...(lesson.need || REQUIRED[lesson.id] || []).map((item) => item.replace(/\($/, '')), ...WORDS[language]];
    const find = (word) => {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(/^\w+$/.test(word) ? `\\b${escaped}\\b` : escaped).exec(code);
    };
    const answer = candidates.find((word) => (WORDS[language].includes(word) || METHODS[language].includes(word)) && find(word));
    if (!answer) return null;
    const pool = (answer.startsWith('.') ? METHODS : WORDS)[language].filter((word) => word !== answer);
    const at = find(answer).index;
    return {
      type: 'fill',
      code: `${code.slice(0, at)}_____${code.slice(at + answer.length)}`,
      options: shuffle([answer, ...shuffle(pool, random).slice(0, 2)], random),
      answer,
    };
  }

  function orderExercise(lesson, random) {
    const lines = lesson.solution.split('\n').filter((line) => line.trim());
    if (lines.length < 3 || lines.length > 9) return null;
    return { type: 'order', lines: scramble(lines, random), answer: lines, expected: lesson.expectedOutput, inputs: lesson.inputs };
  }

  function bugExercise(lesson, random) {
    const lines = lesson.solution.split('\n');
    if (lines.filter((line) => line.trim()).length < 2) return null;
    const broken = [];
    lines.forEach((line, index) => {
      if (lesson.track === 'python' && /:$/.test(line)) broken.push({ index, line: line.slice(0, -1) });
      const close = line.lastIndexOf(')');
      if (close >= 0) broken.push({ index, line: line.slice(0, close) + line.slice(close + 1) });
    });
    if (!broken.length) return null;
    const pick = broken[Math.floor(random() * broken.length)];
    return { type: 'bug', lines: lines.map((line, i) => (i === pick.index ? pick.line : line)), answer: pick.index };
  }

  function buildExercises(lesson, random = Math.random) {
    const quiz = lesson.blockQuiz;
    return [
      ...conceptExercises(lesson, random),
      { type: 'blocks', prompt: quiz.prompt, tokens: scramble(quiz.tokens, random), answer: quiz.answer },
      predictExercise(lesson, random),
      fillExercise(lesson, random),
      orderExercise(lesson, random),
      bugExercise(lesson, random),
    ].filter(Boolean);
  }

  // Kavram soruları: [soru, seçenekler, doğru sıra, açıklama].
  function conceptExercises(lesson, random) {
    return (lesson.checks || []).map(([prompt, options, answer, why]) => ({
      type: 'concept', prompt, options: shuffle(options, random), answer: options[answer], why,
    }));
  }

  // Bölüm sınavı: her dersten bir kavram sorusu ve bir uygulama sorusu, en çok 10 soru.
  function examQuestions(lessons, random = Math.random, size = 10) {
    const pool = [];
    lessons.forEach((lesson) => {
      const all = buildExercises(lesson, random);
      const concept = all.filter((item) => item.type === 'concept');
      const applied = all.filter((item) => ['predict', 'fill', 'bug'].includes(item.type));
      if (concept.length) pool.push({ lesson, exercise: concept[Math.floor(random() * concept.length)] });
      if (applied.length) pool.push({ lesson, exercise: applied[Math.floor(random() * applied.length)] });
    });
    return shuffle(pool, random).slice(0, size);
  }

  // ---------- 4. İpucu ve XP ----------
  // 0: yardım yok, 1: ipucu, 2: büyük ipucu, 3: çözüm görüldü.
  const xpFor = (base, assist) => Math.round(base * ([1, 1, 0.8, 0.4][assist] ?? 1));

  // ---------- 5. Aralıklı tekrar (Leitner) ----------
  // shortcut: sabit aralıklar; kullanım verisi birikince FSRS'e geçilebilir.
  const INTERVALS = [1, 3, 7, 14, 30];
  function addDays(key, days) {
    const [y, m, d] = key.split('-').map(Number);
    const date = new Date(y, m - 1, d + days);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  function nextReview(entry, correct, today) {
    const box = correct ? Math.min(INTERVALS.length - 1, (entry?.box ?? 0) + 1) : 0;
    return { box, due: addDays(today, INTERVALS[box]) };
  }
  // Kaydı olmayan tamamlanmış ders (eski ilerleme) hemen tekrara girer.
  function dueLessons(schedule, completed, today) {
    return completed
      .filter((id) => !schedule[id] || schedule[id].due <= today)
      .sort((a, b) => String(schedule[a]?.due || '').localeCompare(String(schedule[b]?.due || '')));
  }

  // ---------- 6. Yedek ----------
  const BACKUP_FORMAT = 'pyquest-backup-v1';
  // Sıralama kimliği/gizli anahtarı cihaza özeldir; yedeğe asla yazılmaz.
  const DEVICE_ONLY = ['pyquest_lb_v1', 'pyquest_lb_cache_v1', 'pyquest_hub_queue_v1', 'pyquest_hub_sync_v1', 'pyquest_hub_claims_v1', 'pyquest_hub_seen_result_v1'];
  function buildBackup(entries) {
    const data = Object.fromEntries(entries.filter(([key]) => key.startsWith('pyquest_') && !DEVICE_ONLY.includes(key)));
    return JSON.stringify({ format: BACKUP_FORMAT, createdAt: new Date().toISOString(), data }, null, 2);
  }
  // Uygulamanın okurken belirli bir biçim beklediği anahtarlar. Diğerleri serbest metindir.
  const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
  const listOf = (check) => (text) => { const value = JSON.parse(text); return Array.isArray(value) && value.every(check); };
  const mapOf = (check) => (text) => { const value = JSON.parse(text); return isObject(value) && Object.values(value).every(check); };
  const isCount = (text) => text.trim() !== '' && Number.isFinite(Number(text)) && Number(text) >= 0;
  const isDay = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text);
  const isSnippet = (item) => isObject(item) && typeof item.code === 'string';
  const SHAPES = {
    pyquest_done: listOf(Number.isInteger),
    pyquest_activity_v1: mapOf(Number.isFinite),
    pyquest_study_state_v1: mapOf(isObject),
    pyquest_review_v1: mapOf((item) => isObject(item) && typeof item.due === 'string'),
    pyquest_exams_v1: mapOf(isObject),
    pyquest_sandbox_snippets_v1: listOf(isSnippet),
    pyquest_sandbox_history_v1: listOf(isSnippet),
    ...Object.fromEntries(['xp', 'streak', 'daily_xp', 'daily_goal', 'study_seconds_v1', 'last_lesson_id', 'terminal_height_v1', 'sandbox_editor_width_v1', 'sfx_volume_v1']
      .map((name) => [`pyquest_${name}`, isCount])),
    pyquest_coins_v1: isCount,
    pyquest_coins_earned_v1: isCount,
    pyquest_inventory_v1: listOf((id) => typeof id === 'string'),
    pyquest_equipped_v1: mapOf((id) => typeof id === 'string'),
    pyquest_acquired_v1: mapOf((date) => typeof date === 'string' && !Number.isNaN(Date.parse(date))),
    pyquest_last_date: isDay,
    pyquest_daily_date: isDay,
    pyquest_activity_start_v1: isDay,
  };

  // Geçersiz tek bir değer bile varsa dosyanın tamamı reddedilir; mevcut ilerleme yerinde kalır.
  function parseBackup(text) {
    const parsed = JSON.parse(text);
    if (parsed?.format !== BACKUP_FORMAT || !isObject(parsed.data)) throw new Error('format');
    const entries = Object.entries(parsed.data);
    const valid = ([key, value]) => key.startsWith('pyquest_') && typeof value === 'string'
      && (!Object.hasOwn(SHAPES, key) || SHAPES[key](value));
    if (!entries.length || !entries.every(valid)) throw new Error('format');
    return entries;
  }

  return {
    REQUIRED, missingRequirements, testsFor, copiedOutputLines, literalLines, explainError, buildExercises, examQuestions, xpFor,
    nextReview, dueLessons, addDays, buildBackup, parseBackup, DEVICE_ONLY, stripCode,
    errorMessages: ERRORS.map(([, message]) => message),
  };
});

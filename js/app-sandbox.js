// Kod Laboratuvarı (playground): editör, şablonlar, kod parçası kitaplığı, girdi ve terminal boyutlandırıcıları.
import { readStoredJSON, emitGameEvent } from './app-core.js';
import { syncEditorVisuals, bindCodeEditor } from './app-lesson.js';

// Sandbox View
const sandboxEditor = document.getElementById('sandbox-editor');
const sandboxHighlight = document.getElementById('sandbox-highlight');
const sandboxLineNumbers = document.getElementById('sandbox-line-numbers');
const sandboxOut = document.getElementById('sandbox-out');
const sandboxStatus = document.getElementById('sandbox-status');
const sandboxRunBtn = document.getElementById('sandbox-run');

const SANDBOX_TPLS = {
  calc: `def hesapla(a, b, op):\n    if op == "+": return a + b\n    if op == "*": return a * b\n    return "Bilinmeyen"\n\nprint("Toplam:", hesapla(12, 8, "+"))\nprint("Çarpım:", hesapla(12, 8, "*"))`,
  pattern: `for i in range(1, 7):\n    bosluk = " " * (6 - i)\n    yildiz = "* " * i\n    print(bosluk + yildiz)`,
  oop: `class Ogrenci:\n    def __init__(self, ad, bolum):\n        self.ad = ad\n        self.bolum = bolum\n\n    def tanit(self):\n        print(f"Merhaba, ben {self.ad} ({self.bolum})")\n\no = Ogrenci("Zeynep", "Yazılım Müh.")\no.tanit()`,
};

let sandboxLibraryMode = 'snippets';
if (LANG === 'en') {
  Object.assign(SANDBOX_TPLS, {
    calc: `def calculate(a, b, op):\n    if op == "+": return a + b\n    if op == "*": return a * b\n    return "Unknown"\n\nprint("Sum:", calculate(12, 8, "+"))\nprint("Product:", calculate(12, 8, "*"))`,
    oop: `class Student:\n    def __init__(self, name, major):\n        self.name = name\n        self.major = major\n\n    def introduce(self):\n        print(f"Hi, I am {self.name} ({self.major})")\n\ns = Student("Zeynep", "Software Eng.")\ns.introduce()`,
  });
  sandboxEditor.value = '# Write any Python code here!\nfor i in range(1, 6):\n    print("*" * i)\n';
}

const savedSandboxDraft = localStorage.getItem('pyquest_sandbox_draft_v1');
if (savedSandboxDraft !== null) sandboxEditor.value = savedSandboxDraft;

function getSandboxItems(key) {
  return readStoredJSON(key, []).filter((item) => item && typeof item === 'object' && typeof item.code === 'string');
}

function saveSandboxDraft(value = sandboxEditor.value) {
  localStorage.setItem('pyquest_sandbox_draft_v1', value);
}

export const snippetDialog = document.getElementById('snippet-dialog');
const snippetNameInput = document.getElementById('snippet-name');

// Electron has no window.prompt(), so the name is asked in a native <dialog>.
function askSnippetName() {
  return new Promise((resolve) => {
    snippetNameInput.value = t('Yeni Python parçası');
    snippetDialog.returnValue = '';
    snippetDialog.addEventListener('close', () => {
      resolve(snippetDialog.returnValue === 'save' ? snippetNameInput.value : null);
    }, { once: true });
    snippetDialog.showModal();
    snippetNameInput.select();
  });
}

async function saveSandboxSnippet() {
  const code = sandboxEditor.value.trim();
  if (!code) {
    Animator.showToast(t('Kaydetmeden önce kod yaz.'), 'info', 'fileCode');
    return;
  }
  const name = await askSnippetName();
  if (name === null) return;
  const cleanName = name.trim().slice(0, 60);
  if (!cleanName) return;
  const snippets = getSandboxItems('pyquest_sandbox_snippets_v1');
  snippets.unshift({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: cleanName, code: code.slice(0, 20000), savedAt: new Date().toISOString() });
  localStorage.setItem('pyquest_sandbox_snippets_v1', JSON.stringify(snippets.slice(0, 30)));
  renderSandboxLibrary('snippets');
  document.getElementById('sandbox-library').open = true;
  Animator.showToast(t('Kod parçası bu cihazda saklandı.'), 'info', 'check');
}

function renderSandboxLibrary(mode = sandboxLibraryMode) {
  sandboxLibraryMode = mode;
  const list = document.getElementById('sandbox-library-list');
  if (!list) return;
  document.querySelectorAll('[data-library-tab]').forEach((tab) => {
    const selected = tab.dataset.libraryTab === mode;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    if (selected) list.setAttribute('aria-labelledby', tab.id);
  });
  list.innerHTML = '';
  const items = mode === 'history'
    ? getSandboxItems('pyquest_sandbox_history_v1')
    : getSandboxItems('pyquest_sandbox_snippets_v1');
  if (!items.length) {
    const empty = document.createElement('p');
    empty.className = 'library-empty';
    empty.textContent = t(mode === 'history' ? 'Henüz çalıştırma geçmişi yok.' : 'Kaydettiğin kod parçaları burada görünür.');
    list.appendChild(empty);
    return;
  }
  items.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'library-item';
    const load = document.createElement('button');
    load.type = 'button';
    load.className = 'library-load';
    const title = document.createElement('strong');
    const ranAt = new Date(item.ranAt);
    const when = Number.isNaN(ranAt.getTime()) ? '' : new Intl.DateTimeFormat(LOCALE, { dateStyle: 'short', timeStyle: 'short' }).format(ranAt);
    title.textContent = mode === 'history'
      ? [t(item.ok ? 'Başarılı' : 'Hata'), when].filter(Boolean).join(' · ')
      : String(item.name || '');
    const preview = document.createElement('code');
    preview.textContent = String(item.code || '').split('\n')[0].slice(0, 88);
    load.append(title, preview);
    load.addEventListener('click', () => {
      sandboxEditor.value = String(item.code || '');
      saveSandboxDraft();
      syncEditorVisuals(sandboxEditor, sandboxLineNumbers, sandboxHighlight);
      sandboxEditor.focus();
    });
    row.appendChild(load);
    if (mode === 'snippets') {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'library-remove';
      remove.textContent = t('Sil');
      remove.setAttribute('aria-label', t('{name} parçasını sil', { name: item.name }));
      remove.addEventListener('click', async () => {
        if (!(await PyQuestUI.confirm({ message: t('“{name}” kod parçası silinsin mi?', { name: item.name }), confirmLabel: t('Sil'), danger: true }))) return;
        const remaining = getSandboxItems('pyquest_sandbox_snippets_v1').filter((entry) => entry.id !== item.id);
        localStorage.setItem('pyquest_sandbox_snippets_v1', JSON.stringify(remaining));
        renderSandboxLibrary('snippets');
      });
      row.appendChild(remove);
    }
    list.appendChild(row);
  });
}

document.querySelectorAll('[data-library-tab]').forEach((tab) => {
  tab.addEventListener('click', () => renderSandboxLibrary(tab.dataset.libraryTab));
});
document.getElementById('sandbox-save-snippet').addEventListener('click', saveSandboxSnippet);

const sandboxInputRow = document.getElementById('sandbox-input-row');
const sandboxInput = document.getElementById('sandbox-input');
const sandboxStopBtn = document.getElementById('sandbox-stop');
const sandboxHelp = document.getElementById('sandbox-error-help');
let sandboxRunId = null;

window.pyquestAPI.onInputRequest(({ runId, stdout }) => {
  if (runId !== sandboxRunId) return;
  sandboxOut.textContent = stdout;
  sandboxStatus.textContent = t('Girdi bekleniyor');
  sandboxInputRow.classList.remove('hidden');
  sandboxInput.value = '';
  sandboxInput.focus();
});
sandboxInputRow.addEventListener('submit', (event) => {
  event.preventDefault();
  sandboxInputRow.classList.add('hidden');
  sandboxStatus.textContent = t('Çalışıyor...');
  window.pyquestAPI.sendInput(sandboxRunId, sandboxInput.value);
});
sandboxStopBtn.addEventListener('click', () => window.pyquestAPI.stopRun(sandboxRunId));

async function runSandboxCode() {
  if (sandboxRunBtn.disabled) return;
  SoundFX.click();
  sandboxRunBtn.disabled = true;
  sandboxStatus.textContent = t('Çalışıyor...');
  sandboxStatus.className = 'term-status';
  sandboxOut.textContent = t('Çalıştırılıyor...');
  sandboxHelp.classList.add('hidden');
  sandboxRunId = `sandbox-${Date.now()}`;
  sandboxStopBtn.classList.remove('hidden');

  try {
    const code = sandboxEditor.value;
    const res = await safeRun(() => window.pyquestAPI.runPython(code, { interactive: true, runId: sandboxRunId }));
    const errorText = localizeRunnerText(res.stderr);
    sandboxOut.textContent = res.ok ? (res.stdout || t('(Çıktı yok)')) : [res.stdout, errorText].filter(Boolean).join('\n');
    showErrorHelp(sandboxHelp, res.ok ? '' : res.stderr, 'python');
    sandboxStatus.textContent = res.ok ? t('Başarılı') : t('{lang} Hatası', { lang: 'Python' });
    sandboxStatus.className = `term-status ${res.ok ? 'ok' : 'err'}`;
    const history = getSandboxItems('pyquest_sandbox_history_v1');
    history.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ranAt: new Date().toISOString(),
      code: code.slice(0, 20000),
      ok: Boolean(res.ok),
      output: String(res.ok ? res.stdout : res.stderr).slice(0, 2000),
    });
    localStorage.setItem('pyquest_sandbox_history_v1', JSON.stringify(history.slice(0, 12)));
    if (document.getElementById('sandbox-library').open) renderSandboxLibrary('history');
    emitGameEvent('code-run', { ok: Boolean(res.ok), where: 'sandbox', track: 'python' });
    if (res.ok) SoundFX.snap();
    else SoundFX.error();
  } finally {
    sandboxRunBtn.disabled = false;
    sandboxRunId = null;
    sandboxInputRow.classList.add('hidden');
    sandboxStopBtn.classList.add('hidden');
  }
}

bindCodeEditor(sandboxEditor, sandboxLineNumbers, sandboxHighlight, runSandboxCode, saveSandboxDraft, () => {
  saveSandboxDraft();
  Animator.showToast(t('Playground taslağı kaydedildi.'), 'info', 'check');
});
syncEditorVisuals(sandboxEditor, sandboxLineNumbers, sandboxHighlight);
renderSandboxLibrary('snippets');

document.querySelectorAll('[data-tpl]').forEach((btn) => {
  btn.onclick = () => {
    SoundFX.click();
    sandboxEditor.value = SANDBOX_TPLS[btn.dataset.tpl];
    saveSandboxDraft();
    syncEditorVisuals(sandboxEditor, sandboxLineNumbers, sandboxHighlight);
  };
});

document.getElementById('sandbox-clear').onclick = async () => {
  if (sandboxEditor.value && !(await PyQuestUI.confirm({ message: t('Playground taslağı temizlensin mi?'), danger: true }))) return;
  SoundFX.click();
  sandboxEditor.value = '';
  saveSandboxDraft('');
  syncEditorVisuals(sandboxEditor, sandboxLineNumbers, sandboxHighlight);
  sandboxOut.textContent = t('Sonuçlar burada görünecek...');
  sandboxStatus.textContent = t('Hazır');
  sandboxStatus.className = 'term-status';
};

sandboxRunBtn.onclick = runSandboxCode;

function bindTerminalResizer(handle, container, initialHeight, minHeight, maxHeight) {
  if (!handle || !container) return;
  let startY = 0;
  const storageKey = 'pyquest_terminal_height_v1';
  let height = Math.max(minHeight, Math.min(maxHeight, Number(localStorage.getItem(storageKey)) || initialHeight));
  let startHeight = height;
  const setHeight = (value) => {
    height = Math.max(minHeight, Math.min(maxHeight, value));
    container.style.setProperty('--terminal-height', `${height}px`);
    handle.setAttribute('aria-valuenow', String(height));
    localStorage.setItem(storageKey, String(height));
  };
  setHeight(height);
  handle.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    startY = event.clientY;
    startHeight = height;
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', (event) => {
    if (!handle.hasPointerCapture(event.pointerId)) return;
    setHeight(startHeight + startY - event.clientY);
  });
  handle.addEventListener('pointerup', (event) => {
    if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
  });
  handle.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    setHeight(height + (event.key === 'ArrowUp' ? 16 : -16));
  });
}

function bindSandboxResizer(handle, grid) {
  if (!handle || !grid) return;
  let startX = 0;
  const storageKey = 'pyquest_sandbox_editor_width_v1';
  let percent = Math.max(35, Math.min(72, Number(localStorage.getItem(storageKey)) || 60));
  let startPercent = percent;
  const setPercent = (value) => {
    percent = Math.max(35, Math.min(72, value));
    grid.style.setProperty('--sandbox-editor-width', `${percent}%`);
    handle.setAttribute('aria-valuenow', String(Math.round(percent)));
    localStorage.setItem(storageKey, String(percent));
  };
  setPercent(percent);
  handle.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    startX = event.clientX;
    startPercent = percent;
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', (event) => {
    if (!handle.hasPointerCapture(event.pointerId)) return;
    const width = grid.getBoundingClientRect().width;
    if (!width) return;
    setPercent(startPercent + ((event.clientX - startX) / width) * 100);
  });
  handle.addEventListener('pointerup', (event) => {
    if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
  });
  handle.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    setPercent(percent + (event.key === 'ArrowRight' ? 3 : -3));
  });
}

bindTerminalResizer(document.getElementById('lesson-terminal-splitter'), document.querySelector('#view-lesson .ide-box'), 180, 120, 360);
bindSandboxResizer(document.getElementById('sandbox-resizer'), document.querySelector('.sandbox-grid'));

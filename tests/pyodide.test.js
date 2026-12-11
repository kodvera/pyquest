// Every Python lesson must also work on the embedded interpreter the app ships with.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { loadPyodide } = require('pyodide');
const { normalizeOutput } = require('../core');

// The lesson files, in the order index.html loads them.
const files = [...fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"><\/script>/g)]
  .map((match) => match[1])
  .filter((file) => /^(i18n.*|lessons.*|guides.*)\.js$/.test(file));
const source = files.map((file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')).join('\n;');

test('Python lesson solutions match on Pyodide in both languages', async () => {
  const pyodide = await loadPyodide();
  const run = pyodide.runPython(`
def _run(code, inputs):
    import builtins, contextlib, io
    queue = list(inputs.split('\\n'))
    out = io.StringIO()
    def read(prompt=''):
        value = queue.pop(0)
        print(str(prompt) + value)
        return value
    builtins.input = read
    import logging
    logging.root.handlers.clear()  # each app run is a fresh process; mimic that
    with contextlib.redirect_stdout(out):
        import sys, types
        module = types.ModuleType('__main__')
        sys.modules['__main__'] = module
        exec(code, module.__dict__)
    return out.getvalue()
_run`);
  for (const lang of ['tr', 'en']) {
    const { LESSONS } = vm.runInNewContext(`${source}\n;localizeCurriculum('${lang}', LESSONS, CHAPTERS, BADGES);({ LESSONS })`);
    for (const lesson of LESSONS.filter((item) => item.track === 'python')) {
      const output = run(lesson.solution, [...(lesson.inputs || [])].join('\n'));
      assert.equal(normalizeOutput(output), normalizeOutput(lesson.expectedOutput), `[${lang}] lesson ${lesson.id}`);
    }
  }
});

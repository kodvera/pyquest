// Gömülü Python (Pyodide) çalıştırıcısı. main.js bunu ayrı bir Node sürecinde açar:
// süreç öldürülünce sonsuz döngü de biter, arayüz hiç donmaz.
// Protokol: stdin'den satır satır JSON (önce kod, sonra input() cevapları),
// fd 3'e kontrol satırları ("ready", "input").
'use strict'; // gevşek mod çerçeveleri yığın izinden globalThis sızdırabilir
const fs = require('fs');
const { registerHooks } = require('module');
const { loadPyodide } = require('pyodide');

const sleeper = new Int32Array(new SharedArrayBuffer(4));
let pending = Buffer.alloc(0);

// Python eşzamanlı input() beklediği için stdin de eşzamanlı okunur.
function readMessage() {
  const chunk = Buffer.alloc(4096);
  for (;;) {
    const end = pending.indexOf(10);
    if (end >= 0) {
      const line = pending.subarray(0, end).toString('utf8');
      pending = pending.subarray(end + 1);
      return JSON.parse(line);
    }
    let size = 0;
    try {
      size = fs.readSync(0, chunk, 0, chunk.length);
    } catch (error) {
      if (error.code === 'EAGAIN') {
        Atomics.wait(sleeper, 0, 0, 10);
        continue;
      }
      if (error.code !== 'EOF') throw error;
    }
    if (!size) return null;
    pending = Buffer.concat([pending, chunk.subarray(0, size)]);
  }
}

function writeAll(fd, buffer) {
  let offset = 0;
  while (offset < buffer.length) {
    try {
      offset += fs.writeSync(fd, buffer, offset);
    } catch (error) {
      if (error.code !== 'EAGAIN') process.exit(1);
      Atomics.wait(sleeper, 0, 0, 5);
    }
  }
}
const control = (message) => writeAll(3, Buffer.from(`${message}\n`));

const BOOTSTRAP = `
def _pyquest_run(code):
    import builtins, sys, traceback
    from _pyquest import read_line

    def read_input(prompt=''):
        sys.stdout.write(str(prompt))
        sys.stdout.flush()
        line = read_line()
        if not isinstance(line, str):
            raise EOFError('EOF when reading a line')
        sys.stdout.write(line + '\\n')
        sys.stdout.flush()
        return line

    builtins.input = read_input
    try:
        # A real __main__ module, so tools such as unittest.main() find the user's code.
        import types
        module = types.ModuleType('__main__')
        sys.modules['__main__'] = module
        exec(compile(code, 'main.py', 'exec'), module.__dict__)
        return 0
    except SystemExit:
        return 0
    except BaseException as error:
        sys.stdout.flush()
        traceback.print_exception(type(error), error, error.__traceback__.tb_next)
        return 1
    finally:
        sys.stdout.flush()
        sys.stderr.flush()
`;

// Pyodide yüklenirken yalnızca fs sabitlerini ister; --permission process.binding'i engeller.
process.binding = () => ({ fs: fs.constants });

// Kullanıcı kodu çalışmadan önce, Python hazırken artık gerekmeyen her yolu kapatır.
// Asıl korumalar süreç bayraklarıdır (main.js: --permission, kod üretimi yasağı).
function lockDown() {
  // import('data:...') kod üretimi yasağına takılmaz; require ve ağ modülleri de buradan geçer.
  registerHooks({ resolve: (specifier) => { throw new Error(`Modül yükleme kapalı: ${specifier.slice(0, 80)}`); } });
  for (const key of ['binding', '_linkedBinding', 'getBuiltinModule', 'dlopen', 'kill', '_kill', '_debugProcess']) delete process[key];
  for (const key of ['fetch', 'WebSocket', 'EventSource']) delete globalThis[key];
  // Özel yığın biçimleyici, çağıran işlevlerin nesnelerine erişim verir.
  Object.defineProperty(Error, 'prepareStackTrace', { value: undefined, writable: false, configurable: false });
}

(async () => {
  // Dar jsglobals: "import js" Node nesnelerini göstermez.
  const pyodide = await loadPyodide({ jsglobals: { Object } });
  pyodide.setStdout({ write: (buffer) => { writeAll(1, Buffer.from(buffer)); return buffer.length; } });
  pyodide.setStderr({ write: (buffer) => { writeAll(2, Buffer.from(buffer)); return buffer.length; } });
  pyodide.registerJsModule('_pyquest', {
    read_line: () => {
      control('input');
      const message = readMessage();
      return message === null ? undefined : message;
    },
  });
  pyodide.runPython(BOOTSTRAP);
  const run = pyodide.globals.get('_pyquest_run');
  lockDown();
  control('ready');
  const code = readMessage();
  if (code === null) process.exit(0);
  process.exit(run(code));
})().catch((error) => {
  writeAll(2, Buffer.from(`Python beklenmedik biçimde durdu: ${error.message}\n`));
  process.exit(1);
});

const generated = new URL('./_generated/', import.meta.url);

async function loadSource() {
  const blocks = document.querySelectorAll('pre[data-dart-source]:empty');
  await Promise.all(Array.from(blocks, async (block) => {
    try {
      const path = `sources/${block.dataset.dartSource}.txt`;
      const response = await fetch(new URL(path, generated));
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      block.textContent = await response.text();
      block.classList.remove('prettyprinted');
    } catch {
      block.textContent = 'The Dart source listing could not load.';
    }
  }));
  if (blocks.length) window.PR?.prettyPrint();
}

async function loadWasm(base) {
  const [runtime, response] = await Promise.all([
    import(base.href + '.mjs'),
    fetch(base.href + '.wasm'),
  ]);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const mime = response.headers.get('content-type')?.split(';')[0].trim();
  const module = mime === 'application/wasm'
    ? await runtime.compileStreaming(response)
    : await runtime.compile(await response.arrayBuffer());
  return module.instantiate({});
}

export async function runDart(entry) {
  void loadSource();
  const base = new URL(entry, generated);
  const params = new URLSearchParams(location.search);

  let app;
  if (params.get('target') !== 'js' && typeof WebAssembly === 'object') {
    try {
      app = await loadWasm(base);
    } catch (error) {
      console.warn('WebAssembly could not load. Trying JavaScript.', error);
    }
  }

  if (app) {
    document.documentElement.dataset.dartTarget = 'wasm';
    app.invokeMain();
    return;
  }

  const script = document.createElement('script');
  script.src = base.href + '.dart.js';
  script.onload = () => {
    document.documentElement.dataset.dartTarget = 'js';
  };
  script.onerror = () => {
    const error = document.createElement('p');
    error.setAttribute('role', 'alert');
    error.textContent = 'The compiled Dart example could not load.';
    (document.querySelector('main.container') ?? document.querySelector('body > .container'))
      ?.prepend(error);
  };
  document.head.append(script);
}

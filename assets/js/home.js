// Load the shared gallery data and opening manifest before the scene runtime.
async function readData(path) {
  const response = await fetch(new URL(path, import.meta.url), {cache: 'no-cache'});
  if (!response.ok) throw new Error(`Unable to load ${path}: ${response.status}`);
  return response.text();
}

function installData(id, text) {
  const element = document.createElement('script');
  element.id = id;
  element.type = 'application/json';
  element.textContent = text;
  document.head.append(element);
}

function preloadOpening(manifest) {
  const transfers = globalThis.embodiEarlyTransfers = new Map();
  const packs = [...manifest.packs, ...(manifest.wallPack ? [manifest.wallPack] : [])];
  for (const pack of packs) {
    const controller = new AbortController();
    const promise = fetch(pack.url, {
      signal: controller.signal,
      credentials: 'same-origin',
      priority: pack === manifest.wallPack ? 'high' : 'low'
    });
    promise.catch(() => {});
    transfers.set(pack.url, {promise, controller});
  }
}

try {
  const catalog = import('../data/task-gallery.js?v=81ca5b700f2a');
  const manifest = readData('../data/loading-manifest.json').then(text => {
    installData('embodi-loading-manifest', text);
    preloadOpening(JSON.parse(text));
  });
  await Promise.all([catalog, manifest]);
  await import('./home-app.js?v=10338e74171b');
} catch (error) {
  console.error(error);
  window.embodiLoadingError?.();
}

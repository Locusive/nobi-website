const categorySlugs = new Map([
  ['backpack', 'laptop-backpacks'],
  ['backpacks', 'laptop-backpacks'],
  ['laptop backpack', 'laptop-backpacks'],
  ['laptop backpacks', 'laptop-backpacks'],
  ['hiking boots', 'waterproof-hiking-boots-under-150'],
  ['waterproof hiking boots', 'waterproof-hiking-boots-under-150'],
  ['headphones', 'wireless-noise-cancelling-headphones-under-300'],
  ['noise cancelling headphones', 'wireless-noise-cancelling-headphones-under-300'],
]);
const url = new URL(location.href);
const engineTerm = new URLSearchParams(url.hash.slice(1)).get('q');
const fromEngine = url.searchParams.get('via') === 'engine';
if (url.hash || url.search) history.replaceState(null, '', url.pathname);

function openCategory(term, fromBrowserShortcut) {
  const normalized = term.trim().toLowerCase().replace(/[-–]/g, ' ').replace(/\s+/g, ' ');
  const slug = categorySlugs.get(normalized);
  if (!slug) {
    document.getElementById('category-feedback').textContent = 'Choose one of the categories below.';
    return;
  }
  const path = '/shop/s/' + slug;
  const tags = '?utm_source=browser_address_bar&utm_medium=opensearch&utm_campaign=browser_catalog_shortcut_20261210';
  location.replace(path + (fromBrowserShortcut ? tags : ''));
}

document.getElementById('category-form').addEventListener('submit', event => {
  event.preventDefault();
  openCategory(document.getElementById('category-term').value, false);
});
if (engineTerm) openCategory(engineTerm, fromEngine);

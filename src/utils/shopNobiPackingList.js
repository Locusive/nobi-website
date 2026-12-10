export const PackingListPath = '/tools/travel-packing-list';
export const PackingListCampaign = 'travel_checklist_import_20261210';
export const MaxPackingListSize = 16000;

export const PackingListSeo = {
  path: PackingListPath,
  title: 'Shop from an existing travel packing list | Shop Nobi',
  description: 'Paste or open a plain-text packing checklist to find buying options for six travel essentials. The list stays in your browser.',
  schema: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Travel packing list import',
    url: 'https://nobi.ai' + PackingListPath, applicationCategory: 'ShoppingApplication', operatingSystem: 'Web',
  },
};

const categories = [
  { label: 'Travel pillow', slug: 'travel-pillows', aliases: ['travel pillow', 'travel pillows', 'neck pillow', 'neck pillows'] },
  { label: 'Toiletry bag', slug: 'toiletry-bags', aliases: ['toiletry bag', 'toiletry bags', 'dopp kit', 'dopp kits', 'wash bag', 'wash bags'] },
  { label: 'Travel backpack', slug: 'travel-backpacks', aliases: ['travel backpack', 'travel backpacks', 'carry on backpack', 'carry on backpacks'] },
  { label: 'Laptop backpack', slug: 'laptop-backpacks', aliases: ['laptop backpack', 'laptop backpacks', 'computer backpack', 'computer backpacks'] },
  { label: 'Winter wool socks', slug: 'wool-socks-for-winter', aliases: ['wool socks', 'winter wool socks', 'merino socks', 'merino wool socks'] },
  {
    label: 'Noise-cancelling wireless headphones under $300',
    slug: 'wireless-noise-cancelling-headphones-under-300',
    aliases: ['noise cancelling headphones', 'noise canceling headphones', 'wireless noise cancelling headphones', 'wireless noise canceling headphones'],
  },
];
const byAlias = new Map(categories.flatMap(category => category.aliases.map(alias => [alias, category])));

export const PackingListExample = '- [ ] Travel pillow\n- [ ] Toiletry bag\n- [x] Passport';

export function readPackingList(input) {
  const matches = new Map();
  let unmatched = 0;
  for (const line of input.slice(0, MaxPackingListSize).split(/\r?\n/)) {
    const item = line.trim().replace(/^(?:[-*•◦]|\d+[.)])\s+/, '');
    if (!item || item.startsWith('#') || /^\[[xX✓]\]/.test(item) || /^[✓✔☑☒]/.test(item)) continue;
    const alias = item.replace(/^(?:\[\s*\]|☐)\s*/, '').replace(/^\d+\s*(?:[x×]\s*)?\s+(?=\p{L})/iu, '')
      .replace(/^\d+[x×]\s*(?=\p{L})/iu, '').replace(/[-–—]/g, ' ').toLowerCase().replace(/\s+/g, ' ').trim();
    if (!alias) continue;
    const category = byAlias.get(alias);
    if (category) matches.set(category.slug, category);
    else unmatched += 1;
  }
  return { matches: [...matches.values()], unmatched };
}

export function packingListDestination(category) {
  return '/shop/s/' + category.slug + '?' + new URLSearchParams({
    utm_source: 'packing_list', utm_medium: 'local_list_import', utm_campaign: PackingListCampaign,
  });
}

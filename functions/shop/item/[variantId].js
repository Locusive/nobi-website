import { readExactProductCard } from '../../../src/utils/shopNobiExactProduct.js';

const Origin = 'https://nobi.ai';
const ApiOrigin = 'https://api.nobi.ai';
const GenericImage = `${Origin}/shop-nobi-og-search-20261114.png`;
const ProductTimeoutMs = 2500;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function safeImageUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password ||
        url.hostname === 'localhost' || /^(?:127\.|10\.|192\.168\.|169\.254\.)/.test(url.hostname)) return null;
    return url.href;
  } catch { return null; }
}

function exactItemHead(card, path) {
  const title = card ? `${card.name} | Shop Nobi` : 'Product on Shop Nobi';
  const description = card
    ? `See ${card.name} at ${card.store}. Check the current price and availability before buying from the store.`
    : 'This listing may be unavailable. Search current products on Shop Nobi.';
  const image = safeImageUrl(card?.imageUrl) || GenericImage;
  const canonical = `${Origin}${path}`;
  return [
    `<title>${escapeHtml(title)}</title>`,
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    '<meta name="robots" content="noindex, nofollow">',
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<meta property="og:type" content="${card ? 'product' : 'website'}">`,
    `<meta property="og:url" content="${escapeHtml(canonical)}">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:image" content="${escapeHtml(image)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escapeHtml(title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`,
    `<meta name="twitter:image" content="${escapeHtml(image)}">`,
  ].join('\n    ');
}

function withExactItemHead(html, card, path) {
  // The static index contains corporate OG tags. Remove them so crawlers do not
  // choose the wrong object when they do not execute the client application.
  const obsolete = /^(?:description|robots|twitter:card|twitter:title|twitter:description|twitter:image|og:type|og:url|og:title|og:description|og:image|og:image:width|og:image:height)$/;
  return html
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '')
    .replace(/<meta\b[^>]*>/gi, tag => {
      const key = tag.match(/\b(?:name|property)=["']([^"']+)["']/i)?.[1]?.toLowerCase();
      return key && obsolete.test(key) ? '' : tag;
    })
    .replace(/<link\b[^>]*>/gi, tag => /\brel=["']canonical["']/i.test(tag) ? '' : tag)
    .replace(/<\/head>/i, `    ${exactItemHead(card, path)}\n  </head>`);
}

async function currentCard(variantId, productFetch) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ProductTimeoutMs);
  try {
    const response = await productFetch(`${ApiOrigin}/v1/shop/products/${variantId}`, {
      method: 'GET', signal: controller.signal, redirect: 'error',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return null;
    return readExactProductCard(await response.json(), variantId);
  } catch { return null; }
  finally { clearTimeout(timeout); }
}

/** Cloudflare Pages serves crawlable metadata while keeping the existing SPA body. */
export async function onRequest(context, productFetch = fetch) {
  const { request } = context;
  const url = new URL(request.url);
  const variantId = context.params?.variantId;
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(variantId || '') ||
      url.pathname !== `/shop/item/${variantId}`) return context.next();
  if (!['GET', 'HEAD'].includes(request.method)) {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }

  const asset = await context.env.ASSETS.fetch(new Request(new URL('/index.html', request.url)));
  if (!asset.ok) return asset;
  const card = await currentCard(variantId, productFetch);
  const html = withExactItemHead(await asset.text(), card, url.pathname);
  return new Response(request.method === 'HEAD' ? null : html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff' },
  });
}

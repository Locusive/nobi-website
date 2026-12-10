import { sendShopNobiEvent } from './shopNobiOutboundClick.js';

export const SpanishCatalogSeo = {
  path: '/tools/comprar-en-espanol',
  title: 'Busca productos en español | Shop Nobi',
  description: 'Busca mochilas, molinillos de café y sillas de oficina en español. Consulta las ofertas en inglés en Shop Nobi.',
  schema: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Busca productos en español',
    inLanguage: 'es', applicationCategory: 'ShoppingApplication', operatingSystem: 'Web',
    url: 'https://nobi.ai/tools/comprar-en-espanol',
  },
};

export const spanishCatalogTopics = [
  { slug: 'backpacks', name: 'Mochilas', terms: ['mochila', 'mochilas'] },
  { slug: 'coffee-grinders', name: 'Molinillos de café', terms: ['molinillo de cafe', 'molinillos de cafe', 'molino de cafe', 'molinos de cafe'] },
  { slug: 'office-chairs', name: 'Sillas de oficina', terms: ['silla de oficina', 'sillas de oficina', 'silla para oficina', 'sillas para oficina'] },
];

const campaign = 'spanish_catalog_lookup_20261210';
const tags = `utm_source=shop_es&utm_medium=language_navigation&utm_campaign=${campaign}`;

export function matchSpanishCatalogTopic(value) {
  const term = value.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase().replace(/\s+/g, ' ');
  return spanishCatalogTopics.find(topic => topic.terms.includes(term)) ?? null;
}

export function spanishTopicPath({ slug }) {
  return `/shop/s/${slug}?${tags}`;
}

export function recordSpanishCatalogAction(action, topic) {
  sendShopNobiEvent('Shop Nobi Spanish Catalog', {
    action, spanishCampaign: campaign, ...(topic ? { category: topic.slug } : {}),
  });
}

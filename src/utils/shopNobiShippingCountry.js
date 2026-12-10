import { sendShopNobiEvent } from './shopNobiOutboundClick.js';

const campaign = 'verified_shipping_country_20261210';

export const ShippingCountrySeo = {
  path: '/tools/shipping-country',
  title: 'Find the Canadian or U.S. store | Shop Nobi',
  description: 'Choose Canada or the United States to open the correct retailer site for two matched products from Herschel and Knix.',
  schema: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Find the Canadian or U.S. store',
    applicationCategory: 'ShoppingApplication', operatingSystem: 'Web',
    url: 'https://nobi.ai/tools/shipping-country',
  },
};

export const shippingCountryEntryPath = `${ShippingCountrySeo.path}?utm_source=shop_nobi&utm_medium=country_picker&utm_campaign=${campaign}`;

export const shippingProducts = [
  {
    id: 'herschel-yara',
    name: 'Herschel Yara Shoulder Bag',
    option: 'Black',
    links: {
      CA: 'https://herschel.ca/products/yara-shoulder-bag?variant=47248102228214',
      US: 'https://herschel.com/products/yara-shoulder-bag?variant=46486455091452',
    },
  },
  {
    id: 'knix-dont-sweat-it',
    name: 'Knix Don’t Sweat It Undershirt',
    option: 'White, size S',
    links: {
      CA: 'https://knix.ca/products/dont-sweat-it-tee?variant=52789354627357',
      US: 'https://knix.com/products/dont-sweat-it-tee?variant=44709642272810',
    },
  },
];

export function recordShippingCountryAction(action, country, product) {
  sendShopNobiEvent('Shop Nobi Shipping Country', {
    action, shippingCampaign: campaign, shippingCountry: country ?? null, product: product ?? null,
  });
}

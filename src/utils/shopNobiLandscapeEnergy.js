export const LandscapeEnergyPath = '/tools/landscape-lighting-cost';
export const LandscapeEnergyEntrySlug = 'led-light-bulbs';
export const LandscapeEnergyTags = {
  utm_source: 'landscape_energy', utm_medium: 'energy_bill_worksheet',
  utm_campaign: 'landscape_lighting_energy_cost_20261210',
};

export const LandscapeEnergySeo = {
  path: LandscapeEnergyPath,
  title: 'Estimate the yearly electricity cost of landscape lights | Shop Nobi',
  description: 'Compare your existing bulb wattage with a documented landscape LED of the same socket type using your electricity rate.',
  schema: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Landscape lighting electricity estimate',
    url: 'https://nobi.ai' + LandscapeEnergyPath, operatingSystem: 'Web', applicationCategory: 'ShoppingApplication',
  },
};

export const LandscapeBulbs = [
  {
    socket: 'G4', watts: 3, lumens: 270, voltage: '9–18 V AC or 10–24 V DC', packSize: 2,
    variantId: 'e91a8415-436a-417f-957e-93d8dacd2f6b',
    source: 'https://www.gardenreet.com/products/smart-rgbcw-g4-led-bulbs-2-pack',
  },
  {
    socket: 'MR16 GU5.3', watts: 5, lumens: 450, voltage: '9–17 V AC or 9–20 V DC', packSize: 6,
    variantId: '662be8aa-bd26-4387-9cfe-79a3ab68398b',
    source: 'https://www.gardenreet.com/products/tunable-mr16-led-bulbs-6-pack',
  },
];

export function estimateLandscapeEnergyCost(variantId, inputs) {
  const bulb = LandscapeBulbs.find(row => row.variantId === variantId);
  const values = [inputs.count, inputs.currentWatts, inputs.hours, inputs.rate];
  if (!bulb || values.some(value => typeof value !== 'string' || !value.trim())) return null;
  const numbers = values.map(Number);
  const [count, watts, hours, rate] = numbers;
  if (!numbers.every(Number.isFinite) || !Number.isInteger(count) || count < 1 || count > 500
      || watts <= 0 || watts > 250 || hours < 0 || hours > 24 || rate < 0 || rate > 5) return null;

  const annualHours = count * hours * 365;
  const oldKwh = watts * annualHours / 1000;
  const newKwh = bulb.watts * annualHours / 1000;
  return { bulb, oldKwh, newKwh, oldCost: oldKwh * rate, newCost: newKwh * rate };
}

export function landscapeEnergyItemPath(variantId) {
  return '/shop/item/' + variantId + '?' + new URLSearchParams(LandscapeEnergyTags);
}

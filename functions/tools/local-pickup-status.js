import { fetchLocalPickupOffers } from '../../src/utils/shopNobiLocalPickup.js';

export async function onRequestGet() {
  const offers = await fetchLocalPickupOffers();
  return Response.json({ offers }, {
    headers: { 'cache-control': 'public, max-age=120', 'x-content-type-options': 'nosniff' },
  });
}

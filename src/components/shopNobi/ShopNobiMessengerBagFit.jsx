import React from 'react';
import { sendShopNobiEvent } from '../../utils/shopNobiOutboundClick.js';

export const MessengerBagFitSlug = 'laptop-backpacks';
export const MessengerBagFitCampaign = 'bag_fit_messenger_20261210';
export const MessengerBagFitUrl = `https://m.me/61595189384271?ref=${MessengerBagFitCampaign}`;

export default function ShopNobiMessengerBagFit({ search }) {
  function recordHandoff(event) {
    if (event.button !== 0 && event.button !== 1) return;
    const tags = new URLSearchParams(search);
    const campaignTags = [['utm_source', 'facebook'], ['utm_medium', 'messenger_handoff'], ['utm_campaign', MessengerBagFitCampaign]];
    if (!campaignTags.every(([name, expected]) => {
      const values = tags.getAll(name);
      return values.length === 1 && values[0] === expected;
    })) return;
    sendShopNobiEvent('Shop Nobi Bag Fit Messenger Clicked', { linkUrl: MessengerBagFitUrl });
  }

  return (
    <section className="mt-6 max-w-3xl border-l-2 border-[#6940e8] py-2 pl-4" aria-labelledby="bag-fit-messenger-title">
      <h2 className="text-lg font-semibold" id="bag-fit-messenger-title">Will it fit your laptop?</h2>
      <p className="mt-1 max-w-prose text-sm text-black/75 dark:text-white/75">
        Message Shop Nobi with “bag fit,” the backpack name and your laptop’s outside dimensions.
      </p>
      <a className="mt-3 inline-block rounded-lg bg-[#6940e8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5832ca] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        href={MessengerBagFitUrl} target="_blank" rel="noopener noreferrer"
        onClick={recordHandoff} onAuxClick={recordHandoff}>Open Messenger</a>
    </section>
  );
}

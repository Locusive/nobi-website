import React, { useEffect, useRef } from 'react';
import { sendShopNobiEvent } from '../../utils/shopNobiOutboundClick.js';
import {
  GrinderFitCampaign, GrinderFitModels, grinderFitExactItem, grinderFitModel, grinderFitSheet,
} from '../../utils/shopNobiGrinderFit.js';

export default function ShopNobiGrinderFit({ products, search, locationKey }) {
  const available = GrinderFitModels.filter(model => products.some(product => (
    product.productVariantId === model.variantId && product.isInStock
  )));
  const parameters = new URLSearchParams(search);
  const paperValues = parameters.getAll('paper');
  const paper = paperValues.length === 1 ? grinderFitModel(paperValues[0]) : undefined;
  const lastPaper = useRef(null);

  useEffect(() => {
    if (!paper || lastPaper.current === locationKey) return;
    lastPaper.current = locationKey;
    sendShopNobiEvent('Shop Nobi Grinder Fit Paper Return', {
      fitCampaign: GrinderFitCampaign, model: paper.key,
    });
  }, [paper, locationKey]);

  if (!available.length && !paper) return null;

  return <section id="countertop-fit" aria-labelledby="countertop-fit-title"
    className="mt-5 max-w-3xl rounded-xl border border-black/15 px-4 py-3 dark:border-white/20">
    <h2 className="text-base font-semibold" id="countertop-fit-title">Check how a grinder fits on your counter</h2>
    <p className="mt-1 text-sm">Print a full-size outline to try in your space before you order.</p>
    {available.length > 0 && <ul className="mt-2 space-y-1 text-sm">
      {available.map(model => <li key={model.key}>
        <a className="underline underline-offset-2" href={grinderFitSheet(model)} onClick={() => {
          sendShopNobiEvent('Shop Nobi Grinder Fit Sheet Selected', {
            fitCampaign: GrinderFitCampaign, model: model.key,
          });
        }}>{model.name} fit sheet</a>
      </li>)}
    </ul>}
    {paper && <p className="mt-2 text-sm">
      <a className="underline underline-offset-2" href={grinderFitExactItem(paper, 'paper_fit')}>
        Check the exact {paper.name} listing
      </a>
    </p>}
  </section>;
}

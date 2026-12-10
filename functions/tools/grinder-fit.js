import { grinderFitExactItem, grinderFitModel, grinderFitPaperReturn } from '../../src/utils/shopNobiGrinderFit.js';

export function onRequestGet({ request }) {
  const models = new URL(request.url).searchParams.getAll('model');
  const model = models.length === 1 && grinderFitModel(models[0]);
  if (!model) return new Response('Fit sheet not found.', { status: 404 });

  const [shortSide, longSide] = model.sides;
  const returnPath = grinderFitPaperReturn(model);
  const exactItem = grinderFitExactItem(model, 'print_sheet');
  return new Response(`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>${model.name} countertop fit sheet | Shop Nobi</title>
<style>
*{box-sizing:border-box}
body{margin:0;color:#171422;background:#f8f6fc;font:1rem/1.45 system-ui,sans-serif}
main{background:white;margin:1rem auto;padding:1.25rem;max-width:46rem}
h1{font-size:1.65rem;line-height:1.12;margin:0 0 .6rem}
p{margin:.45rem 0} a{color:#5131ac;overflow-wrap:anywhere}
.footprint{width:${shortSide}mm;height:${longSide}mm;border:1px solid;display:grid;place-content:center;text-align:center;max-width:100%}
.gauge{width:50mm;border-bottom:1px solid;margin:.15rem 0 .35rem}
small{display:block}
@page{margin:9mm}
@media print{
  body{background:white;font-size:9pt;line-height:1.2}
  main{width:auto;max-width:none;margin:0;padding:0}
  h1{font-size:14pt;margin:0 0 2mm}
  p{margin:0 0 1.6mm}
  a{color:#171422}
  .screen-only{display:none}
  .footprint{max-width:none;break-inside:avoid}
  footer{margin-top:2mm;break-inside:avoid}
}
</style></head><body><main>
<h1>${model.name} countertop fit sheet</h1>
<p>Print at 100% or Actual size. Measure the line below. If it is not 50 mm, adjust your print settings before using the outline.</p>
<div class="gauge" aria-hidden="true"></div><p><small>50 mm scale check</small></p>
<p>Set this rectangle on your counter. Allow extra room for the power cord and removing the hopper and grounds bin.</p>
<div class="footprint" aria-label="Full-scale product bounding rectangle">
  <strong>${shortSide} × ${longSide} mm</strong>
  <small>Closed height ${model.height} mm</small>
</div>
<footer>
<p>Return to Shop Nobi: <a href="${returnPath}">nobi.ai${returnPath.split('#')[0]}</a></p>
<p class="screen-only"><a href="${exactItem.replaceAll('&', '&amp;')}">Check the exact listing</a> · <a href="${model.source}">Published dimensions</a></p>
</footer></main></body></html>`, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=3600' },
  });
}

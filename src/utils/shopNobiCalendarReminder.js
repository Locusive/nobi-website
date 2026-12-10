import { sendShopNobiEvent } from './shopNobiOutboundClick.js';

export const PriceRecheckVariantId = 'c89cd133-b2e2-482e-9f2e-cbf36975b919';

const Campaign = 'dec06_calendar_price_recheck';
const ItemUrl = `https://nobi.ai/shop/item/${PriceRecheckVariantId}?utm_source=calendar&utm_medium=local_ics&utm_campaign=${Campaign}`;

export function isPriceRecheckReturn(variantId, params) {
  return variantId === PriceRecheckVariantId && params.get('utm_source') === 'calendar'
    && params.get('utm_medium') === 'local_ics' && params.get('utm_campaign') === Campaign;
}

export function recordPriceRecheckRetailerClick(browser = window) {
  sendShopNobiEvent('Shop Nobi Price Recheck Retailer Click',
    { experimentId: Campaign, variantId: PriceRecheckVariantId }, browser);
}

function foldAsciiLine(line) {
  const continuation = line.slice(75).match(/.{1,74}/g) ?? [];
  return [line.slice(0, 75), ...continuation.map(part => ` ${part}`)].join('\r\n');
}

/** An opt-in local calendar file. The event has no invitees and needs no account access. */
export function buildPriceRecheckCalendar(now = new Date()) {
  const nextDay = new Date(now);
  nextDay.setDate(nextDay.getDate() + 1);
  const month = String(nextDay.getMonth() + 1).padStart(2, '0');
  const day = String(nextDay.getDate()).padStart(2, '0');
  const date = `${nextDay.getFullYear()}${month}${day}`;
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Shop Nobi//Price Recheck//EN',
    'BEGIN:VEVENT',
    `UID:price-recheck-${PriceRecheckVariantId}-${date}@nobi.ai`,
    `DTSTAMP:${stamp}`, `DTSTART:${date}T180000`, 'DURATION:PT5M',
    'SUMMARY:Recheck the Roborock Qrevo S Pro price',
    `DESCRIPTION:Open Shop Nobi to check the current listed price.\\n${ItemUrl}`,
    `URL:${ItemUrl}`,
    'TRANSP:TRANSPARENT', 'END:VEVENT', 'END:VCALENDAR', '',
  ].map(foldAsciiLine).join('\r\n');
}

/** Downloads a file without accessing the shopper's calendar. */
export function downloadPriceRecheck(browser = window) {
  const calendar = new browser.Blob([buildPriceRecheckCalendar()], { type: 'text/calendar;charset=utf-8' });
  const fileUrl = browser.URL.createObjectURL(calendar);
  const link = browser.document.createElement('a');
  link.href = fileUrl;
  link.download = 'shop-nobi-price-recheck.ics';
  browser.document.body.appendChild(link);
  link.click();
  link.remove();
  browser.setTimeout(() => browser.URL.revokeObjectURL(fileUrl), 60_000);
  sendShopNobiEvent('Shop Nobi Price Recheck Download', { experimentId: Campaign, variantId: PriceRecheckVariantId }, browser);
}

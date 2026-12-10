import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { sendShopNobiEvent } from '../../utils/shopNobiOutboundClick';

export const homeScreenPilotVariant = '1f28c00f-9cd4-4f2a-a96c-2322c705fa0e';
const homeScreenCampaign = 'iphone_exact_item_return_20261210';
const shortcutTags = `utm_source=iphone_home_screen&utm_medium=device_shortcut&utm_campaign=${homeScreenCampaign}`;

function recordShortcut(action) {
  sendShopNobiEvent('Shop Nobi Home Screen Shortcut', {
    action, shortcutCampaign: homeScreenCampaign, variantId: homeScreenPilotVariant,
  });
}

function hasShortcutTags(search) {
  const tags = new URLSearchParams(search);
  return tags.get('utm_source') === 'iphone_home_screen'
    && tags.get('utm_medium') === 'device_shortcut' && tags.get('utm_campaign') === homeScreenCampaign;
}

function isIphone() {
  return /\biPhone OS\b/.test(globalThis.navigator?.userAgent ?? '');
}

function isStandalone() {
  return globalThis.navigator?.standalone === true
    || globalThis.matchMedia?.('(display-mode: standalone)').matches === true;
}

export function recordHomeScreenStoreClick(search) {
  if (hasShortcutTags(search) && isIphone() && isStandalone()) recordShortcut('retailer-click');
}

export default function ShopNobiHomeScreenShortcut({ canSave }) {
  const { key, search } = useLocation();
  const openedKey = useRef(null);
  const prepared = hasShortcutTags(search);
  const userAgent = globalThis.navigator?.userAgent ?? '';
  const iphone = isIphone();
  const standalone = isStandalone();
  // Recent Safari masks the iOS version. Only the browser token gates the setup instructions.
  const safariVersion = Number(userAgent.match(/\bVersion\/(\d+)[\d.]*\s+Mobile\/.*\bSafari\//)?.[1]);

  useEffect(() => {
    if (!iphone || !prepared || !standalone) return undefined;
    const resetActivation = () => { openedKey.current = null; };
    const recordActivation = () => {
      if (document.visibilityState !== 'visible' || openedKey.current === key) return;
      openedKey.current = key;
      recordShortcut('standalone-activation');
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') resetActivation();
      else recordActivation();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pageshow', recordActivation);
    window.addEventListener('pagehide', resetActivation);
    recordActivation();
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pageshow', recordActivation);
      window.removeEventListener('pagehide', resetActivation);
    };
  }, [iphone, key, prepared, standalone]);

  if (!canSave || !iphone || !(safariVersion >= 26) || standalone) return null;
  if (prepared) {
    return <p className="mt-5 text-sm">In Safari, tap Share, then Add to Home Screen. Keep Open as Web App turned on and tap Add.</p>;
  }
  return <a className="mt-5 block underline" href={`/shop/item/${homeScreenPilotVariant}?${shortcutTags}`} onClick={() => recordShortcut('prepared')}>
    Save this item to your iPhone Home Screen
  </a>;
}

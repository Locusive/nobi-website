(() => {
  const tags = new URLSearchParams(window.location.search);
  if (
    tags.get('utm_source') !== 'threads' ||
    tags.get('utm_medium') !== 'organic_social' ||
    tags.get('utm_campaign') !== 'ios_share_sheet_beta_20261129'
  ) {
    return;
  }

  // The operator prefix keeps verification hits out of the campaign counts.
  // Only fixed paths leave the browser. Cookies, referrers, and URL parameters do not.
  const prefix = tags.get('measurement_test') === 'operator' ? 'operator-' : '';
  const eventBase = '/shop-nobi-shortcut/measurement/ios_share_sheet_beta_20261129/';
  const record = (event) => {
    void fetch(`${eventBase}${prefix}${event}.txt`, {
      cache: 'no-store',
      credentials: 'omit',
      keepalive: true,
      referrerPolicy: 'no-referrer',
    }).catch(() => {});
  };

  record('page-view');
  document.querySelector('[data-shortcut-download]')?.addEventListener('click', () => {
    record('download-click');
  });
})();

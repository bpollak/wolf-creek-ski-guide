// Only show a download when the U.S. storefront returns this exact app.
(async () => {
  const slot = document.getElementById('download');
  if (!slot || location.protocol === 'file:') return;
  const id = 6849562461;
  const response = await fetch('https://itunes.apple.com/lookup?id=' + id + '&country=us', {
    cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) return;
  const {results} = await response.json();
  if (!Array.isArray(results) || !results.some(app => app?.trackId === id &&
      app.bundleId === 'com.brettpollak.wolfcreekguide' && app.kind === 'software')) return;
  const link = document.createElement('a');
  link.className = 'store';
  link.href = 'https://apps.apple.com/us/app/id' + id;
  link.setAttribute('aria-label', 'Download Wolf Creek Ski Guide on the App Store');
  if (slot.firstElementChild) {
    link.append(...slot.firstElementChild.childNodes);
    link.querySelector('small').textContent = 'Download on the';
  } else {
    link.textContent = 'Download on the App Store';
  }
  slot.replaceChildren(link);
  slot.hidden = false;
})().catch(() => { /* Leave the feature tour available if Apple cannot be reached. */ });

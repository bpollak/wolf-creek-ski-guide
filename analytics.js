// Public dashboard IDs. Keep the GitHub mirror, saved copies and previews out of both reports.
(() => {
  if (!['https://wolfcreekskiguide.com', 'https://www.wolfcreekskiguide.com'].includes(location.origin)) return;
  const cloud = document.createElement('script');
  cloud.type = 'module';
  cloud.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  cloud.dataset.cfBeacon = JSON.stringify({token:'5fb68ee475f245b3b4a66a6b6a3f86a7'});
  document.head.append(cloud);

  const id = 'G-1M64W5K34E';
  const key = 'wolf-analytics-v1';
  const panel = document.createElement('aside');
  panel.id = 'site-privacy';
  panel.setAttribute('aria-label','Analytics preferences');
  panel.innerHTML = `
    <div class="choice">
      <div><strong>Allow Google Analytics?</strong>
        <p>Optional cookies help us see which pages, films and tours people use and how often they tap the App Store link. Cloudflare measures site traffic without cookies. <a href="/privacy#website">Privacy details</a></p>
      </div>
      <div class="options"><button type="button" data-choice="no">Decline</button>
        <button type="button" data-choice="yes">Allow</button></div>
    </div>
    <div class="saved" hidden><span role="status"></span> <button type="button">Change analytics settings</button></div>`;
  document.querySelector('footer').before(panel);
  const choice = panel.querySelector('.choice');
  const saved = panel.querySelector('.saved');
  const status = saved.querySelector('span');
  const change = saved.querySelector('button');
  const blocked = () => navigator.globalPrivacyControl === true;
  let disabledHere = false;
  function read() {
    try { return (disabledHere || blocked()) ? 'no' : localStorage.getItem(key); }
    catch { return 'no'; }
  }
  function show(value) {
    choice.hidden = value === 'yes' || value === 'no';
    saved.hidden = !choice.hidden;
    status.textContent = blocked() ? 'Google Analytics is off by browser preference.' :
      'Google Analytics is ' + (value === 'yes' ? 'on.' : 'off.');
    change.hidden = blocked();
  }
  change.onclick = () => {
    show(null);
    choice.querySelector('button').focus();
  };

  let enabled = false;
  function gtag() { window.dataLayer.push(arguments); }
  function sync() {
    const value = read();
    show(value);
    window['ga-disable-' + id] = value !== 'yes';
    if (value !== 'yes') {
      for (const name of ['_ga','_ga_' + id.slice(2)]) {
        // GA can scope cookies to the parent domain even on a single host.
        for (const scope of new Set(['', '; Domain=' + location.hostname, '; Domain=wolfcreekskiguide.com'])) {
          try { document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax' + scope; } catch {}
        }
      }
      // Unload the library after withdrawal. An untouched visit never contacts Google.
      if (enabled && !disabledHere) location.reload();
      return;
    }
    if (enabled) return;
    enabled = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    gtag('consent','default',{analytics_storage:'granted', ad_storage:'denied',
      ad_user_data:'denied', ad_personalization:'denied'});
    gtag('js',new Date());
    let referrer = '';
    try { referrer = new URL(document.referrer).origin; } catch {}
    gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,
      cookie_domain:location.hostname,cookie_expires:7776000,cookie_update:false,
      page_location:location.origin + location.pathname,page_referrer:referrer});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  for (const button of choice.querySelectorAll('button')) {
    button.onclick = () => {
      try { localStorage.setItem(key, button.dataset.choice); disabledHere = false; }
      catch {
        disabledHere = true;
        try { localStorage.removeItem(key); } catch {}
        sync();
        status.textContent = 'Google Analytics is off on this page. Clear site data to remove any saved choice.';
        change.focus();
        return;
      }
      sync();
      change.focus();
    };
  }
  window.addEventListener('storage', e => { if (!e.key || e.key === key) sync(); });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  sync();

  // Once per video or named run per page, so pausing and resuming is one start.
  const seen = new Set();
  function start(event, label) {
    if (read() !== 'yes' || !enabled || seen.has(label)) return;
    seen.add(label);
    gtag('event',event,{content_id:label});
  }
  document.querySelectorAll('video').forEach(video => {
    video.addEventListener('playing', () => start('film_start',video.closest('#walkthrough') ? 'walkthrough' : 'first_turn'));
  });
  document.addEventListener('click', e => {
    if (e.target.closest('a[href="https://apps.apple.com/us/app/wolf-creek-ski-guide/id6849562461"]') && enabled && read() === 'yes')
      {
        const own = new URL(location.href);
        const prior = document.referrer ? new URL(document.referrer) : null;
        const current = own.pathname.slice(1).replace(/\.html$/, '');
        const topic = current === 'app' && prior?.origin === own.origin
          ? prior.pathname.slice(1).replace(/\.html$/, '') : current;
        const guide = ['activities','weather','snow-report','road-conditions','webcams','lift-status','trail-map','parking','tickets','first-descent/'];
        gtag('event','app_store_click',{content_id:guide.includes(topic)?topic:'home'});
      }
  });
  const play = document.querySelector('#play');
  if (play) new MutationObserver(() => {
    if (play.textContent === 'Pause') {
      const run = document.querySelector('#run').value;
      if (['Nova','Looky Loo','Tranquility','Charisma'].includes(run)) start('tour_start',run);
    }
  }).observe(play, {childList:true});
})();

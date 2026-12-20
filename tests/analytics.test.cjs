const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(require('node:path').join(__dirname, '../analytics.js'), 'utf8');

function setup({ choice = null, hostname = 'www.thenocontacttracker.com', blocked = false } = {}) {
  const elements = [];
  const scripts = [];
  const listeners = {};
  const cookies = [];
  let reloads = 0;
  const element = (tag) => {
    const item = { tag, listeners: {}, setAttribute() {}, focus() {},
      addEventListener(name, fn) { this.listeners[name] = fn; },
      querySelector() { return { focus() {} }; }, appendChild() {} };
    elements.push(item);
    return item;
  };
  const document = {
    referrer: 'https://example.com/private?note=secret#private',
    createElement: element, querySelector() { return null; },
    body: { appendChild() {} }, head: { appendChild(s) { scripts.push(s); } },
    get cookie() { return '_ga=test; _ga_6865L9VTW2=test; tracker=keep'; },
    set cookie(value) { cookies.push(value); }
  };
  const window = { addEventListener(name, fn) { listeners[name] = fn; } };
  vm.runInNewContext(source, {
    window, document, URL, Set, Date,
    location: { hostname, origin: `https://${hostname}`, pathname: '/', search: '?lastContactDate=private', reload() { reloads++; } },
    localStorage: {
      getItem() { if (blocked) throw Error('blocked'); return choice; },
      setItem(key, value) { if (blocked) throw Error('blocked'); choice = value; }
    }
  });
  const panel = elements.find(e => e.tag === 'section');
  function choose(value) {
    panel.listeners.click({ target: { closest() { return { dataset: { choice: value }, hasAttribute() { return false; } }; } } });
  }
  return { window, scripts, cookies, choose, listeners, panel, reloads: () => reloads, commands: () => window.dataLayer.map(x => Array.from(x)) };
}

test('no Google script or queued events before opt-in or after decline', () => {
  for (const choice of [null, 'denied']) {
    const s = setup({ choice });
    s.window.trackEvent('tracker_created');
    assert.equal(s.scripts.length, 0);
    assert.equal(s.commands().length, 0);
    s.choose('denied');
    assert.equal(s.scripts.length, 0);
  }
});
test('opt-in initializes once, strips URLs, denies advertising and ignores private properties', () => {
  const s = setup();
  s.choose('granted');
  s.choose('granted');
  assert.equal(s.scripts.length, 1);
  const config = s.commands().find(c => c[0] === 'config')[2];
  assert.equal(config.page_location, 'https://www.thenocontacttracker.com/');
  assert.equal(config.page_referrer, 'https://example.com/');
  assert.equal(config.allow_google_signals, false);
  assert.equal(s.commands()[0][2].ad_storage, 'denied');
  s.window.trackEvent('daily_checkin_saved', { urge: 10, note: 'secret' });
  s.window.trackEvent('unsent_letter_saved', { text: 'private' });
  const events = s.commands().filter(c => c[0] === 'event');
  assert.equal(events.length, 1);
  assert.equal(JSON.stringify(events), '[["event","daily_checkin_saved"]]');
});
test('withdrawal disables tracking and clears only GA cookies without losing unsaved inputs', () => {
  const s = setup({ choice: 'granted' });
  s.choose('denied');
  s.window.trackEvent('tracker_created');
  assert.equal(s.window['ga-disable-G-6865L9VTW2'], true);
  assert.equal(s.commands().filter(c => c[0] === 'event').length, 0);
  assert.equal(s.reloads(), 0);
  assert.ok(s.cookies.length > 0);
  assert.ok(s.cookies.every(c => c.startsWith('_ga')));
});
test('blocked storage remains usable; previews never load GA', () => {
  const s = setup({ blocked: true });
  s.choose('granted');
  assert.equal(s.scripts.length, 1);
  s.choose('denied');
  for (const hostname of ['localhost', 'preview.vercel.app']) {
    assert.equal(setup({ choice: 'granted', hostname }).scripts.length, 0);
  }
});
test('withdrawal or storage clear in another tab disables this tab', () => {
  for (const key of ['no-contact-days-analytics-consent-v1', null]) {
    const s = setup({ choice: 'granted' });
    s.listeners.storage({ key, newValue: null });
    assert.equal(s.window['ga-disable-G-6865L9VTW2'], true);
    assert.equal(s.reloads(), 0);
  }
});

test('same-day twice and next-day once check-in emits 3 daily_checkin_saved and 2 daily_checkin_first_saved', () => {
  const s = setup({ choice: 'granted' });
  const appSource = fs.readFileSync(require('node:path').join(__dirname, '../app.js'), 'utf8');
  assert.match(appSource, /const isFirstToday = existingIndex < 0;/);
  assert.match(appSource, /if \(isFirstToday\) \{\s*window\.trackEvent\?\.\("daily_checkin_first_saved"\);/);

  const checkins = [];
  function simulateCheckinSave(date) {
    const existingIndex = checkins.findIndex((item) => item.date === date);
    const isFirstToday = existingIndex < 0;
    const item = { date, missLevel: 4, urge: false, note: 'private' };
    if (existingIndex >= 0) checkins[existingIndex] = item;
    else checkins.push(item);
    s.window.trackEvent('daily_checkin_saved', { urge: item.urge, missLevel: item.missLevel });
    if (isFirstToday) s.window.trackEvent('daily_checkin_first_saved');
  }

  simulateCheckinSave('2026-12-20');
  simulateCheckinSave('2026-12-20');
  simulateCheckinSave('2026-12-21');

  const events = Array.from(s.commands().filter((c) => c[0] === 'event'), (c) => c[1]);
  assert.equal(events.filter((e) => e === 'daily_checkin_saved').length, 3);
  assert.equal(events.filter((e) => e === 'daily_checkin_first_saved').length, 2);
  assert.deepEqual(events, [
    'daily_checkin_saved',
    'daily_checkin_first_saved',
    'daily_checkin_saved',
    'daily_checkin_saved',
    'daily_checkin_first_saved'
  ]);
});

function runPwa({
  analytics = setup({ choice: 'granted' }),
  standalone = false,
  navType = 'navigate',
  userAgent = 'Mozilla/5.0 Chrome/120.0',
  hasBanner = true,
  sessionStore = {}
} = {}) {
  const pwaSource = fs.readFileSync(require('node:path').join(__dirname, '../pwa.js'), 'utf8');
  const winListeners = {};
  const classSet = (initial = ['hidden']) => {
    const set = new Set(initial);
    return { add: (c) => set.add(c), remove: (c) => set.delete(c), contains: (c) => set.has(c) };
  };
  const installBtn = { classList: classSet(['hidden']), listeners: {}, addEventListener(n, fn) { this.listeners[n] = fn; } };
  const dismissBtn = { listeners: {}, addEventListener(n, fn) { this.listeners[n] = fn; } };
  const messageEl = { textContent: '' };
  const banner = {
    classList: classSet(['hidden']),
    querySelector(sel) {
      if (sel === '#installPwaMessage') return messageEl;
      if (sel === '#installPwaBtn') return installBtn;
      if (sel === '#dismissPwaBtn') return dismissBtn;
      return null;
    }
  };
  const localStore = {};
  const pwaWindow = {
    trackEvent: analytics.window.trackEvent,
    addEventListener(name, fn) { winListeners[name] = fn; },
    matchMedia: () => ({ matches: standalone }),
    navigator: { standalone, userAgent }
  };
  vm.runInNewContext(pwaSource, {
    window: pwaWindow,
    navigator: pwaWindow.navigator,
    document: { querySelector: (sel) => (hasBanner && sel === '#installPwaBanner' ? banner : null) },
    location: { protocol: 'https:', hostname: 'www.thenocontacttracker.com' },
    localStorage: {
      getItem: (k) => (k in localStore ? localStore[k] : null),
      setItem: (k, v) => { localStore[k] = String(v); }
    },
    sessionStorage: {
      getItem: (k) => (k in sessionStore ? sessionStore[k] : null),
      setItem: (k, v) => { sessionStore[k] = String(v); }
    },
    performance: { getEntriesByType: () => [{ type: navType }] }
  });
  return { analytics, winListeners, installBtn, banner, sessionStore };
}

test('pwa events: prompt dedupe, accept vs cancel, install confirmed, iOS hint, standalone dedupe & consent withdrawal', async () => {
  // 1. Prompt shown (deduped), cancel does not fire pwa_installed, accept fires pwa_installed, appinstalled fires pwa_install_confirmed
  const a1 = setup({ choice: 'granted' });
  const r1 = runPwa({ analytics: a1 });
  const cancelPrompt = { preventDefault() {}, prompt() {}, userChoice: Promise.resolve({ outcome: 'dismissed' }) };
  r1.winListeners.beforeinstallprompt(cancelPrompt);
  r1.winListeners.beforeinstallprompt(cancelPrompt); // duplicate on same page
  await r1.installBtn.listeners.click();
  const acceptPrompt = { preventDefault() {}, prompt() {}, userChoice: Promise.resolve({ outcome: 'accepted' }) };
  r1.winListeners.beforeinstallprompt(acceptPrompt);
  await r1.installBtn.listeners.click();
  r1.winListeners.appinstalled();
  const events1 = Array.from(a1.commands().filter((c) => c[0] === 'event'), (c) => c[1]);
  assert.deepEqual(events1, ['pwa_prompt_shown', 'pwa_installed', 'pwa_install_confirmed']);

  // 2. iOS Safari manual hint emits only pwa_ios_hint_shown (never pwa_prompt_shown or pwa_installed)
  const a2 = setup({ choice: 'granted' });
  runPwa({ analytics: a2, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1' });
  const events2 = Array.from(a2.commands().filter((c) => c[0] === 'event'), (c) => c[1]);
  assert.deepEqual(events2, ['pwa_ios_hint_shown']);

  // 3. Standalone open fires once per session (even without banner) and skips reloads
  const a3 = setup({ choice: 'granted' });
  const sharedSession = {};
  runPwa({ analytics: a3, standalone: true, hasBanner: false, navType: 'reload', sessionStore: sharedSession });
  assert.equal(a3.commands().filter((c) => c[0] === 'event').length, 0);
  runPwa({ analytics: a3, standalone: true, hasBanner: false, navType: 'navigate', sessionStore: sharedSession });
  runPwa({ analytics: a3, standalone: true, hasBanner: false, navType: 'navigate', sessionStore: sharedSession });
  const events3 = Array.from(a3.commands().filter((c) => c[0] === 'event'), (c) => c[1]);
  assert.deepEqual(events3, ['pwa_standalone_opened']);

  // 4. Consent withdrawal blocks subsequent PWA events
  const a4 = setup({ choice: 'granted' });
  const r4 = runPwa({ analytics: a4 });
  a4.choose('denied');
  r4.winListeners.beforeinstallprompt({ preventDefault() {} });
  r4.winListeners.appinstalled();
  assert.equal(a4.commands().filter((c) => c[0] === 'event').length, 0);
});

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const source = ['services.js', 'status.js'].map(file => readFileSync(join(__dirname, '..', file), 'utf8')).join('\n');

test('the page displays the saved check and waits for the next server snapshot', async () => {
  const hour = 3600000;
  let now = Date.parse('2026-01-03T11:00:00Z');
  const snapshot = {
    checked_at: new Date(now - 3 * hour).toISOString(),
    services: { api: 'operational', sync: 'disrupted' },
  };
  const summary = { dataset: { snapshot: JSON.stringify(snapshot) } };
  const updated = {};
  const badges = { api: { dataset: {} }, sync: { dataset: {} } };
  const requests = [];
  let timeout;
  let visibilityChange;
  const document = {
    hidden: false,
    getElementById: id => id === 'status-summary' ? summary : updated,
    querySelector: selector => badges[selector.match(/data-service="(\w+)"/)[1]],
    querySelectorAll: () => Object.values(badges),
    addEventListener: (_, listener) => { visibilityChange = listener; },
  };
  const browser = {
    document, AbortSignal,
    Date: class extends Date { static now() { return now; } },
    setTimeout: (callback, delay) => { timeout = { callback, delay }; },
    clearTimeout() {},
    fetch: async url => {
      requests.push(url);
      return { ok: true, json: async () => snapshot };
    },
  };
  browser.window = browser;
  runInNewContext(source, browser);

  assert.equal(summary.textContent, 'Service disruption');
  assert.equal(badges.sync.dataset.state, 'disrupted');
  assert.match(updated.textContent, /Last checked/);
  assert.deepEqual(requests, []);
  assert.equal(timeout.delay, hour + 30000);

  now += timeout.delay;
  document.hidden = true;
  await timeout.callback();
  assert.deepEqual(requests, []);

  snapshot.checked_at = new Date(now - 30000).toISOString();
  snapshot.services.sync = 'operational';
  document.hidden = false;
  visibilityChange();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(requests, ['/status.json']);
  assert.equal(summary.textContent, 'All systems operational');
  assert.equal(timeout.delay, 4 * hour);

  // The collector missed its next run and the tab became visible just before expiry.
  now = Date.parse(snapshot.checked_at) + 4 * hour + 14 * 60000;
  visibilityChange();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(timeout.delay, 60000);
  now += timeout.delay;
  await timeout.callback();
  assert.equal(summary.textContent, 'Status unavailable');
  assert.equal(badges.api.dataset.state, 'unknown');
  assert.equal(timeout.delay, 15 * 60000);
});

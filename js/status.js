(() => {
  'use strict';
  const { serviceStatus, checkInterval } = window.PapyrusSite;
  const labels = { operational: 'Operational', disrupted: 'Service disruption', unknown: 'Status unavailable' };
  const summary = document.getElementById('status-summary');
  const updated = document.getElementById('status-updated');
  const retryDelay = 15 * 60 * 1000;
  let timer;
  let running = false;
  let nextRead = 0;

  function show(snapshot) {
    const { states, checkedAt, expiresAt } = serviceStatus(snapshot);
    for (const [service, state] of Object.entries(states)) {
      const badge = document.querySelector(`[data-service="${service}"] .service-state`);
      badge.textContent = labels[state];
      badge.dataset.state = state;
    }
    summary.textContent = Object.values(states).every(state => state === 'operational')
      ? 'All systems operational' : 'Service disruption';
    const time = new Date(checkedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    updated.textContent = `Last checked at ${time}.`;
    // Allow time for the scheduled probes to finish and the previous snapshot to expire in cache.
    const nextCheck = checkedAt + checkInterval + 30000;
    schedule(nextCheck > Date.now() ? nextCheck : expiresAt);
  }

  function unavailable() {
    summary.textContent = labels.unknown;
    updated.textContent = '';
    for (const badge of document.querySelectorAll('.service-state')) {
      badge.textContent = labels.unknown;
      badge.dataset.state = 'unknown';
    }
    schedule(Date.now() + retryDelay);
  }

  function schedule(when) {
    nextRead = when;
    clearTimeout(timer);
    timer = setTimeout(readSnapshot, nextRead - Date.now());
  }

  async function readSnapshot() {
    if (running || document.hidden) return;
    running = true;
    try {
      const response = await fetch('/status.json', { credentials: 'omit', signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error('Status unavailable');
      show(await response.json());
    } catch {
      unavailable();
    } finally {
      running = false;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() >= nextRead) readSnapshot();
  });

  // Caddy embeds the last completed check. Static previews have no template processor.
  const snapshot = summary.dataset.snapshot;
  if (snapshot.startsWith('{{')) {
    readSnapshot();
  } else {
    try {
      show(JSON.parse(snapshot));
    } catch {
      unavailable();
    }
  }
})();

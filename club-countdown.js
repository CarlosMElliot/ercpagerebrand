/* The date is confirmed as planned, not the class start time. Count to midnight in Nicaragua (UTC-6). */
(() => {
  const target = Date.parse('2027-01-04T00:00:00-06:00');
  const clocks = Array.from(document.querySelectorAll('[data-club-countdown]'));
  if (!clocks.length) return;
  let interval;
  const update = () => {
    const remaining = Math.max(0, Math.ceil((target - Date.now()) / 1000));
    if (remaining === 0) {
      clocks.forEach(clock => {
        clock.querySelector('[data-club-digits]').hidden = true;
        clock.querySelector('[data-club-title]').textContent = 'Conversation Club';
        clock.querySelector('[data-club-date]').textContent = 'Consulta la próxima fecha y disponibilidad.';
      });
      document.querySelectorAll('[data-club-expiry]').forEach(el => {
        el.textContent = el.dataset.clubExpiry;
      });
      if (interval) clearInterval(interval);
      return false;
    }
    const values = {
      days: Math.floor(remaining / 86400),
      hours: Math.floor(remaining / 3600) % 24,
      minutes: Math.floor(remaining / 60) % 60,
      seconds: remaining % 60
    };
    clocks.forEach(clock => {
      for (const [unit, value] of Object.entries(values)) {
        clock.querySelector('[data-unit="' + unit + '"]').textContent = String(value).padStart(2, '0');
      }
      clock.querySelector('[data-club-digits]').hidden = false;
    });
    return true;
  };
  if (update()) interval = setInterval(update, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
})();

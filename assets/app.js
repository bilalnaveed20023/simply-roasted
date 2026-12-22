(() => {
  const root = document.documentElement;

  // Mobile menu
  const btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  const toggle = (show) => {
    nav.classList.toggle('show', show);
    btn.setAttribute('aria-expanded', show);
    btn.textContent = show ? 'Close' : 'Menu';
  };
  btn.addEventListener('click', () => toggle(!nav.classList.contains('show')));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('show')) { toggle(false); btn.focus(); }
  });

  // The light bars come on as each board scrolls into view
  const boards = document.querySelectorAll('.board');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((seen) => seen.forEach((s) => {
      if (s.isIntersecting) { s.target.classList.add('lit'); io.unobserve(s.target); }
    }), { threshold: 0, rootMargin: '0px 0px -12% 0px' });
    boards.forEach((b) => io.observe(b));
  } else boards.forEach((b) => b.classList.add('lit'));

  // Open or closed, always in Detroit time
  const { days, special } = window.SR_HOURS;
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Detroit', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  const today = `${parts.year}-${parts.month}-${parts.day}`, now = `${parts.hour}:${parts.minute}`;
  const plus = (n) => { const d = new Date(`${today}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d; };
  const hoursOn = (d) => {
    const s = special[d.toISOString().slice(0, 10)];
    return s === undefined ? days[names[d.getUTCDay()]] : s;
  };
  const say = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };

  const h = hoursOn(plus(0));
  let open = false, text;
  if (h && now >= h[0] && now < h[1]) { open = true; text = `Open now until ${say(h[1])}`; }
  else if (h && now < h[0]) text = `Opens today at ${say(h[0])}`;
  else for (let i = 1; i < 8; i++) {
    const n = hoursOn(plus(i));
    if (n) { text = `Closed now. Opens ${i === 1 ? 'tomorrow' : names[plus(i).getUTCDay()]} at ${say(n[0])}`; break; }
  }
  document.querySelectorAll('[data-status]').forEach((el) => {
    el.classList.toggle('open', open);
    if (text) el.querySelector('span:last-child').textContent = text;
  });
  document.querySelector(`[data-day="${names[plus(0).getUTCDay()]}"]`)?.classList.add('today');
  document.querySelectorAll('[data-date]').forEach((el) => { if (el.dataset.date < today) el.remove(); });
})();

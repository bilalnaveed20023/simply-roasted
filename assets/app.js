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

  // Pick a drink: the page changes color and a fresh glass pours
  const tabs = document.querySelectorAll('.tabs button');
  const top = document.querySelector('.top'), hero = document.querySelector('.hero');
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    tabs.forEach((t) => t.setAttribute('aria-pressed', t === tab));
    document.querySelectorAll('.pour').forEach((p) => p.classList.toggle('on', p.id === tab.getAttribute('aria-controls')));
    [top, hero].forEach((el) => { el.className = el.className.replace(/tone-\w+/, `tone-${tab.dataset.tone}`); });
  }));

  // Breakfast builder
  const form = document.getElementById('builder');
  if (form) {
    const parts = [...document.querySelectorAll('#stack [data-slot]')];
    const draw = () => {
      const pick = (n) => form.querySelector(`[name=${n}]:checked`);
      const bread = pick('bread'), cheese = pick('cheese'), meat = pick('meat');
      const want = { base: bread.value, meat: meat.value, egg: 'egg', cheese: cheese.value, top: bread.value };
      let y = 262;
      parts.forEach((p) => {
        const on = want[p.dataset.slot] === p.dataset.kind;
        p.classList.toggle('off', !on);
        if (on) { y -= +p.dataset.tall; p.style.transform = `translateY(${y}px)`; y -= 3; }
        else p.style.transform = 'translateY(-90px)';
      });
      const word = (r) => r.nextElementSibling.textContent;
      const extras = [cheese, meat].filter((r) => r.value !== 'none').map((r) => word(r).toLowerCase());
      const list = [word(bread), 'egg', ...extras];
      document.getElementById('said').textContent = `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`;
      document.getElementById('sum').textContent = `$${(7 + +meat.dataset.cost).toFixed(2)}`;
    };
    form.addEventListener('change', draw);
    form.addEventListener('submit', (e) => e.preventDefault());
    draw();
  }

  // Office coffee: 96 oz is eight 12 oz cups
  const people = document.getElementById('people');
  if (people) {
    const jugs = document.querySelectorAll('.joes svg');
    const count = () => {
      const n = +people.value, joes = Math.ceil(n / 8);
      document.getElementById('count').textContent = n;
      document.getElementById('joes').textContent = `${joes} To-Go Joe${joes > 1 ? 's' : ''}, $${joes * 30}`;
      jugs.forEach((j, i) => j.classList.toggle('off', i >= joes));
    };
    people.addEventListener('input', count);
    count();
  }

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

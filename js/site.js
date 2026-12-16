// Shared by every page: menu, footer year, upcoming events, gallery viewer.
document.documentElement.classList.add('js');

// Netlify Identity invite and password links land on the home page. Pass them to /admin/.
if (/(invite|recovery|confirmation)_token=/.test(location.hash)) location.replace('/admin/' + location.hash);

const pad = n => String(n).padStart(2, '0');
const toKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const longDate = k => fromKey(k).toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

const menu = document.querySelector('.menu');
const nav = document.querySelector('.nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
});
document.getElementById('year').textContent = new Date().getFullYear();

// Events come from content/events.json. Past dates drop off on their own.
const list = document.getElementById('events-list');
if (list) {
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; n.textContent = text; return n; };
  fetch('content/events.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(({ events = [] }) => {
      const today = toKey(new Date());
      const upcoming = events.filter(e => !e.date || e.date >= today)
        .sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
      for (const e of upcoming) {
        const li = document.createElement('li'), body = document.createElement('div');
        li.append(el('div', 'when', e.date ? longDate(e.date) : 'Date to be confirmed'), body);
        body.append(el('h3', '', e.title));
        if (e.location) body.append(el('div', 'where', e.location));
        if (e.description) body.append(el('p', '', e.description));
        list.append(li);
      }
      list.hidden = !upcoming.length;
    })
    .catch(err => console.error('Could not load events', err));
}

// Gallery viewer. Without JavaScript the links simply open the photo.
const shots = [...document.querySelectorAll('.shots a')];
const box = document.querySelector('.box');
if (shots.length && box && box.showModal) {
  let at = 0;
  const show = i => {
    at = (i + shots.length) % shots.length;
    const img = box.querySelector('img');
    img.src = shots[at].href;
    img.alt = shots[at].querySelector('img').alt;
    box.querySelector('.cap').textContent = shots[at].dataset.title;
  };
  shots.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); show(i); box.showModal(); }));
  box.querySelector('.prev').addEventListener('click', () => show(at - 1));
  box.querySelector('.next').addEventListener('click', () => show(at + 1));
  box.querySelector('.close').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
}

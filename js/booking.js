// Sound hire: availability calendar, live quote, and sending the request.
// If you change a price here, change the price tables in index.html and services.html too.
const RATES = { event: { day: 150, night: 200 }, private: { day: 100, night: 150 } };
const TRANSPORT = 150;          // charged when the hire itself is under FREE_FROM
const FREE_FROM = 1000;
const DAY_START = 6, DAY_END = 18;
const WHATSAPP = '27764710323';
const FORM_URL = 'https://formspree.io/f/meozlvgj';

const $ = id => document.getElementById(id);
const form = $('booking'), dateInput = $('date'), today = toKey(new Date());
let booked = new Set();
let view = new Date(); view.setDate(1);

dateInput.min = today;

function drawCalendar() {
  const y = view.getFullYear(), m = view.getMonth(), now = new Date();
  $('month').textContent = view.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' });
  $('prev').disabled = y === now.getFullYear() && m === now.getMonth();
  const cal = $('cal');
  cal.replaceChildren(...['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => Object.assign(document.createElement('span'), { textContent: d })));
  const lead = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  for (let d = 1; d <= days; d++) {
    const key = toKey(new Date(y, m, d)), b = document.createElement('button'), taken = booked.has(key);
    b.type = 'button';
    b.textContent = d;
    b.disabled = key < today || taken;
    if (taken) b.className = 'taken';
    if (d === 1) b.style.gridColumnStart = lead + 1;
    b.setAttribute('aria-label', longDate(key) + (taken ? ', booked' : ''));
    b.setAttribute('aria-pressed', key === dateInput.value);
    b.addEventListener('click', () => {
      dateInput.value = key;
      checkDate();
      drawCalendar();
      cal.querySelector('[aria-pressed=true]').focus();
    });
    cal.append(b);
  }
}

function checkDate() {
  const v = dateInput.value;
  const problem = v && booked.has(v) ? 'That date is already booked. Please pick another one.'
    : v && v < today ? 'That date has passed. Please pick another one.' : '';
  dateInput.setCustomValidity(problem);
  $('date-error').textContent = problem;
  $('date-error').hidden = !problem;
}

function getQuote() {
  const rates = RATES[$('type').value], time = $('time').value, hours = Number($('hours').value);
  if (!rates || !time || !Number.isInteger(hours) || hours < 1 || hours > 24) return null;
  const start = Number(time.split(':')[0]);
  let day = 0, night = 0;
  for (let i = 0; i < hours; i++) {
    const h = (start + i) % 24;
    if (h >= DAY_START && h < DAY_END) day++; else night++;
  }
  const hire = day * rates.day + night * rates.night;
  const transport = hire < FREE_FROM ? TRANSPORT : 0;
  return { rates, day, night, hire, transport, total: hire + transport };
}

function quoteRows(q) {
  const h = n => `${n} ${n === 1 ? 'hour' : 'hours'}`, rows = [];
  if (q.day) rows.push([`Day rate, ${h(q.day)} at R${q.rates.day}`, `R${q.day * q.rates.day}`]);
  if (q.night) rows.push([`Night rate, ${h(q.night)} at R${q.rates.night}`, `R${q.night * q.rates.night}`]);
  rows.push(['Transport', q.transport ? `R${q.transport}` : 'Free'], ['Estimated total', `R${q.total}`]);
  return rows;
}

function drawQuote() {
  const q = getQuote();
  $('quote').hidden = !q;
  $('cost_breakdown').value = q ? quoteRows(q).map(r => r.join(': ')).join('\n') : '';
  if (!q) return;
  $('quote-rows').replaceChildren(...quoteRows(q).flatMap(([a, b], i, all) => {
    const cls = i === all.length - 1 ? 'total' : '';
    return [Object.assign(document.createElement('dt'), { textContent: a, className: cls }),
            Object.assign(document.createElement('dd'), { textContent: b, className: cls })];
  }));
}

function say(text, bad) {
  const m = $('result');
  m.textContent = text;
  m.className = 'msg full' + (bad ? ' bad' : '');
  m.hidden = false;
  m.scrollIntoView({ block: 'nearest' });
}

$('prev').addEventListener('click', () => { view.setMonth(view.getMonth() - 1); drawCalendar(); });
$('next').addEventListener('click', () => { view.setMonth(view.getMonth() + 1); drawCalendar(); });
dateInput.addEventListener('change', () => {
  checkDate();
  if (dateInput.value >= today) { view = fromKey(dateInput.value); view.setDate(1); }
  drawCalendar();
});
['type', 'time', 'hours'].forEach(id => $(id).addEventListener('input', drawQuote));

form.addEventListener('submit', async e => {
  e.preventDefault();
  const btn = $('send');
  btn.disabled = true; btn.textContent = 'Sending...';
  try {
    const r = await fetch(FORM_URL, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(r.status);
    form.reset(); drawQuote(); drawCalendar();
    say('Booking request sent. We will contact you to confirm the date and the price.');
  } catch (err) {
    console.error('Booking form failed', err);
    say('Your request did not go through. Please try again, or use the WhatsApp button.', true);
  }
  btn.disabled = false; btn.textContent = 'Send booking request';
});

$('whatsapp').addEventListener('click', () => {
  if (!form.reportValidity()) return;
  const f = new FormData(form), q = getQuote();
  const text = ['Hi JTT Events, I would like to book the sound system.',
    `Name: ${f.get('name')}`, `Phone: ${f.get('phone')}`,
    `Event type: ${$('type').selectedOptions[0].textContent}`, `Where: ${f.get('venue')}`,
    `Date: ${longDate(f.get('date'))}`, `Start: ${f.get('startTime')}`, `Hours: ${f.get('duration')}`,
    f.get('notes') && `Notes: ${f.get('notes')}`, `Website estimate: R${q.total}`].filter(Boolean).join('\n');
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});

drawCalendar();
fetch('content/booked-dates.json', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(d => { booked = new Set((d.booked || []).map(b => b.date)); checkDate(); drawCalendar(); })
  .catch(err => { console.error('Could not load booked dates', err); $('cal-note').textContent = 'We could not load our booked dates. Send your request and we will confirm if the date is free.'; });

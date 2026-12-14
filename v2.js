// Scroll progress, words that arrive one at a time, and the journey thread
const bar = document.querySelector('.progress');
const statement = document.querySelector('[data-words]');
const draw = document.querySelector('[data-draw]');

const words = !statement ? [] : statement.textContent.trim().split(/\s+/).map(text => {
  const s = document.createElement('span');
  s.className = 'w';
  s.textContent = text;
  return s;
});
statement?.replaceChildren(...words.flatMap(w => [w, ' ']));

// 0 when the element's top is at `from` of the viewport height, 1 at `to`
const progress = (el, from, to) =>
  Math.min(1, Math.max(0, (innerHeight * from - el.getBoundingClientRect().top) / (innerHeight * (from - to))));

function update() {
  bar.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight) || 0})`;
  const lit = !statement || reduced ? words.length : Math.round(progress(statement, 0.85, 0.3) * words.length);
  words.forEach((w, i) => w.classList.toggle('on', i < lit));
  draw?.style.setProperty('--p', reduced ? 1 : progress(draw, 0.9, 0.4));
}
addEventListener('scroll', update, { passive: true });
addEventListener('resize', update);
update();

// Services: one open at a time, the arch follows
const items = [...document.querySelectorAll('.svc__item')];
const view = document.querySelector('.svc__view');
const img = view?.querySelector('img');
const quote = view?.querySelector('p');
function open(item) {
  items.forEach(i => {
    i.classList.toggle('is-open', i === item);
    i.querySelector('button').setAttribute('aria-expanded', i === item);
  });
  if (!item) return;
  quote.textContent = item.dataset.quote;
  if (img.src === item.dataset.img) return;
  img.classList.add('is-fading');
  setTimeout(() => { img.src = item.dataset.img; img.classList.remove('is-fading'); }, 250);
}
items.forEach(i => i.querySelector('button').addEventListener('click', () =>
  open(i.classList.contains('is-open') ? null : i)));
if (view) open(items[0]);

// Breathing pause: the circle grows for 4 s and shrinks for 6 s, three times.
const btn = document.getElementById('breathBtn');
const orb = document.querySelector('.orb');
const word = orb?.querySelector('.orb__word');
let timers = [];

function show(text, full, seconds) {
  word.textContent = text;
  orb.style.setProperty('--t', seconds + 's');
  orb.classList.toggle('is-full', full && !reduced);
}
function stop(text, label) {
  timers.forEach(clearTimeout);
  timers = [];
  show(text, false, 1);
  btn.textContent = label;
}
btn?.addEventListener('click', () => {
  if (timers.length) return stop('Pronto?', 'Inizia');
  btn.textContent = 'Fermati';
  show('Inspira', true, 4);
  for (let n = 0; n < 3; n++) {
    if (n) timers.push(setTimeout(show, n * 10000, 'Inspira', true, 4));
    timers.push(setTimeout(show, n * 10000 + 4000, 'Espira', false, 6));
  }
  timers.push(setTimeout(stop, 30000, 'Eccoti.', 'Ancora una volta'));
});

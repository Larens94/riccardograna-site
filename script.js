document.documentElement.classList.add('js');

// Sticky header + back-to-top
const header = document.getElementById('header');
const toTop = document.querySelector('.totop');
const onScroll = () => {
  header.classList.toggle('is-stuck', scrollY > 60);
  toTop.classList.toggle('is-on', scrollY > 600);
  document.documentElement.classList.toggle('is-scrolled', scrollY > 420);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobile menu
const burger = document.querySelector('.burger');
const nav = document.getElementById('nav');
const setMenu = open => {
  nav.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', open);
};
burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Reveal on scroll
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
}), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Hero slider: fades between slides, with arrows, dots, keys and swipe.
// Without JavaScript the first slide simply stays in place.
(() => {
  const hero = document.querySelector('.hero');
  const slides = hero ? [...hero.querySelectorAll('.slide')] : [];
  if (slides.length < 2) return;
  const PAUSE = 6500;
  let current = 0, timer;

  const arrow = (dir, label, points) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hero__arrow hero__arrow--' + dir;
    b.setAttribute('aria-label', label);
    b.innerHTML = `<svg viewBox="0 0 26 48" aria-hidden="true"><polyline points="${points}"/></svg>`;
    b.addEventListener('click', () => go(current + (dir === 'next' ? 1 : -1), true));
    return b;
  };
  const dots = document.createElement('div');
  dots.className = 'hero__dots';
  const buttons = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Diapositiva ${i + 1} di ${slides.length}`);
    b.addEventListener('click', () => go(i, true));
    dots.append(b);
    return b;
  });
  hero.append(arrow('prev', 'Diapositiva precedente', '24,2 2,24 24,46'), arrow('next', 'Diapositiva successiva', '2,2 24,24 2,46'), dots);

  function go(i, byHand) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, n) => s.classList.toggle('is-active', n === current));
    buttons.forEach((b, n) => b.setAttribute('aria-current', n === current));
    if (byHand) play();
  }
  // Rules: no autoplay for reduced motion, while the tab is hidden, or while the keyboard is inside the slider
  function play() {
    clearInterval(timer);
    if (reduced || document.hidden || hero.contains(document.activeElement)) return;
    timer = setInterval(() => go(current + 1), PAUSE);
  }
  document.addEventListener('visibilitychange', play);
  hero.addEventListener('focusin', () => clearInterval(timer));
  hero.addEventListener('focusout', () => setTimeout(play));
  hero.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') go(current + 1, true);
    if (e.key === 'ArrowLeft') go(current - 1, true);
  });
  let startX = null;
  hero.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) go(current + (dx < 0 ? 1 : -1), true);
  }, { passive: true });

  go(0);
  play();
})();

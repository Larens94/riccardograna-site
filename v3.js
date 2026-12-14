// Version 3 motion. Skipped entirely for visitors who ask for reduced motion.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  root.classList.add('motion');

  const $ = s => [...document.querySelectorAll(s)];
  const clamp = v => Math.min(1, Math.max(0, v));
  const mobile = matchMedia('(max-width: 620px)');

  // Headings: wrap each word so it can rise into place
  $('.reveal h2').forEach(h => {
    const words = h.textContent.trim().split(/\s+/);
    h.replaceChildren(...words.flatMap((text, i) => {
      const outer = document.createElement('span'), inner = document.createElement('span');
      outer.className = 'hw';
      inner.textContent = text;
      inner.style.setProperty('--i', i);
      outer.append(inner);
      return [outer, ' '];
    }));
  });

  // The total number of sessions counts up when it comes into view
  const counters = $('.checks strong')
    .map(el => ({ el, node: el.firstChild }))
    .filter(c => /^\s*10\.000/.test(c.node.textContent));
  const counted = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    counted.unobserve(entry.target);
    const { node } = counters.find(c => c.el === entry.target);
    const final = node.textContent;
    const target = Number(final.replace(/\D/g, ''));
    const suffix = final.includes('+') ? '+' : final.endsWith(' ') ? ' ' : '';
    const began = performance.now();
    const step = now => {
      const t = clamp((now - began) / 1600);
      node.textContent = t < 1 ? Math.round(target * (1 - (1 - t) ** 3)).toLocaleString('it-IT', { useGrouping: 'always' }) + suffix : final;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: 0.8 });
  counters.forEach(c => counted.observe(c.el));

  // Scroll-linked layers
  const heroLayers = $('[data-hero]');
  const frames = $('.px');
  const rows = $('[data-slide]');
  const drifts = $('[data-drift]');
  const portal = document.querySelector('.portal');
  const split = document.querySelector('.split__photo');
  const band = document.querySelector('.band');
  const steps = $('.journey li');
  const track = document.querySelector('[data-draw]');
  const rooms = document.querySelector('.rooms');
  const wide = matchMedia('(min-width: 981px)');

  // Position of an element's centre relative to the screen centre, about -1 to 1
  const offset = el => {
    const r = el.getBoundingClientRect();
    return Math.max(-1.2, Math.min(1.2, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
  };

  function paint() {
    const y = scrollY, calm = mobile.matches ? 0.4 : 1;
    if (y < innerHeight * 1.4) heroLayers.forEach(el => {
      el.style.transform = `translate3d(0, ${y * el.dataset.hero * calm}px, 0)`;
    });
    frames.forEach(f => {
      f.firstElementChild.style.transform = `translate3d(0, ${offset(f) * -0.08 * f.offsetHeight}px, 0)`;
    });
    if (split) split.style.backgroundPosition = `50% ${50 + offset(split) * 45}%`;
    if (band) band.style.backgroundPosition = `50% ${50 + offset(band) * 60}%`;
    rows.forEach(row => {
      row.style.transform = `translate3d(${offset(row.parentElement) * row.dataset.slide * 900}px, 0, 0)`;
    });
    drifts.forEach(d => {
      d.style.transform = `translate3d(${offset(d.parentElement) * d.dataset.drift * 600}px, 0, 0)`;
    });
    if (portal) {
      const r = portal.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight));
      portal.style.setProperty('--open', clamp(p / 0.65));
      portal.style.setProperty('--say', clamp((p - 0.35) / 0.35));
    }
    if (rooms) {
      const row = rooms.querySelector('.rooms__track');
      const r = rooms.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight));
      row.style.transform = wide.matches ? `translate3d(${-p * Math.max(0, row.scrollWidth - innerWidth)}px, 0, 0)` : '';
    }
    if (!track) return;
    const drawn = parseFloat(track.style.getPropertyValue('--p')) || 0;
    steps.forEach((li, i) => li.classList.toggle('is-on', drawn > 0.12 + i * 0.3));
  }
  let queued = false;
  const request = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; paint(); });
  };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  paint();

  // Pointer depth, only with a mouse
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const hero = document.querySelector('.hero2, .phero');
  const depth = $('[data-mouse]');
  const move = (x, y) => depth.forEach(el => {
    el.style.translate = `${x * el.dataset.mouse}px ${y * el.dataset.mouse}px`;
  });
  depth.forEach(el => { el.style.transition = 'translate .5s ease-out'; });
  // the small arch floats with a CSS animation, which would override translate
  const small = document.querySelector('.arch--small');
  if (small) small.style.animation = 'none';
  hero?.addEventListener('pointermove', e => move(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5));
  hero?.addEventListener('pointerleave', () => move(0, 0));

  $('.fee').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`);
      card.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -9}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    });
  });
})();

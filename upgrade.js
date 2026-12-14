// Services menu, pointer light, service preview, room viewer and copy buttons
(() => {
  const $ = (s, root = document) => [...root.querySelectorAll(s)];
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Services menu: opens on hover or keyboard focus, closes on Escape
  const menu = document.querySelector('.nav .drop');
  const trigger = menu.previousElementSibling;
  let closing;
  const openMenu = () => {
    clearTimeout(closing);
    menu.style.setProperty('--x', Math.max(0, trigger.offsetLeft - 20) + 'px');
    menu.classList.add('is-open');
  };
  const closeMenu = (delay = 160) => {
    clearTimeout(closing);
    closing = setTimeout(() => menu.classList.remove('is-open'), delay);
  };
  [trigger, menu].forEach(el => {
    el.addEventListener('mouseenter', openMenu);
    el.addEventListener('mouseleave', () => closeMenu());
    el.addEventListener('focusin', openMenu);
    el.addEventListener('focusout', () => closeMenu());
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(0); });

  // Soft light follows the pointer over cards
  if (mouse) $('.spot, .panel, .side__card, .fee').forEach(card => card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', e.clientX - r.left + 'px');
    card.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  // A photo of the room floats beside the pointer in the services index
  const peek = document.querySelector('.peek');
  if (peek && mouse && !calm) {
    const photo = peek.querySelector('img');
    $('[data-preview]').forEach(row => {
      row.addEventListener('pointerenter', () => { photo.src = row.dataset.preview; peek.classList.add('is-on'); });
      row.addEventListener('pointerleave', () => peek.classList.remove('is-on'));
      row.addEventListener('pointermove', e => {
        // sits above the hovered row (below it near the top) so the text stays readable
        const box = row.getBoundingClientRect();
        const x = Math.min(e.clientX + 20, innerWidth - peek.offsetWidth - 20);
        const above = box.top - peek.offsetHeight - 8;
        const y = above > 84 ? above : box.bottom + 8;
        peek.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
    });
    addEventListener('scroll', () => peek.classList.remove('is-on'), { passive: true });
  }

  // Click a room to see it large
  const rooms = $('.rooms figure');
  if (rooms.length) {
    const viewer = document.createElement('dialog');
    viewer.className = 'viewer';
    viewer.setAttribute('aria-label', 'Le stanze dello studio');
    viewer.innerHTML = '<img alt=""><div class="viewer__bar"><p></p><button type="button" data-step="-1" aria-label="Stanza precedente">←</button><button type="button" data-step="1" aria-label="Stanza successiva">→</button><button type="button" data-close aria-label="Chiudi">✕</button></div>';
    document.body.append(viewer);
    let current = 0;
    const show = i => {
      current = (i + rooms.length) % rooms.length;
      const source = rooms[current].querySelector('img');
      const target = viewer.querySelector('img');
      target.src = source.src;
      target.alt = source.alt;
      viewer.querySelector('p').textContent = rooms[current].querySelector('figcaption').textContent;
    };
    rooms.forEach((figure, i) => {
      const image = figure.querySelector('img');
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', 'Ingrandisci: ' + image.alt);
      image.replaceWith(button);
      button.append(image);
      button.addEventListener('click', () => { show(i); viewer.showModal(); });
    });
    viewer.addEventListener('click', e => {
      const step = e.target.closest('[data-step]');
      if (step) show(current + Number(step.dataset.step));
      else if (e.target === viewer || e.target.closest('[data-close]')) viewer.close();
    });
    viewer.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') show(current + 1);
      if (e.key === 'ArrowLeft') show(current - 1);
    });
  }

  // Copy buttons
  $('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    const label = button.textContent;
    const status = button.parentElement.querySelector('[role="status"]');
    let done = true;
    try { await navigator.clipboard.writeText(button.dataset.copy); } catch { done = false; }
    const message = done ? 'Copiato ✓' : 'Copia non riuscita';
    if (status) status.textContent = message;
    else button.textContent = message;
    setTimeout(() => { if (status) status.textContent = ''; else button.textContent = label; }, 2200);
  }));
})();

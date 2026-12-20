(() => {
  'use strict';
  const gallery = document.querySelector('.project-gallery');
  const dialog = gallery?.querySelector('.gallery-viewer');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const links = Array.from(gallery.querySelectorAll('a[data-gallery-image]'));
  if (!links.length) return;
  const close = dialog.querySelector('[data-gallery-close]');
  const prev = dialog.querySelector('[data-gallery-prev]');
  const next = dialog.querySelector('[data-gallery-next]');
  const picture = dialog.querySelector('[data-gallery-picture]');
  const caption = dialog.querySelector('[data-gallery-caption]');
  const counter = dialog.querySelector('[data-gallery-counter]');
  let index = 0, opener = null, start = null;
  let previousOverflow = '';
  const show = i => {
    index = (i + links.length) % links.length;
    const link = links[index];
    const label = link.querySelector('img')?.alt || '';
    picture.src = link.href;
    picture.alt = label;
    caption.textContent = label;
    counter.textContent = (index + 1) + ' / ' + links.length;
  };
  if (links.length < 2) { prev.hidden = true; next.hidden = true; }
  for (const [i, link] of links.entries()) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      opener = link;
      show(i);
      try { dialog.showModal(); } catch { return; }
      event.preventDefault();
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      close.focus();
    });
  }
  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', event => {
    if (links.length < 2) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  picture.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') start = [event.clientX, event.clientY]; });
  picture.addEventListener('pointerup', event => {
    if (!start) return;
    const dx = event.clientX - start[0], dy = event.clientY - start[1];
    if (links.length > 1 && Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.4) show(index + (dx < 0 ? 1 : -1));
    start = null;
  });
  picture.addEventListener('pointercancel', () => { start = null; });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = previousOverflow;
    start = null;
    opener?.focus({ preventScroll: true });
    opener = null;
    picture.removeAttribute('src');
  });
})();

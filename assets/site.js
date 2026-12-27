// 1. Top bar: hide going down, show going up.
{
  const head = document.querySelector('.head');
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = Math.max(0, scrollY), move = y - last;
    if (Math.abs(move) < 6) return;              // ignore tiny jitters
    head.classList.toggle('away', move > 0 && y > 80);
    last = y;
  }, { passive: true });
}

// 2. Page changes: tie the row for a page to that page's own header,
//    so the browser can morph one into the other.
const clean = p => p.replace(/index\.html$/, '').replace(/\/?$/, '/');
function pair(root, path) {
  const row = [...root.querySelectorAll('a.row')].find(a => (a.dataset.to || a.host === location.host) && clean(a.dataset.to || a.pathname) === clean(path));
  if (!row) return () => {};
  const off = [...root.querySelectorAll('.band, h1 span')];
  off.forEach(e => e.style.viewTransitionName = 'none');
  if (row.matches('.field')) row.style.viewTransitionName = 'field';
  const t = row.querySelector('h2 span, h3 span');
  t.style.viewTransitionName = 'title';
  return () => { [...off, row, t].forEach(e => e.style.viewTransitionName = ''); row.classList.remove('go'); };
}
// Same, for the page being arrived at. Landing on a row means we came back out of it.
function arrive(root, path) {
  const undo = pair(root, path), html = document.documentElement;
  html.classList.toggle('homeward', !!root.querySelector('a.field[style*="field"]'));
  return () => { undo(); html.classList.remove('homeward'); };
}
addEventListener('click', e => e.target.closest?.('a.field')?.classList.add('go'));
addEventListener('pageswap', e => {
  if (!e.viewTransition || !e.activation) return;
  e.viewTransition.finished.finally(pair(document, new URL(e.activation.entry.url).pathname));
});
addEventListener('pagereveal', e => {
  const from = self.navigation?.activation?.from?.url;
  if (!e.viewTransition || !from) return;
  e.viewTransition.finished.finally(arrive(document, new URL(from).pathname));
});
addEventListener('pageshow', () => document.querySelectorAll('.go').forEach(e => e.classList.remove('go')));

// 3. Light and dark button.
{
  const html = document.documentElement, btn = document.querySelector('.mode');
  const label = () => {
    const light = html.dataset.mode === 'light';
    btn.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
    btn.title = btn.getAttribute('aria-label');
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', light ? '#ffffff' : '#0e0f11');
  };
  const flip = () => {
    html.dataset.mode = html.dataset.mode === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('beginn-mode', html.dataset.mode); } catch {}
    label();
  };
  btn.addEventListener('click', () => {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return flip();
    html.classList.add('theming');
    document.startViewTransition(flip).finished.finally(() => html.classList.remove('theming'));
  });
  addEventListener('storage', label);
  addEventListener('pageshow', label);
  label();
}

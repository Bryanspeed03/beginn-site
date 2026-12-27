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

// 4. Instant tabs: fetch the next page and swap it in, so the browser never does a full load.
//    If anything goes wrong, the link just works the normal way.
if (window.fetch && window.DOMParser && history.pushState) {
  const pages = new Map();
  const local = a => a && a.origin === location.origin && a.pathname.endsWith('/') && !a.hash && !a.target;
  const get = path => {
    if (!pages.has(path)) pages.set(path, fetch(path).then(r => {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }).catch(err => { pages.delete(path); throw err; }));
    return pages.get(path);
  };
  const warm = path => get(path).catch(() => {});

  // Get pages ready before the click
  for (const type of ['pointerover', 'touchstart', 'focusin'])
    addEventListener(type, e => { const a = e.target.closest?.('a'); if (local(a)) warm(a.pathname); }, { passive: true });
  addEventListener('load', () => setTimeout(() =>
    document.querySelectorAll('.head nav a').forEach(a => a.pathname !== location.pathname && warm(a.pathname)), 600));

  history.scrollRestoration = 'manual';
  if (history.state?.y) scrollTo(0, history.state.y);
  let here = location.pathname, turn = 0, timer;
  const remember = () => history.replaceState({ y: scrollY }, '');
  addEventListener('scroll', () => { clearTimeout(timer); timer = setTimeout(remember, 120); }, { passive: true });

  async function go(path, y) {
    const mine = ++turn;
    let next;
    try { next = new DOMParser().parseFromString(await get(path), 'text/html'); } catch { location.href = path; return; }
    if (mine !== turn) return;                       // a newer click won
    if (!next.querySelector('main')) { location.href = path; return; }
    const from = here, html = document.documentElement;
    const swap = () => {
      for (const s of ['main', '.foot', '.head nav', '.brand']) document.querySelector(s).replaceWith(next.querySelector(s));
      document.body.dataset.s = next.body.dataset.s;
      document.title = next.title;
      for (const s of ['link[rel=canonical]', 'link[rel=icon][type]', 'meta[name=description]']) {
        const a = document.querySelector(s), b = next.querySelector(s);
        if (a && b) a.replaceWith(b);
      }
      html.classList.remove('opening');
      document.querySelector('.head').classList.remove('away');
      scrollTo(0, y);
      const h = document.querySelector('h1');        // tells screen readers the page changed
      h.tabIndex = -1; h.focus({ preventScroll: true });
      here = path;
    };
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return swap();
    const before = pair(document, path);
    let after = () => {};
    const t = document.startViewTransition(() => { before(); swap(); after = arrive(document, from); });
    t.finished.finally(() => after());
  }

  addEventListener('click', e => {
    const a = e.target.closest?.('a');
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !local(a)) return;
    e.preventDefault();
    if (a.pathname === location.pathname) return scrollTo({ top: 0, behavior: 'smooth' });
    clearTimeout(timer); remember();
    history.pushState({ y: 0 }, '', a.pathname);
    go(a.pathname, 0);
  });
  addEventListener('popstate', e => { clearTimeout(timer); go(location.pathname, e.state?.y || 0); });
}

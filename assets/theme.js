// Runs before the page draws, so a light-mode visitor never sees a dark flash.
// Dark is the default. The visitor's choice is saved in their own browser.
{
  const html = document.documentElement;
  const apply = () => {
    let m; try { m = localStorage.getItem('beginn-mode'); } catch {}
    html.dataset.mode = m === 'light' ? 'light' : 'dark';
  };
  apply();
  addEventListener('pageshow', e => e.persisted && apply());
  addEventListener('storage', apply);

  // The homepage opening plays once per visit, and only if home is where they landed.
  let seen = false;
  try { seen = sessionStorage.getItem('beginn-seen'); sessionStorage.setItem('beginn-seen', '1'); } catch { seen = true; }
  if (location.pathname !== '/') seen = true;
  if (!seen) {
    html.classList.add('opening');
    setTimeout(() => html.classList.remove('opening'), 2500);
  }
}

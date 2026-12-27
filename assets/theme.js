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

  // The homepage opening plays each time the homepage loads or is refreshed.
  // Clicking Home from another tab swaps the page in place, so it doesn't replay there.
  if (location.pathname === '/') {
    html.classList.add('opening');
    setTimeout(() => html.classList.remove('opening'), 2500);
  }
}

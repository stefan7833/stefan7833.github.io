// dugme "Ceo ekran", isto u svim igricama
{
  const b = document.getElementById('ceo');
  b.hidden = !document.fullscreenEnabled || matchMedia('(display-mode: fullscreen)').matches;
  b.addEventListener('click', () =>
    (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' })).catch(() => {}));
  document.addEventListener('fullscreenchange', () => { b.textContent = document.fullscreenElement ? 'Izađi' : 'Ceo ekran'; });
}

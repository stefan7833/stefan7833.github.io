// stvarna visina ekrana: na nekim telefonima CSS pogreši kad se uđe u ceo ekran
{
  const izmeri = () => document.documentElement.style.setProperty('--v', Math.floor(Math.min(innerHeight, visualViewport?.height || innerHeight)) + 'px');
  izmeri();
  addEventListener('resize', izmeri);
  visualViewport?.addEventListener('resize', izmeri);
  document.addEventListener('fullscreenchange', () => { izmeri(); setTimeout(izmeri, 300); setTimeout(izmeri, 1000); });
}
// dugme "Ceo ekran", isto u svim igricama
{
  const b = document.getElementById('ceo');
  b.hidden = !document.fullscreenEnabled || matchMedia('(display-mode: fullscreen)').matches;
  b.addEventListener('click', () =>
    (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' })).catch(() => {}));
  document.addEventListener('fullscreenchange', () => { b.textContent = document.fullscreenElement ? 'Izađi' : 'Ceo ekran'; });
}

// Ovaj fajl pokreće stranicu. Sadržaj se menja u folderu "sadrzaj":
// objave.js, galerija.js, preporuke.js, linkovi.js i preuzimanja.js
{
  const $ = id => document.getElementById(id);
  const dodaj = (gde, tag, tekst, klasa) => {
    const e = document.createElement(tag);
    if (tekst) e.textContent = tekst;
    if (klasa) e.className = klasa;
    gde.append(e);
    return e;
  };
  // ako u nekom fajlu ima greške, taj deo se samo sakrije, a ostatak sajta radi
  const popuni = (deo, stavke, nacrtaj) => {
    if (!stavke.length) $(deo).hidden = true;
    stavke.forEach(nacrtaj);
  };

  popuni('objave', typeof OBJAVE === 'undefined' ? [] : OBJAVE, o => {
    const a = dodaj($('lista'), 'article');
    if (o.slika) { const s = dodaj(a, 'img'); s.src = o.slika; s.alt = o.opisSlike || ''; }
    dodaj(a, 'p', o.datum, 'datum');
    dodaj(a, 'h3', o.naslov);
    for (const pasus of (o.tekst || '').trim().split(/\n\s*\n/)) dodaj(a, 'p', pasus);
  });

  popuni('preporuke', typeof PREPORUKE === 'undefined' ? [] : PREPORUKE, p => {
    const a = dodaj($('korice'), 'article');
    dodaj(a, 'p', p.vrsta);
    dodaj(a, 'h3', p.naslov);
    dodaj(a, 'p', p.zasto);
  });

  const red = (gde, naziv, opis, adresa, dugme) => {
    const a = dodaj(dodaj(gde, 'li'), 'a');
    a.href = adresa;
    dodaj(a, 'strong', naziv);
    dodaj(a, 'span', opis);
    dodaj(a, 'b', dugme);
    return a;
  };
  popuni('linkovi', typeof LINKOVI === 'undefined' ? [] : LINKOVI, l => {
    const a = red($('adrese'), l.naziv, l.opis, l.adresa, 'Otvori');
    a.target = '_blank';
    a.rel = 'noopener';
  });
  popuni('preuzimanja', typeof PREUZIMANJA === 'undefined' ? [] : PREUZIMANJA, f => {
    red($('fajlovi'), f.naziv, f.vrsta, f.fajl, 'Preuzmi').download = '';
  });

  // galerija
  const slike = typeof GALERIJA === 'undefined' ? [] : GALERIJA, prozor = $('uvecano');
  let koja = 0;
  const prikazi = i => {
    koja = (i + slike.length) % slike.length;
    prozor.querySelector('img').src = slike[koja].slika;
    prozor.querySelector('img').alt = slike[koja].opis || '';
    prozor.querySelector('p').textContent = slike[koja].opis || '';
  };
  popuni('galerija', slike, (g, i) => {
    const b = dodaj($('slike'), 'button'), s = dodaj(b, 'img');
    s.src = g.slika; s.alt = g.opis || 'Slika'; s.loading = 'lazy';
    b.addEventListener('click', () => { prikazi(i); prozor.showModal(); });
  });
  $('pre').addEventListener('click', () => prikazi(koja - 1));
  $('sled').addEventListener('click', () => prikazi(koja + 1));
  $('zatvori').addEventListener('click', () => prozor.close());
  prozor.addEventListener('click', e => { if (e.target === prozor) prozor.close(); });
  prozor.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') prikazi(koja - 1);
    if (e.key === 'ArrowRight') prikazi(koja + 1);
  });

  // meni se zatvara čim se nešto izabere, a sakriveni delovi nestaju iz njega
  for (const a of document.querySelectorAll('#meni a')) {
    a.hidden = document.querySelector(a.getAttribute('href')).hidden;
    a.addEventListener('click', () => { if ($('meni').matches(':popover-open')) $('meni').hidePopover(); });
  }

  // klik na sunce menja dan i noć
  $('sunce').addEventListener('click', () => {
    const koren = document.documentElement;
    const noc = koren.dataset.theme ? koren.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    koren.dataset.theme = noc ? 'light' : 'dark';
  });

  // kockica
  const TACKE = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const kocka = n => `<svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="18" fill="#e8432e"/>${TACKE[n].map(t => `<circle cx="${26 + t % 3 * 24}" cy="${26 + Math.floor(t / 3) * 24}" r="8.5" fill="#fff"/>`).join('')}</svg>`;
  const pokazi = b => { $('kockice').innerHTML = b.map(kocka).join(''); $('kockice').setAttribute('aria-label', 'Kockice: ' + b.join(' i ')); };
  const baci = koliko => {
    const b = Array.from({ length: koliko }, () => 1 + Math.floor(Math.random() * 6));
    pokazi(b);
    $('kockice').classList.remove('baca');
    void $('kockice').offsetWidth;
    $('kockice').classList.add('baca');
    $('zbir').textContent = koliko === 1 ? `Palo je ${b[0]}.` : `Palo je ${b[0]} i ${b[1]}, zbir ${b[0] + b[1]}.`;
  };
  pokazi([5, 6]);
  $('baci1').addEventListener('click', () => baci(1));
  $('baci2').addEventListener('click', () => baci(2));

  // odbrojavanje: bez izabranog datuma ide do Nove godine
  let datum = '';
  try { datum = localStorage.getItem('odbrojavanje') || ''; } catch {}
  $('datum').value = datum;
  const MESECI = ['januara', 'februara', 'marta', 'aprila', 'maja', 'juna', 'jula', 'avgusta', 'septembra', 'oktobra', 'novembra', 'decembra'];
  const oblik = (n, jedan, dva, pet) => n % 10 === 1 && n % 100 !== 11 ? jedan : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? dva : pet;
  const otkucaj = () => {
    const sada = new Date();
    const cilj = datum ? new Date(datum + 'T00:00') : new Date(sada.getFullYear() + 1, 0, 1);
    const s = Math.max(0, Math.floor((cilj - sada) / 1000));
    $('ostalo').innerHTML = [[oblik(Math.floor(s / 86400), 'dan', 'dana', 'dana'), Math.floor(s / 86400)], [oblik(Math.floor(s / 3600) % 24, 'sat', 'sata', 'sati'), Math.floor(s / 3600) % 24], ['min', Math.floor(s / 60) % 60], ['sek', s % 60]]
      .map(([ime, n]) => `<span><b>${n}</b>${ime}</span>`).join('');
    const ispis = `${cilj.getDate()}. ${MESECI[cilj.getMonth()]} ${cilj.getFullYear()}.`;
    $('do').textContent = !datum ? `do Nove ${cilj.getFullYear()}. godine` : s ? `do ${ispis}` : `${ispis}, taj dan je stigao.`;
  };
  $('datum').addEventListener('change', () => {
    datum = $('datum').value;
    try { localStorage.setItem('odbrojavanje', datum); } catch {}
    otkucaj();
  });
  otkucaj();
  setInterval(otkucaj, 1000);

  // ko odlučuje
  $('odluci').addEventListener('click', () => {
    const p = $('predlozi').value.split(/[,\n]/).map(x => x.trim()).filter(Boolean);
    $('odluka').textContent = p.length > 1 ? `Odlučeno: ${p[Math.floor(Math.random() * p.length)]}!` : 'Upiši bar dva predloga.';
  });

  // dugme "Dodaj na telefon": Chrome na Androidu sam javi kad je to moguće
  let ponuda;
  addEventListener('beforeinstallprompt', e => {
    if (!/Android/i.test(navigator.userAgent)) return;
    e.preventDefault();
    ponuda = e;
    $('instalacija').hidden = false;
  });
  $('dodaj').addEventListener('click', () => { ponuda?.prompt(); $('instalacija').hidden = true; });
  addEventListener('appinstalled', () => { $('instalacija').hidden = true; });
}

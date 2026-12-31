{
  const $ = id => document.getElementById(id);
  const sirinaNivoa = n => NIVOI[n - 1].b || 9;
  const TASTERI = ['LJ','NJ','E','R','T','Z','U','I','O','P','Š', 'A','S','D','F','G','H','J','K','L','Č','Ć', 'DŽ','C','V','B','N','M','Đ','Ž'];
  const naSlova = rec => rec.match(/LJ|NJ|DŽ|./g);   // LJ, NJ i DŽ idu u jedno polje

  /* ---------- pamćenje na uređaju ---------- */
  // gotovi: brojevi pređenih nivoa, slova: šta je upisano u koji nivo, zadnji: poslednji otvoren nivo
  let stanje = {};
  const ucitaj = () => {
    try { stanje = JSON.parse(localStorage.getItem('skandinavka')) || stanje; } catch {}
    stanje = { gotovi: [], slova: {}, zadnji: 1, ...stanje };
  };
  const sacuvaj = () => { try { localStorage.setItem('skandinavka', JSON.stringify(stanje)); } catch {} };

  /* ---------- izbor nivoa ---------- */
  const brojPolja = n => new Set(NIVOI[n - 1].w.flatMap(r => polja(r, sirinaNivoa(n)))).size;
  function polja([p, uspravno, , rec], sirina) { return naSlova(rec).map((_, i) => p + i * (uspravno ? sirina : 1)); }

  const prikaziIzbor = () => {
    ucitaj();
    const gotov = new Set(stanje.gotovi);
    $('predjeno').textContent = gotov.size === NIVOI.length ? 'Svaka čast, pređeni su svi nivoi!' : `Pređeno ${gotov.size} od ${NIVOI.length}.`;
    let sledeci = stanje.zadnji;
    for (let i = 0; i < NIVOI.length && gotov.has(sledeci); i++) sledeci = sledeci % NIVOI.length + 1;
    $('nastavi').href = '#' + sledeci;
    $('nastavi').textContent = `${stanje.slova[sledeci] ? 'Nastavi' : 'Igraj'} nivo ${sledeci}`;
    $('nivoi').innerHTML = NIVOI.map((_, i) => {
      const n = i + 1, upisano = Object.keys(stanje.slova[n] || {}).length;
      const velik = sirinaNivoa(n) > 9 ? ' velik' : '';
      if (gotov.has(n)) return `<a href="#${n}" class="gotov${velik}" aria-label="Nivo ${n}, pređen">${n}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m3 11 5 5 9-12"/></svg></a>`;
      return `<a href="#${n}" class="${velik}" aria-label="Nivo ${n}${upisano ? ', započet' : ''}">${n}${upisano ? `<i style="width:${Math.max(8, 100 * upisano / brojPolja(n))}%"></i>` : ''}</a>`;
    }).join('');
  };

  /* ---------- tabla ---------- */
  let nivo = 0, sirina = 9, reci, resenje, upis, celija, tu, rec, zadnjeUpisano, zavrsen;

  // strelica u prvom polju reči: opis je levo ili gore, a reč ide desno ili dole
  const STRELICE = {
    levo0: '<path class="vrh" d="M0 40 13 50 0 60z"/>',
    gore1: '<path class="vrh" d="M40 0 50 13 60 0z"/>',
    gore0: '<path d="M18 0v14h9"/><path class="vrh" d="M25 6 37 14 25 22z"/>',
    levo1: '<path d="M0 18h14v9"/><path class="vrh" d="M6 25 14 37 22 25z"/>',
  };
  // meke crtice, da se duga reč u malom polju prelomi na slogove
  const prelomi = t => t.replace(/[a-zčćžšđ]{6,}/gi, r => r.replace(/(?<=..)([aeiou])(?=(?:lj|nj|dž|[^aeiou])[aeiou].)/gi, '$1\u00ad'));

  const otvori = n => {
    ucitaj();
    nivo = n; sirina = sirinaNivoa(n); stanje.zadnji = n; sacuvaj();
    const { h, p: [sr, sk], s, w } = NIVOI[n - 1];
    const pocetakSlike = sr * sirina + sk;
    reci = w.map(r => ({ polja: polja(r, sirina), uspravno: !!r[1], opisPolje: r[2], opis: r[4], slova: naSlova(r[3]) }));
    resenje = {};
    for (const r of reci) r.polja.forEach((p, i) => { resenje[p] = r.slova[i]; });
    upis = { ...stanje.slova[n] };
    for (const p in upis) if (!(p in resenje)) delete upis[p];

    const strelice = {}, opisi = {};
    reci.forEach((r, i) => {
      const p = r.polja[0];
      const levo = r.opisPolje >= 0 ? r.opisPolje === p - 1 : !r.uspravno;
      strelice[p] = (strelice[p] || '') + STRELICE[(levo ? 'levo' : 'gore') + +r.uspravno];
      if (r.opisPolje >= 0) (opisi[r.opisPolje] ||= []).push(i);
    });
    // u duplom polju gornji opis vodi desno, donji dole
    const red = i => (reci[i].polja[0] === reci[i].opisPolje + 1 ? 0 : 2) + reci[i].uspravno;
    let html = '';
    for (let p = 0; p < h * sirina; p++) {
      const dr = Math.floor(p / sirina) - sr, dk = p % sirina - sk;
      const mesto = `style="grid-area:${Math.floor(p / sirina) + 1}/${p % sirina + 1}"`;
      if (p === pocetakSlike) html += `<div class="slika" data-rec="${reci.findIndex(r => r.opisPolje < 0)}" style="grid-area:${sr + 1}/${sk + 1}/span 3/span 3"><img src="slike/${s}.svg" alt="Slika koju treba pogoditi"></div>`;
      else if (dr >= 0 && dr < 3 && dk >= 0 && dk < 3) continue;
      else if (p in resenje) html += `<div class="slovo" data-p="${p}" ${mesto}><span></span>${strelice[p] ? `<svg viewBox="0 0 100 100" aria-hidden="true">${strelice[p]}</svg>` : ''}</div>`;
      else html += `<div class="polje" ${mesto}>${(opisi[p] || []).sort((a, b) => red(a) - red(b)).map(i => `<span data-rec="${i}">${prelomi(reci[i].opis)}</span>`).join('')}</div>`;
    }
    $('mreza').innerHTML = html;
    $('igra').style.setProperty('--redova', h);
    $('igra').style.setProperty('--kolona', sirina);
    $('igra').classList.toggle('siroka', sirina > 9);
    celija = {};
    for (const c of $('mreza').querySelectorAll('.slovo')) celija[c.dataset.p] = c;
    for (const p in resenje) ispisi(p);
    $('broj').textContent = 'Nivo ' + n;
    $('obrisi').textContent = 'Obriši sve';
    $('okvir').scrollTo(0, 0);
    zavrsen = false; zadnjeUpisano = null;
    const prva = reci.findIndex(r => r.polja.includes(Math.min(...Object.keys(resenje))));
    izaberiRec(prva, false);
    if (tacno()) kraj(false); else tastatura(true);
    uklopi();
  };

  const ispisi = p => {
    celija[p].firstChild.textContent = upis[p] || '';
    celija[p].classList.toggle('dvo', (upis[p] || '').length > 1);
    celija[p].classList.remove('greska');
  };

  // smanji slova u opisima koji ne staju u svoje polje
  const uklopi = () => {
    let svi = [...$('mreza').querySelectorAll('.polje span')];
    for (const o of svi) o.style.cssText = '';
    if (!svi.length || !svi[0].clientWidth) return;
    // prvo probaj da prelomiš dugu reč, pa tek onda smanjuj slova
    for (const o of svi.filter(o => o.scrollWidth > o.clientWidth + 1)) o.style.hyphens = 'manual';
    for (let v = parseFloat(getComputedStyle(svi[0]).fontSize); v > 5 && svi.length; v -= .5) {
      svi = svi.filter(o => o.scrollHeight > o.clientHeight + 1 || o.scrollWidth > o.clientWidth + 1);
      for (const o of svi) o.style.fontSize = v - .5 + 'px';
    }
  };

  /* ---------- kretanje ---------- */
  const recIz = (p, uspravno) => reci.findIndex(r => r.uspravno === uspravno && r.polja.includes(p));

  const oznaci = (pomeri = true) => {
    const r = reci[rec];
    for (const e of $('mreza').querySelectorAll('.rec,.tu')) e.classList.remove('rec', 'tu');
    if (zavrsen) return;
    for (const p of r.polja) celija[p].classList.add('rec');
    $('mreza').querySelector(`[data-rec="${rec}"]`).classList.add('rec');
    celija[tu].classList.add('tu');
    $('opis').textContent = `${r.opis} (${r.polja.length})`;
    if (pomeri) celija[tu].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  const izaberiRec = (i, pomeri) => {
    rec = i;
    tu = reci[i].polja.find(p => !upis[p]) ?? reci[i].polja[0];
    oznaci(pomeri);
  };
  const izaberiPolje = (p, uspravno = reci[rec].uspravno) => {
    let i = recIz(p, uspravno);
    if (i < 0) i = recIz(p, !uspravno);
    tu = p; rec = i;
    oznaci();
  };
  const korak = d => {
    const r = reci[rec], p = r.polja[r.polja.indexOf(tu) + d];
    if (p !== undefined) tu = p;
    oznaci();
  };

  $('mreza').addEventListener('click', e => {
    if (zavrsen) return;
    zadnjeUpisano = null;
    const o = e.target.closest('[data-rec]'), c = e.target.closest('[data-p]');
    if (o) izaberiRec(+o.dataset.rec);
    else if (c) izaberiPolje(+c.dataset.p, +c.dataset.p === tu ? !reci[rec].uspravno : undefined);
  });

  /* ---------- upisivanje ---------- */
  const tacno = () => Object.keys(resenje).every(p => upis[p] === resenje[p]);
  const pogresna = () => Object.keys(resenje).filter(p => upis[p] && upis[p] !== resenje[p]);
  const slova = n => { const j = n % 10, d = n % 100; return j === 1 && d !== 11 ? `${n} slovo nije tačno` : j > 1 && j < 5 && (d < 12 || d > 14) ? `${n} slova nisu tačna` : `${n} slova nije tačno`; };

  const zapamti = () => {
    if (Object.keys(upis).length) stanje.slova[nivo] = upis; else delete stanje.slova[nivo];
    sacuvaj();
  };
  const postavi = (p, s) => {
    if (s) upis[p] = s; else delete upis[p];
    ispisi(p); zapamti();
  };
  const posleUpisa = () => {
    if (tacno()) return kraj(true);
    if (Object.keys(resenje).every(p => upis[p])) $('opis').textContent = `Sve je popunjeno, ali ${slova(pogresna().length)}.`;
  };
  const upisi = s => {
    if (zavrsen) return;
    // sa obične tastature: L pa J daje LJ kad tu ide jedno polje
    const z = zadnjeUpisano;
    if (z !== null && upis[z] + s === resenje[z]) { postavi(z, resenje[z]); zadnjeUpisano = null; return posleUpisa(); }
    postavi(tu, s);
    zadnjeUpisano = tu;
    korak(1);
    posleUpisa();
  };
  const brisi = () => {
    if (zavrsen) return;
    zadnjeUpisano = null;
    if (!upis[tu]) korak(-1);
    postavi(tu, '');
    oznaci();
  };

  $('tastatura').innerHTML = TASTERI.map(t => `<button data-t="${t}">${t}</button>`).join('') + '<button class="brisi">Briši</button>';
  $('tastatura').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    zadnjeUpisano = null;
    if (b.dataset.t) { upisi(b.dataset.t); zadnjeUpisano = null; } else brisi();
  });
  addEventListener('keydown', e => {
    if (!nivo || zavrsen || e.ctrlKey || e.metaKey || e.altKey) return;
    const s = e.key.toUpperCase(), strelica = { ArrowLeft: [-1, false], ArrowRight: [1, false], ArrowUp: [-1, true], ArrowDown: [1, true] }[e.key];
    if (TASTERI.includes(s)) upisi(s);
    else if (e.key === 'Backspace') brisi();
    else if (strelica) {
      zadnjeUpisano = null;
      const [d, uspravno] = strelica;
      if (reci[rec].uspravno !== uspravno && recIz(tu, uspravno) >= 0) izaberiPolje(tu, uspravno);
      else for (let p = tu + d * (uspravno ? sirina : 1); p >= 0 && p < NIVOI[nivo - 1].h * sirina && (uspravno || Math.floor(p / sirina) === Math.floor(tu / sirina)); p += d * (uspravno ? sirina : 1))
        if (p in resenje) { izaberiPolje(p, uspravno); break; }
    } else return;
    e.preventDefault();
  });

  $('proveri').addEventListener('click', () => {
    const g = pogresna();
    for (const p of g) celija[p].classList.add('greska');
    $('opis').textContent = g.length ? `${slova(g.length)[0].toUpperCase() + slova(g.length).slice(1)}.` : Object.keys(upis).length ? 'Sve upisano je tačno.' : 'Još ništa nije upisano.';
  });
  $('otkrij').addEventListener('click', () => {
    zadnjeUpisano = null;
    if (upis[tu] === resenje[tu]) tu = reci[rec].polja.find(p => upis[p] !== resenje[p]) ?? tu;
    postavi(tu, resenje[tu]);
    korak(1);
    posleUpisa();
  });

  const isprazni = () => { upis = {}; zapamti(); otvori(nivo); };
  $('obrisi').addEventListener('click', () => {
    if ($('obrisi').textContent === 'Obriši sve') $('obrisi').textContent = 'Sigurno? Dodirni još jednom';
    else isprazni();
  });
  $('ponovo').addEventListener('click', isprazni);

  /* ---------- kraj nivoa ---------- */
  const tastatura = da => {
    $('tastatura').hidden = $('proveri').hidden = $('otkrij').hidden = $('obrisi').hidden = !da;
    $('kraj').hidden = da;
  };
  const kraj = sad => {
    zavrsen = true;
    if (!stanje.gotovi.includes(nivo)) stanje.gotovi.push(nivo);
    zapamti();
    oznaci();
    tastatura(false);
    $('opis').textContent = sad ? `Bravo! Nivo ${nivo} je pređen.` : `Nivo ${nivo} je već pređen.`;
    $('sledeci').hidden = nivo === NIVOI.length;
    $('sledeci').href = '#' + (nivo + 1);
  };
  // sledeći nivo zamenjuje ovaj u istoriji, pa "nazad" na telefonu uvek vodi na izbor nivoa
  $('sledeci').addEventListener('click', e => { e.preventDefault(); location.replace($('sledeci').href); });

  /* ---------- prelazak između izbora i nivoa ---------- */
  const prikazi = () => {
    const n = +location.hash.slice(1);
    nivo = Number.isInteger(n) && n >= 1 && n <= NIVOI.length ? n : 0;
    $('izbor').hidden = !!nivo;
    $('igra').hidden = !nivo;
    document.title = nivo ? `Skandinavka, nivo ${nivo}` : 'Skandinavka';
    if (nivo) otvori(nivo); else prikaziIzbor();
  };
  addEventListener('hashchange', prikazi);
  addEventListener('resize', () => nivo && uklopi());
  document.fonts.ready.then(() => nivo && uklopi());
  document.fonts.addEventListener('loadingdone', () => nivo && uklopi());
  prikazi();
}

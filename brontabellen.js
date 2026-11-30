/* ====================================================================
   BRONTABELLEN — tabellen van MensCentraal en de PDC
   De inhoud staat in twee losse bestanden in de map bronnen/. Die
   worden pas ingelezen als je dit tabblad opent. Wil je de tabellen
   bijwerken, vervang dan alleen dat bestand.
   Opbouw van de pagina blijft gelijk aan de originele bestanden:
   zijbalk met zoeken en inhoud, rechts alle tabellen onder elkaar.
   ==================================================================== */
(function () {
  const view = document.getElementById('view-brontabellen');
  if (!view) return;

  const BRONNEN = {
    mc:  { bestand: 'bronnen/mc-tabellen.html' },
    pdc: { bestand: 'bronnen/pdc-tabellen.html' },
  };
  const $ = id => document.getElementById(id);
  const kies = $('btKies'), wrap = $('btWrap'), inhoud = $('btInhoud'), lijst = $('btLijst');
  const q = $('btQ'), qx = $('btQx'), qs = $('btQs'), none = $('btNone');
  let bron = null, geladen = null, timer = null, eerste = null;
  let secs = [], links = [];
  const orig = new Map();

  /* ---------- Inlezen ---------- */
  // Alle id's krijgen een voorvoegsel per bron (mc- of pdc-), zodat
  // tabellen die in beide bestanden staan (PdcOrder) niet botsen en een
  // link als #pdc-pdc-orders altijd naar de goede bron wijst.
  function voorvoegsel(root, pre) {
    root.querySelectorAll('[id]').forEach(el => {
      if (!el.id.startsWith(pre)) el.id = pre + el.id;
    });
    root.querySelectorAll('a[href^="#"]').forEach(a => {
      const doel = a.getAttribute('href').slice(1);
      if (!doel.startsWith(pre)) a.setAttribute('href', '#' + pre + doel);
    });
  }
  // Lange tabelnamen in de zijbalk alleen afbreken na _ of vóór een hoofdletter
  function afbreekpunten(a) {
    const f = document.createDocumentFragment();
    a.textContent.split(/(?<=_)|(?<=[a-z])(?=[A-Z])/).forEach((p, i) => {
      if (i) f.appendChild(document.createElement('wbr'));
      f.appendChild(document.createTextNode(p));
    });
    a.textContent = '';
    a.appendChild(f);
  }
  function verwerk(sleutel, html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const nav = doc.querySelector('aside nav'), main = doc.querySelector('main');
    if (!nav || !main) throw new Error('Onverwachte opbouw in ' + BRONNEN[sleutel].bestand);
    main.querySelectorAll('#none').forEach(el => el.remove());
    const pre = sleutel + '-';
    voorvoegsel(nav, pre);
    voorvoegsel(main, pre);
    nav.querySelectorAll('li a').forEach(afbreekpunten);
    // Lange waardenlijsten in twee kolommen, zodat een regel niet een halve pagina hoog wordt
    main.querySelectorAll('td ul').forEach(ul => { if (ul.children.length > 6) ul.classList.add('bt-lang'); });
    $('btNav-' + sleutel).innerHTML = nav.outerHTML;
    $('btSys-' + sleutel).innerHTML = main.innerHTML;
    const n = $('btSys-' + sleutel).querySelectorAll('section.tbl').length;
    view.querySelectorAll('[data-telling="' + sleutel + '"]').forEach(el => { el.textContent = '(' + n + ' tabellen)'; });
  }
  function laad() {
    if (!geladen) {
      const basis = (typeof BASE_PATH === 'string' ? BASE_PATH : '') + '/';
      geladen = Promise.all(Object.keys(BRONNEN).map(k =>
        fetch(basis + BRONNEN[k].bestand)
          .then(r => { if (!r.ok) throw new Error(BRONNEN[k].bestand + ' kon niet geladen worden (' + r.status + ')'); return r.text(); })
          .then(html => verwerk(k, html))
      )).then(klaarzetten).catch(err => {
        geladen = null;
        console.error(err);
        kies.insertAdjacentHTML('beforeend', '<p class="bt-fout">De tabellen konden niet geladen worden. Herlaad de pagina om het opnieuw te proberen.</p>');
      });
    }
    return geladen;
  }

  /* ---------- Zoeken (zelfde werking als de originele bestanden) ---------- */
  function klaarzetten() {
    secs = [...view.querySelectorAll('section.tbl')];
    links = [...view.querySelectorAll('.bt-lijst nav a')];
    secs.forEach(s => {
      bewaar(s.querySelector('h3'));
      s.querySelectorAll('tbody tr').forEach(r => [...r.cells].forEach(bewaar));
    });
    links.forEach(bewaar);
    try {
      const io = new IntersectionObserver(es => {
        es.forEach(e => {
          if (e.isIntersecting) links.forEach(l => l.classList.toggle('on', l.getAttribute('href') === '#' + e.target.id));
        });
      }, { root: inhoud, rootMargin: '0px 0px -75% 0px' });
      secs.forEach(s => io.observe(s));
    } catch (e) {}
  }
  function bewaar(el) { if (el && !orig.has(el)) orig.set(el, el.innerHTML); }
  const herstel = () => orig.forEach((h, el) => { el.innerHTML = h; });
  const escRe = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function markeer(el, re) {
    if (!el) return;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => {
      const txt = n.nodeValue;
      re.lastIndex = 0;
      if (!re.test(txt)) return;
      re.lastIndex = 0;
      const f = document.createDocumentFragment();
      let i = 0, m;
      while ((m = re.exec(txt))) {
        if (!m[0].length) { re.lastIndex++; continue; }
        f.append(txt.slice(i, m.index));
        const k = document.createElement('mark');
        k.textContent = m[0];
        f.append(k);
        i = m.index + m[0].length;
      }
      f.append(txt.slice(i));
      n.replaceWith(f);
    });
  }
  const scope = () => view.querySelector('input[name=btScope]:checked').value;
  function zoek() {
    const raw = q.value.trim().toLowerCase();
    const terms = raw.split(/\s+/).filter(Boolean);
    const sc = scope();
    herstel();
    qx.style.display = raw ? 'block' : 'none';
    view.classList.toggle('bt-zoekt', terms.length > 0);
    eerste = null;
    let nT = 0, nR = 0;
    const re = terms.length ? new RegExp(terms.map(escRe).sort((a, b) => b.length - a.length).join('|'), 'gi') : null;
    const alle = txt => terms.every(t => txt.includes(t));
    secs.forEach(s => {
      if (s.closest('[hidden]')) return; // alleen in de gekozen bron
      const titel = s.querySelector('h3').textContent.toLowerCase();
      let hits = 0;
      const naamHit = terms.length > 0 && sc !== 'col' && alle(titel);
      s.querySelectorAll('tbody tr').forEach(r => {
        let m = true;
        if (terms.length) {
          if (sc === 'tbl') m = naamHit;
          else if (sc === 'col') m = alle(r.cells[0].textContent.toLowerCase());
          else m = naamHit || alle(r.textContent.toLowerCase());
        }
        r.style.display = m ? '' : 'none';
        if (m && terms.length) {
          hits++;
          if (sc !== 'tbl') {
            markeer(r.cells[0], re);
            if (sc === 'all') markeer(r.cells[2], re);
          }
        }
      });
      const zichtbaar = !terms.length || naamHit || hits > 0;
      s.style.display = zichtbaar ? '' : 'none';
      const a = links.find(l => l.getAttribute('href') === '#' + s.id);
      if (a) {
        a.parentElement.style.display = zichtbaar ? '' : 'none';
        if (zichtbaar && terms.length) {
          if (naamHit) { markeer(a, re); markeer(s.querySelector('h3'), re); }
          const n = document.createElement('span');
          n.className = 'n';
          n.textContent = hits;
          a.append(n);
        }
      }
      if (zichtbaar) { nT++; nR += hits; if (!eerste && terms.length) eerste = s; }
    });
    view.querySelectorAll('.group').forEach(g => {
      g.style.display = [...g.querySelectorAll('section.tbl')].some(s => s.style.display !== 'none') ? '' : 'none';
    });
    // Groepskoppen in de zijbalk zonder resultaat verbergen
    view.querySelectorAll('.bt-lijst .grp').forEach(p => {
      const ul = p.nextElementSibling;
      p.style.display = ul && [...ul.children].some(li => li.style.display !== 'none') ? '' : 'none';
    });
    none.style.display = nT ? 'none' : 'block';
    qs.textContent = !terms.length ? '' : nT
      ? `${nR} ${nR === 1 ? 'kolom' : 'kolommen'} in ${nT} ${nT === 1 ? 'tabel' : 'tabellen'}`
      : 'Niets gevonden';
  }

  /* ---------- Bron kiezen ---------- */
  function toon(sleutel) {
    bron = sleutel;
    kies.hidden = true;
    wrap.hidden = false;
    Object.keys(BRONNEN).forEach(k => {
      $('btSys-' + k).hidden = k !== sleutel;
      $('btNav-' + k).hidden = k !== sleutel;
    });
    view.querySelector('input[name=btBron][value=' + sleutel + ']').checked = true;
    q.value = '';
    zoek();
    inhoud.scrollTop = 0;
    lijst.scrollTop = 0;
    try { sessionStorage.setItem('brontabellen:bron', sleutel); } catch (e) {}
  }
  // Een link als #pdc-pdc-orders of #mc-zaakoverzicht opent meteen de goede bron
  function volgHash() {
    const h = decodeURIComponent(location.hash.slice(1));
    const sleutel = Object.keys(BRONNEN).find(k => h.startsWith(k + '-'));
    if (!sleutel) return false;
    const doel = document.getElementById(h);
    if (!doel) return false;
    if (bron !== sleutel) toon(sleutel);
    doel.scrollIntoView({ block: 'start' });
    const link = lijst.querySelector('a[href="#' + CSS.escape(h) + '"]');
    if (link) link.scrollIntoView({ block: 'nearest' });
    return true;
  }

  window.openBrontabellen = function () {
    laad().then(() => {
      if (volgHash()) return;
      if (bron) return;
      let bewaard = null;
      try { bewaard = sessionStorage.getItem('brontabellen:bron'); } catch (e) {}
      if (BRONNEN[bewaard]) toon(bewaard);
    });
  };

  view.querySelectorAll('.bt-optie').forEach(b => b.addEventListener('click', () => laad().then(() => toon(b.dataset.bron))));
  view.querySelectorAll('input[name=btBron]').forEach(r => r.addEventListener('change', () => toon(r.value)));
  view.querySelectorAll('input[name=btScope]').forEach(r => r.addEventListener('change', zoek));
  q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(zoek, 120); });
  q.addEventListener('keydown', e => {
    if (e.key === 'Escape') { q.value = ''; zoek(); }
    if (e.key === 'Enter' && eerste) {
      e.preventDefault();
      view.querySelectorAll('mark.cur').forEach(x => x.classList.remove('cur'));
      const m = eerste.querySelector('mark');
      if (m) m.classList.add('cur');
      eerste.scrollIntoView({ block: 'start' });
    }
  });
  qx.addEventListener('click', () => { q.value = ''; zoek(); q.focus(); });
  document.addEventListener('keydown', e => {
    if (typeof activeMainTab !== 'undefined' && activeMainTab !== 'brontabellen') return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (e.key === '/' && !wrap.hidden && !/input|textarea|select/i.test(tag)) { e.preventDefault(); q.focus(); q.select(); }
  });
  window.addEventListener('hashchange', () => {
    if (typeof activeMainTab === 'undefined' || activeMainTab === 'brontabellen') volgHash();
  });

  // app.js opent het tabblad al bij het laden van de pagina (bijv. na een
  // refresh op /brontabellen), voordat dit bestand bestond: dan hier inhalen.
  if (typeof activeMainTab !== 'undefined' && activeMainTab === 'brontabellen') window.openBrontabellen();
})();

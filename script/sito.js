/* ════════════════════════════════════════════════════════════════
   GANG UNIT · NOW V4 — funzionamento del sito
   (testi da cambiare: impostazioni.js, bandi.js, esami.js)
   ════════════════════════════════════════════════════════════════ */
(() => {
  'use strict';
  /* ═════════════ PROTEZIONI CONTRO LA COPIA ═════════════ */
  // il sito funziona solo all'indirizzo ufficiale (o aperto dal PC per le prove)
  const DOMINI = ['lspd-now.github.io', 'localhost', '127.0.0.1'];
  if (location.protocol !== 'file:' && !DOMINI.includes(location.hostname)) {
    document.documentElement.innerHTML = '<head><meta charset="utf-8"><title>Copia non autorizzata</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#05070f;color:#e8edf8;font:600 18px system-ui,sans-serif;text-align:center;padding:20px"><div><h1 style="color:#ff4d5e;font-size:40px;margin:0 0 10px">Copia non autorizzata</h1><p>Questo sito appartiene al Los Santos Police Department · NOW V4.<br>Il sito ufficiale è <a style="color:#8db8ff" href="https://lspd-now.github.io/">lspd-now.github.io</a></p></div></body>';
    throw new Error('Copia non autorizzata');
  }
  // non si apre dentro altri siti
  if (window.top !== window.self) { try { window.top.location.replace(window.self.location.href); } catch { document.documentElement.innerHTML = ''; } }
  const inCampo = el => !!(el && el.closest && el.closest('input, textarea, select, [contenteditable="true"]'));
  document.addEventListener('contextmenu', e => { if (!inCampo(e.target)) e.preventDefault(); });
  document.addEventListener('dragstart', e => { if (!inCampo(e.target)) e.preventDefault(); });
  document.addEventListener('copy', e => { if (!inCampo(document.activeElement)) e.preventDefault(); });
  document.addEventListener('cut', e => { if (!inCampo(document.activeElement)) e.preventDefault(); });
  window.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase(), c = e.ctrlKey || e.metaKey;
    const vietato = k === 'f12' || (c && e.shiftKey && ['i', 'j', 'c', 'k'].includes(k)) || (c && ['u', 's', 'p'].includes(k)) || (c && ['c', 'x', 'a'].includes(k) && !inCampo(document.activeElement));
    if (vietato) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  try { console.log('%cFermati!', 'color:#ff4d5e;font:900 44px sans-serif'); console.log('%cQuesto sito appartiene al Los Santos Police Department · NOW V4. Copiarlo, modificarlo o ripubblicarlo non è consentito.', 'font:600 15px sans-serif'); } catch {}
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  const RIDOTTO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CFG = Object.assign({ indirizzoSito: '', invitoDiscord: '', webhookCandidature: '', webhookEsami: '', webhookVerifiche: '', inviaEsamiCapitolo: false, menzioneCandidature: '', menzioneEsami: '', supabaseUrl: '', supabaseChiave: '', prefissoArchivio: '', altoComando: [] }, window.GU_IMPOSTAZIONI || {});
  let BANDI = window.GU_BANDI || [];
  // tabelle dell'archivio: stesso progetto Supabase della LSPD, ma tabelle separate con prefisso
  const T = n => (CFG.prefissoArchivio || '') + n;
  const BUCKET = (CFG.prefissoArchivio ? CFG.prefissoArchivio.replace(/_$/, '-') : '') + 'verifiche';
  // Copertine dei bandi caricate dall'Area Comando (bucket Supabase «lspd-bandi»).
  const BUCKET_COPERTINE = (CFG.prefissoArchivio ? CFG.prefissoArchivio.replace(/_$/, '-') : '') + 'bandi';
  // Immagini del manuale operativo pubblicate dall'Area Comando (bucket «lspd-manuale»).
  const BUCKET_MANUALE = (CFG.prefissoArchivio ? CFG.prefissoArchivio.replace(/_$/, '-') : '') + 'manuale';
  const ESAMI = window.GU_ESAMI || { capitoli: [], finale: null, sogliaCapitolo: .7 };
  const escT = s => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const dataIt = d => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  const oraIt = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const mmss = s => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
  const mescola = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const firma = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(-6); };
  const tronca = (s, n = 1000) => { s = String(s || '').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : (s || '—'); };
  const sitoURL = () => { let u = CFG.indirizzoSito || (/^https?:/.test(location.href) ? location.href.split('#')[0] : ''); if (u && !u.endsWith('/') && !/\.html?$/.test(u)) u += '/'; return u.replace(/index\.html?$/, ''); };
  const SALTA = { behavior: 'instant' };

  let tt;
  function toast(m, tipo = '') { const t = $('#toast'); t.textContent = m; t.className = 'toast vis ' + tipo; clearTimeout(tt); tt = setTimeout(() => { t.className = 'toast ' + tipo; }, 3000); }
  async function copia(testo) {
    try { await navigator.clipboard.writeText(testo); return true; }
    catch { const ta = document.createElement('textarea'); ta.value = testo; ta.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} ta.remove(); return ok; }
  }
  function chiedi(t, p, si = 'Conferma', no = 'Annulla') {
    const d = $('#dialogo');
    if (!d.showModal) return Promise.resolve(confirm(t + '\n\n' + p));
    $('#dg-t').textContent = t; $('#dg-p').textContent = p; $('#dg-si').textContent = si; $('#dg-no').textContent = no;
    return new Promise(res => { d.returnValue = ''; d.addEventListener('close', () => res(d.returnValue === 'si'), { once: true }); d.showModal(); });
  }

  // Sfumature SVG condivise (fuori dalle viste nascoste, così si vedono ovunque)
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="go" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#f2b938"/><stop offset="1" stop-color="#a8700f"/></linearGradient>
    <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c9d1de"/><stop offset="1" stop-color="#6d7a91"/></linearGradient>
    <linearGradient id="g-anello" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b82f6"/><stop offset=".55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ff4d5e"/></linearGradient>
  </defs></svg>`);

  /* ═════════════ GERARCHIA ILLUSTRATA ═════════════ */
  const ORO = 'url(#go)';
  // Striscia (chevron): parte dall'alto «t» ed è alta «h» unità sul viewBox 54×54.
  const chev = (t, h = 12, f = ORO) => `<path d="M6 ${+(t + h * .63).toFixed(1)}L27 ${t}L48 ${+(t + h * .63).toFixed(1)}V${+(t + h).toFixed(1)}L27 ${+(t + h * .44).toFixed(1)}L6 ${+(t + h).toFixed(1)}Z" fill="${f}" stroke="#2a1a03" stroke-width="1"/>`;
  // «Patch» sotto le strisce dei sottufficiali: archetto alto 9,4 unità.
  const rock = t => `<path d="M7 ${t}Q27 ${t + 6} 47 ${t}V${+(t + 3.4).toFixed(1)}Q27 ${t + 9.4} 7 ${+(t + 3.4).toFixed(1)}Z" fill="${ORO}" stroke="#2a1a03" stroke-width="1"/>`;
  // Archetto più basso: il Sergente II ne porta due.
  const rock2 = t => `<path d="M7 ${t}Q27 ${t + 4.8} 47 ${t}V${+(t + 2.6).toFixed(1)}Q27 ${t + 7.4} 7 ${+(t + 2.6).toFixed(1)}Z" fill="${ORO}" stroke="#2a1a03" stroke-width="1"/>`;
  const barra = x => `<rect x="${x}" y="9" width="9" height="36" rx="2" fill="url(#ga)" stroke="#2a3550" stroke-width="1"/>`;
  const stella = (cx, cy, r) => { let p = ''; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .42 : r; p += `${k ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`; } return `<path d="${p}Z" fill="${ORO}" stroke="#2a1a03" stroke-width="1"/>`; };
  const INS = {
    'Capo della Polizia': stella(17, 15, 9.5) + stella(37, 15, 9.5) + stella(17, 37, 9.5) + stella(37, 37, 9.5),
    'Vice Capo della Polizia': stella(27, 14, 10) + stella(14, 37, 10) + stella(40, 37, 10),
    'Comandante': stella(15, 27, 12) + stella(39, 27, 12),
    'Capitano': barra(15) + barra(30),
    'Tenente': barra(22.5),
    'Sergente II': chev(1, 9.5) + chev(12, 9.5) + chev(23, 9.5) + rock(34.5) + rock2(44),
    'Sergente I': chev(2, 10.5) + chev(14, 10.5) + chev(26, 10.5) + rock(38),
    'Agente Coordinatore': chev(3, 11) + chev(16.5, 11) + chev(30, 11) + stella(27, 47, 5.5),
    'Agente III': chev(6.5, 12) + chev(21, 12) + chev(35.5, 12),
    'Agente II': chev(13, 12) + chev(29, 12),
    'Agente I': chev(21, 12),
    'Recluta': `<path d="M7 28L27 16L47 28V34L27 22L7 34Z" fill="none" stroke="#f2b938" stroke-width="2" stroke-dasharray="3 2"/>`,
  };
  const FASCE = [
    ['Alto Comando', 'Decisioni strategiche e organizzazione', [['Capo della Polizia', 'CDP', 'Vertice del Dipartimento: decisioni strategiche e organizzazione interna.'], ['Vice Capo della Polizia', 'VCP', 'Affianca e sostituisce il Capo nella guida del Dipartimento.'], ['Comandante', 'CMD', 'Garantisce il corretto funzionamento dell\'intero corpo.']]],
    ['Ufficiali', 'Coordinamento delle operazioni', [['Capitano', 'CPT', 'Coordina le operazioni sul campo e supervisiona gli agenti.'], ['Tenente', 'TEN', 'Assicura che gli ordini impartiti dal Comando vengano eseguiti e supervisiona gli operatori.']]],
    ['Sottufficiali', 'Supervisione della truppa', [['Sergente II', 'SG2', 'Supervisiona la truppa e coordina gli agenti sul campo.'], ['Sergente I', 'SG1', 'Garantisce il rispetto delle procedure durante le operazioni.']]],
    ['Truppa', 'Il personale in prima linea', [['Agente Coordinatore', 'III+1', 'Coordina le chiamate e indica alle ADAM dove convergere.'], ['Agente III', 'AG3', 'Agente esperto: pattugliamenti, controlli, arresti e interventi.'], ['Agente II', 'AG2', 'Agente operativo; può partecipare al bando S.W.A.T.'], ['Agente I', 'AG1', 'Agente operativo; può affiancare le Reclute in pattuglia.']]],
    ['Accademia', 'Formazione con le Risorse Umane', [['Recluta', 'REC', 'In formazione: mai in pattuglia senza affiancamento.']]],
  ];
  const svgGrado = n => `<svg viewBox="0 0 54 54" aria-hidden="true">${INS[n]}</svg>`;
  const disegnaPiramide = (radice) => {
    const p = radice || $('#piramide'); if (!p) return;
    p.innerHTML = FASCE.map(([n, d, g]) => `<div class="fascia-g"><h4>${n}<span>${d}</span></h4><div class="gradi">${g.map(([nome, sig, f]) => `<div class="grado">${svgGrado(nome)}<div><b>${nome}</b><code>${sig}</code><p>${f}</p></div></div>`).join('')}</div></div>`).join('');
  };
  disegnaPiramide();

  /* ═════════════ CODICI RADIO ═════════════ */
  const CODICI = [
    ['10-0', 'Crash', 'stato'], ['10-2', 'Standby / in attesa', 'stato'], ['10-3', 'Silenzio radio', 'stato'], ['10-4', 'Ricevuto', 'stato'], ['10-5', 'Ripetere', 'stato'],
    ['10-6', 'Agente occupato', 'stato'], ['10-7', 'Fuori servizio', 'stato'], ['10-8', 'Entrata in servizio', 'stato'], ['10-20', 'Posizione pattuglia', 'stato'], ['10-22', 'Annullamento intervento', 'stato'],
    ['10-44', 'Rientro in centrale', 'stato'], ['10-50', 'Pattugliamento cittadino', 'stato'], ['10-71', 'Briefing dipartimentale', 'stato'],
    ['10-25', 'Soggetto a terra', 'intervento'], ['10-27', 'Richiesta supporto per trasporto sospettato in custodia', 'intervento'], ['10-28', 'Sospettato in custodia', 'intervento'],
    ['10-30', 'Furto di veicolo', 'intervento'], ['10-35', 'Furto in abitazione', 'intervento'], ['10-36', 'Spaccio', 'intervento'], ['10-55', 'Fermo stradale', 'intervento'],
    ['10-59', 'Controllo attività', 'intervento'], ['10-60', 'Pattuglia di supporto', 'intervento'], ['10-75', 'Richiesta unità medica', 'intervento'], ['653M', 'Il soggetto ha utilizzato un dispositivo elettronico', 'intervento'],
    ['10-10', 'Shotfire: spari sugli operatori', 'emergenza'], ['10-80', 'Inseguimento in corso', 'emergenza'], ['10-99', 'Rapina a mano armata', 'emergenza'], ['10-100', 'Agente a terra', 'emergenza'],
  ];
  const NOMI_T = { stato: 'Stato', intervento: 'Intervento', emergenza: 'Emergenza', gang: 'Altro' };
  const righeRadio = CODICI.map(([c, s, t]) => `<tr data-t="${t}"><td class="cod">${c}</td><td>${s}</td><td><span class="pill ${t}">${NOMI_T[t]}</span></td></tr>`).join('');
  const disegnaRadio = (radice) => {
    if (!radice) { const a = $('#radio tbody'), b = $('#s-radio tbody'); if (a) a.innerHTML = righeRadio; if (b) b.innerHTML = righeRadio; return; }
    const t = radice.querySelector('table tbody'); if (t) t.innerHTML = righeRadio;
  };
  disegnaRadio();
  // blocco «TEN codes» completo (filtri + tabelle), riusato quando il manuale arriva dal database
  const BLOCCO_CODICI = (() => {
    const art = $('#art-5-1'); if (!art) return '';
    const copia = art.cloneNode(true);
    copia.querySelectorAll('.leggi,.anc,.cap-esame').forEach(x => x.remove());
    const h = copia.querySelector('h3'); if (h) h.remove();
    return copia.innerHTML.trim();
  })();
  const radioRadice = el => el.closest('.art, .riquadro');
  function filtraRadio(root) {
    if (!root) return;
    const f = root.dataset.f || 'tutti', v = ($('.radio-ctl input', root)?.value || '').trim().toLowerCase();
    $$('tbody tr', root).forEach(tr => { tr.style.display = (f === 'tutti' || tr.dataset.t === f) && (!v || tr.textContent.toLowerCase().includes(v)) ? '' : 'none'; });
    $$('.filtro', root).forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f));
  }

  /* ═════════════ ARTICOLI: ancore, «letto», verifiche di capitolo ═════════════ */
  let ARTS = [];
  let originali = new Map();
  let tm;
  const q = $('#q'), esito = $('#esito');

  function avviaManuale() {
    ARTS = $$('#contenuto .art');
    for (const art of ARTS) {
      if (!$('.anc', art)) {
        const anc = document.createElement('a'); anc.className = 'anc'; anc.href = '#' + art.id; anc.textContent = '# link';
        const h3 = $('h3', art); if (h3) h3.appendChild(anc);
      }
      if (!$('.leggi', art)) {
        const d = document.createElement('div'); d.className = 'leggi'; d.innerHTML = '<button type="button">Segna come letto</button>'; art.appendChild(d);
      }
      art.classList.add('rivela');
    }
    for (const c of ESAMI.capitoli) {
      const sez = document.getElementById(c.id); if (!sez || $('.cap-esame', sez)) continue;
      sez.insertAdjacentHTML('beforeend', `<a class="cap-esame rivela" href="#esame-${c.id}" data-esame="${c.id}"><span class="ce-i">🎯</span><span><b>Verifica del capitolo ${c.n}</b><small>${Math.min(c.domande, c.totale ?? c.banca.length)} domande · ${c.minuti} minuti · soglia ${Math.round(ESAMI.sogliaCapitolo * 100)}%</small></span><span class="ce-v">Inizia →</span></a>`);
    }
    costruisciIndice();
    originali = new Map(ARTS.map(a => [a, a.innerHTML]));
    aggiornaLetti();
  }

  /* ═════════════ INDICE ═════════════ */
  const toc = $('#toc'), indice = $('#indice'), ib = $('#indice-btn');
  const chiudiIndice = () => { indice.classList.remove('aperto'); ib.setAttribute('aria-expanded', 'false'); };
  ib.addEventListener('click', e => { e.stopPropagation(); const o = indice.classList.toggle('aperto'); ib.setAttribute('aria-expanded', o); });
  toc.addEventListener('click', e => { if (e.target.closest('a')) chiudiIndice(); });
  document.addEventListener('click', e => { if (indice.classList.contains('aperto') && !e.target.closest('#indice')) chiudiIndice(); });
  function costruisciIndice() {
    toc.innerHTML = '';
    for (const cap of $$('#contenuto .capitolo')) {
      const li = document.createElement('li');
      li.innerHTML = `<a href="#${cap.id}"><span class="r">${esc(cap.dataset.r || '')}</span>${esc(cap.dataset.t || '')}</a><div class="bar"><i data-cap="${cap.id}"></i></div><ol></ol>`;
      for (const art of $$('.art', cap)) {
        const ref = ($('.ref', art)?.textContent || '').replace('ART. ', '');
        $('ol', li).insertAdjacentHTML('beforeend', `<li><a href="#${art.id}" data-art="${art.id}"><span class="r">${esc(ref)}</span>${esc(art.dataset.t || '')}</a></li>`);
      }
      toc.appendChild(li);
    }
    toc.insertAdjacentHTML('beforeend', `<li><a href="#esami"><span class="r">★</span>Centro esami</a></li>`);
  }

  /* ═════════════ LETTURA ═════════════ */
  const letti = new Set(LS.get('gu-letti', []));
  function aggiornaLetti() {
    for (const art of ARTS) {
      const ok = letti.has(art.id); art.classList.toggle('letto', ok);
      const b = $('.leggi button', art); if (b) b.textContent = ok ? '✓ Letto' : 'Segna come letto';
      const a = $(`#toc a[data-art="${art.id}"]`); if (a) a.classList.toggle('fatto', ok);
    }
    for (const cap of $$('#contenuto .capitolo')) {
      const a = $$('.art', cap), n = a.filter(x => letti.has(x.id)).length, tot = a.length || 1;
      const i = $(`#toc i[data-cap="${cap.id}"]`); if (i) i.style.width = (n / tot * 100) + '%';
      const card = $(`.cap-a[data-cap="${cap.id}"]`);
      if (card) {
        let ev = null; try { ev = esiti()[cap.id]; } catch { ev = null; }
        const st = $('.stato', card);
        $('.n-art', card).textContent = `${a.length} ${a.length === 1 ? 'articolo' : 'articoli'}`;
        $('.barretta i', card).style.width = (n / tot * 100) + '%';
        st.textContent = n === a.length ? '✓ letto' + (ev ? ` · verifica ${ev.best}%` : '') : n ? `${n}/${a.length} letti` : (ev ? `verifica ${ev.best}%` : 'da leggere');
        st.classList.toggle('ok', n === a.length);
      }
    }
    const n = ARTS.filter(a => letti.has(a.id)).length, p = ARTS.length ? n / ARTS.length : 0;
    const ln = $('#letti-n'); if (ln) ln.textContent = n;
    const lt = $('#letti-t'); if (lt) lt.textContent = `di ${ARTS.length} articoli letti`;
    const a1 = $('#anello'); if (a1) a1.style.strokeDashoffset = 327 - 327 * p;
    const a2 = $('#anello2'); if (a2) a2.style.strokeDashoffset = 327 - 327 * p;
    const n2 = $('#letti-n2'); if (n2) n2.textContent = Math.round(p * 100) + '%';
  }

  /* ═════════════ RICERCA ═════════════ */
  function evidenzia(nodo, re) {
    const w = document.createTreeWalker(nodo, NodeFilter.SHOW_TEXT, { acceptNode: t => t.parentElement.closest('button,.ref,.anc,svg') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const testi = []; while (w.nextNode()) testi.push(w.currentNode);
    for (const t of testi) {
      re.lastIndex = 0; if (!re.test(t.data)) continue; re.lastIndex = 0;
      const s = document.createElement('span'); s.innerHTML = escT(t.data).replace(re, m => `<mark>${m}</mark>`); t.replaceWith(...s.childNodes);
    }
  }
  function cerca() {
    const v = q.value.trim().toLowerCase(); let n = 0;
    for (const [art, html] of originali) {
      if (art.innerHTML !== html) art.innerHTML = html;
      const ok = !v || art.textContent.toLowerCase().includes(v);
      art.classList.toggle('nascosto', !ok);
      if (ok && v) { n++; evidenzia(art, new RegExp(escT(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')); }
    }
    for (const cap of $$('#contenuto .capitolo')) cap.style.display = $$('.art:not(.nascosto)', cap).length ? '' : 'none';
    $$('.cap-esame').forEach(c => { c.style.display = v ? 'none' : ''; });
    esito.textContent = v ? `${n} art.` : '';
    $('#vuoto').style.display = v && !n ? 'block' : 'none';
    filtraRadio($('#art-5-1')); aggiornaLetti(); minaccia(livello, false); inCarica(); mostraDefcon();
    if (v && vista === 'regolamento') scrollTo({ top: 0, ...SALTA });
  }
  q.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(cerca, 140); if (q.value.trim() && vista !== 'regolamento') location.hash = 'regolamento'; });

  avviaManuale();
  setTimeout(() => { caricaManualePubblico(); }, 60);
  addEventListener('keydown', e => {
    const scrivendo = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (e.key === '/' && !scrivendo && !prova) { e.preventDefault(); if (innerWidth <= 900) apriMenu(true); q.focus(); }
    if (e.key === 'Escape' && document.activeElement === q) { q.value = ''; cerca(); q.blur(); }
    if (prova && !scrivendo && !$('#dialogo').open) {
      if (e.key === 'ArrowRight') { e.preventDefault(); vaiDomanda(prova.i + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); vaiDomanda(prova.i - 1); }
    }
  });

  /* ═════════════ MANUALE PUBBLICATO DALL'AREA COMANDO ═════════════ */
  async function caricaManualePubblico() {
    if (!DB_ATTIVO) return;
    try {
      const sb = await db(); if (!sb) return;
      const { data, error } = await sb.from(T('manuale')).select('titolo,versione,contenuto,aggiornato_il').limit(1);
      if (error || !data || !data.length || !data[0].contenuto) return;
      const r = data[0];
      applicaManuale(r.contenuto, r.versione || (r.aggiornato_il ? dataIt(new Date(r.aggiornato_il)) : ''));
    } catch {}
  }
  // mette in pagina un manuale (HTML già convertito) e rifà indice, componenti e verifiche
  function applicaManuale(html, versione) {
    const cont = $('#contenuto'); if (!cont || !html) return;
    cont.innerHTML = html;
    if (versione) $$('[data-man-agg]').forEach(el => { el.textContent = versione; });
    $$('[data-comp="gerarchia"]', cont).forEach(el => { el.innerHTML = '<div class="piramide" id="piramide"></div>'; });
    $$('[data-comp="codici"]', cont).forEach(el => { el.innerHTML = BLOCCO_CODICI; });
    avviaManuale();
    try { disegnaPiramide(); } catch {}
    try { disegnaRadio(); } catch {}
    try { filtraRadio($('#art-5-1')); } catch {}
    setTimeout(() => { try { inCarica(); } catch {} }, 0);
  }
  window.__GU_APPLICA_MANUALE = applicaManuale;

  /* ═════════════ LIVELLO DI MINACCIA ═════════════ */
  const LIV = ['verde', 'giallo', 'rosso'];
  let livello = LS.get('gu-minaccia', 'verde'); if (!LIV.includes(livello)) livello = 'verde';
  function minaccia(l, salva = true) {
    livello = l; document.body.dataset.minaccia = l;
    const mt = $('#min-t'); if (mt) mt.textContent = l[0].toUpperCase() + l.slice(1);
    $$('.livelli .livello').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
    $$('#nastro .liv').forEach(x => { x.textContent = l.toUpperCase(); });
    if (salva) { LS.set('gu-minaccia', l); toast(`Livello di minaccia ${l.toUpperCase()}`, l === 'rosso' ? 'ko' : ''); }
  }

  /* ═════════════ CLIC GENERALI (delegati: sopravvivono alla ricerca) ═════════════ */
  document.addEventListener('click', async e => {
    const lb = e.target.closest('.leggi button');
    if (lb) { const id = lb.closest('.art').id; letti.has(id) ? letti.delete(id) : letti.add(id); LS.set('gu-letti', [...letti]); aggiornaLetti(); return; }
    const cp = e.target.closest('.copia');
    if (cp && cp.closest('.modulo')) {
      const pre = cp.closest('.modulo').querySelector('pre'), lbl = cp.dataset.l || (cp.dataset.l = cp.textContent);
      const testo = cp.dataset.discord ? pre.dataset.discord || pre.innerText : pre.innerText;
      cp.textContent = (await copia(testo)) ? 'Copiato ✓' : 'Seleziona e copia';
      setTimeout(() => { cp.textContent = lbl; }, 2200); return;
    }
    const mz = e.target.closest('[data-menz]'); if (mz) { toast((await copia(`<@${mz.dataset.menz}>`)) ? 'Menzione copiata: incollala su Discord' : 'Copia non riuscita', 'ok'); return; }
    const f = e.target.closest('.filtro'); if (f) { const root = radioRadice(f); root.dataset.f = f.dataset.f; filtraRadio(root); return; }
    const lv = e.target.closest('.livelli .livello'); if (lv) { minaccia(lv.dataset.l); return; }
    if (e.target.closest('#minaccia')) { minaccia(LIV[(LIV.indexOf(livello) + 1) % 3]); return; }
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href') === (location.hash || '#home') && !document.getElementById(a.getAttribute('href').slice(1))) { e.preventDefault(); chiudiMenu(); scrollTo({ top: 0, behavior: RIDOTTO ? 'instant' : 'smooth' }); }
  });
  document.addEventListener('input', e => { if (e.target.matches('.radio-ctl input')) filtraRadio(radioRadice(e.target)); });
  $('#su').addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: RIDOTTO ? 'instant' : 'smooth' }); });

  /* ═════════════ MENU (telefono) ═════════════ */
  const menu = $('#menu'), mb = $('#menu-btn');
  function apriMenu(o) { menu.classList.toggle('aperto', o); mb.setAttribute('aria-expanded', o); }
  const chiudiMenu = () => { if (document.activeElement !== q) apriMenu(false); };
  mb.addEventListener('click', () => apriMenu(!menu.classList.contains('aperto')));
  $('.nav').addEventListener('click', e => { if (e.target.closest('a')) apriMenu(false); });

  /* ═════════════ BANDI: utilità ═════════════ */
  // un bando si apre SOLO quando il Comando preme «Avvia bando»; si chiude da solo alla scadenza
  const statoBando = b => { if (!b.attivo) return 'spento'; return Date.now() > +new Date(b.chiusura) ? 'chiuso' : 'aperto'; };
  const NOMI_STATO = { aperto: 'Aperto', spento: 'In preparazione', chiuso: 'Chiuso' };
  const visibiliBandi = () => [...BANDI];
  const dataB = s => { const d = new Date(s); return `${dataIt(d)} · ${oraIt(d)}`; };
  function quanto(ms) {
    if (ms <= 0) return '00:00:00';
    const s = Math.floor(ms / 1000), g = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
    return g ? `${g}g ${pad(h)}h ${pad(m)}m` : `${pad(h)}:${pad(m)}:${pad(ss)}`;
  }
  const bandiAperti = () => BANDI.filter(b => statoBando(b) === 'aperto');

  /* ═════════════ NASTRO ═════════════ */
  function nastro() {
    if (!$('#nastro')) return;
    const voci = ['LIVELLO DI MINACCIA <em class="liv">VERDE</em>', '<b>GU-NOW-001</b> · REV. 1.0 IN VIGORE', '<b>10-99</b> AGENTE IN PERICOLO · TUTTE LE UNITÀ', '<b>G-3</b> SCONTRO TRA GANG · NON ENTRARE DA SOLI', 'RAID SOLO CON AUTORIZZAZIONE DEL <b>CAPITANO</b>', 'TIMBRA SEMPRE ENTRATA E USCITA', '<b>CODICE 5</b> AVVICINAMENTO SILENZIOSO', 'NESSUN CONTATTO NON OPERATIVO CON LE GANG', 'LA VITA DELL\'OSTAGGIO VIENE PRIMA DI TUTTO'];
    for (const b of bandiAperti()) voci.splice(1, 0, `<b>BANDO APERTO</b> · ${esc(b.titolo.toUpperCase())} · CANDIDATURE SUL SITO`);
    $('#nastro').innerHTML = [...voci, ...voci].map(v => `<span>${v}</span>`).join('');
  }

  /* ═════════════ VISTE E NAVIGAZIONE ═════════════ */
  const VISTE = { home: $('#v-home'), regolamento: $('#v-regolamento'), strumenti: $('#v-strumenti'), bandi: $('#v-bandi'), esami: $('#v-esami'), appuntamenti: $('#v-appuntamenti'), area: $('#v-area'), accademia: $('#v-accademia'), reparti: $('#v-reparti'), comando: $('#v-comando'), bloccato: $('#v-bloccato') };
  let vista = null;
  function risolvi(h) {
    if (!h || h === 'top' || h === 'home') return { v: 'home' };
    if (h === 'regolamento') return { v: 'regolamento' };
    if (/^(cap-|art-|app-)/.test(h)) return { v: 'regolamento', el: h };
    if (h === 'strumenti') return { v: 'strumenti' };
    if (h.startsWith('strumenti-')) return { v: 'strumenti', s: h.slice(10) };
    if (h === 'bandi') return { v: 'bandi' };
    if (h.startsWith('bando-')) return { v: 'bandi', bando: h.slice(6) };
    if (h.startsWith('candidatura-')) return { v: 'bandi', cand: h.slice(12) };
    if (h === 'esami' || h === 'esame') return { v: 'esami' };
    if (h === 'attestato') return { v: 'esami', attestato: true };
    if (h === 'comando') return { v: 'comando' };
    if (h === 'accademia') return { v: 'accademia' };
    if (h === 'appuntamenti') return { v: 'appuntamenti' };
    if (h === 'area-lspd') return { v: 'area' };
    if (h.startsWith('appuntamento-')) return { v: 'appuntamenti', tipo: h.slice(13) };
    if (h === 'reparti') return { v: 'reparti' };
    if (h.startsWith('reparto-')) return { v: 'reparti', rep: h.slice(8) };
    if (h.startsWith('esame-')) return { v: 'esami', esame: h.slice(6) };
    return { v: 'home' };
  }
  function mostraVista(v) {
    const cambia = v !== vista;
    if (cambia) { for (const [k, el] of Object.entries(VISTE)) el.hidden = k !== v; vista = v; document.body.dataset.vista = v; }
    $$('.nav a').forEach(a => a.classList.toggle('on', a.dataset.v === v));
    return cambia;
  }
  function scorriA(id, salta) {
    const el = document.getElementById(id); if (!el) return false;
    requestAnimationFrame(() => el.scrollIntoView({ behavior: salta || RIDOTTO ? 'instant' : 'smooth', block: 'start' }));
    return true;
  }
  let ultimoHash = location.hash;
  async function vai() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (prova) {
      const ok = await chiedi('Abbandonare l\'esame?', 'L\'esame è ancora in corso. Se esci, le risposte date finora andranno perse e il tentativo non verrà registrato.', 'Abbandona', 'Resta');
      if (!ok) { history.replaceState(null, '', prova.hash); return; }
      stopProva();
    }
    ultimoHash = location.hash;
    const r = risolvi(h);
    if (!puoVedere(r.v)) { mostraBloccato(r.v); chiudiMenu(); scrollTo({ top: 0, ...SALTA }); return; }
    const cambia = mostraVista(r.v);
    chiudiMenu();
    let scorso = false;
    if (r.v === 'regolamento' && r.el) scorso = scorriA(r.el, cambia);
    if (r.v === 'strumenti') apriScheda(r.s || scheda);
    if (r.v === 'bandi') {
      if (!r.bando && !r.cand) apriPresentazione();
      renderBandi(r.bando); renderEsiti();
      if (r.cand) { apriCandidatura(r.cand); scorso = scorriA('candidatura', cambia); }
      else { $('#candidatura').hidden = true; if (r.bando) scorso = scorriA('bando-' + r.bando, cambia); }
    }
    if (r.v === 'esami') {
      if (r.esame) introEsame(r.esame);
      else if (r.attestato) mostraAttestato();
      else centroEsami();
      if (r.esame || r.attestato) { scrollTo({ top: 0, ...SALTA }); scorso = true; }
    }
    if (r.v === 'home') aggiornaBandiHome();
    if (r.v === 'comando') areaComando();
    if (r.v === 'accademia') accademia();
    if (r.v === 'appuntamenti') appuntamenti(r.tipo);
    if (r.v === 'area') areaAgenti();
    if (r.v === 'reparti') reparti(r.rep);
    if (!scorso && cambia) scrollTo({ top: 0, ...SALTA });
    rivela(); scorri();
  }
  addEventListener('hashchange', vai);

  /* ═════════════ SCORRIMENTO ═════════════ */
  const mappa = new Map($$('#toc a').map(a => [a.getAttribute('href').slice(1), a]));
  const bersagli = [...$$('.art, .capitolo')];
  const hero = $('.hero'), su = $('#su');
  let inCoda = false, ultimoAttivo = null;
  function scorri() {
    const h = document.documentElement, y = h.scrollTop, p = y / Math.max(1, h.scrollHeight - h.clientHeight);
    $('#avanz').style.width = (p * 100).toFixed(1) + '%';
    su.classList.toggle('vis', y > 700);
    if (vista === 'regolamento') {
      let cur = null; for (const el of bersagli) if (el.offsetParent && el.getBoundingClientRect().top < 150) cur = el.id;
      $$('#toc a.attivo').forEach(a => a.classList.remove('attivo'));
      const a = cur && mappa.get(cur); if (a) a.classList.add('attivo');
      if (a && a !== ultimoAttivo) { ultimoAttivo = a; const r = a.getBoundingClientRect(), ri = indice.getBoundingClientRect(); if (r.top < ri.top + 50 || r.bottom > ri.bottom - 50) indice.scrollTop += r.top - ri.top - ri.height / 2; }
    }
    if (vista === 'home' && !RIDOTTO && y < 900) hero.style.setProperty('--py', (y * .22).toFixed(1) + 'px');
  }
  addEventListener('scroll', () => { if (!inCoda) { inCoda = true; requestAnimationFrame(() => { inCoda = false; scorri(); }); } }, { passive: true });
  { const hb = $('.hero-bg') || $('#hero-foto'); if (hb) hb.style.translate = '0 var(--py, 0px)'; }

  /* ═════════════ COMPARSA ALLO SCORRIMENTO ═════════════ */
  const io = 'IntersectionObserver' in window && !RIDOTTO ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .06 }) : null;
  function rivela(root = document) {
    $$('.rivela:not(.vis):not([data-oss])', root).forEach((el, i) => {
      if (!io) { el.classList.add('vis'); return; }
      el.dataset.oss = 1; el.style.setProperty('--rit', ((i % 6) * .06).toFixed(2) + 's'); io.observe(el);
    });
  }

  /* ═════════════ DISTINTIVO 3D ═════════════ */
  const tilt = $('#tilt'), tin = $('.tilt-in');
  if (tilt && !RIDOTTO) {
    let sopra = false;
    tilt.addEventListener('pointermove', e => { sopra = true; const r = tilt.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      tin.style.transform = `rotateY(${(x - .5) * 30}deg) rotateX(${(.5 - y) * 30}deg) scale(1.05)`; tin.style.setProperty('--rx', x * 100 + '%'); tin.style.setProperty('--ry', y * 100 + '%'); });
    tilt.addEventListener('pointerleave', () => { sopra = false; tin.style.transform = ''; });
    const t0 = performance.now();
    (function gira(t) { if (!sopra && vista === 'home') tin.style.transform = `rotateY(${Math.sin((t - t0) / 1600) * 12}deg) rotateX(${Math.cos((t - t0) / 2100) * 5}deg)`; requestAnimationFrame(gira); })(t0);
  }

  /* ═════════════ SCINTILLE NEL BANNER (blu e rosso) ═════════════ */
  const cv = $('#scintille');
  if (cv && !RIDOTTO) {
    const ctx = cv.getContext('2d'); let W, H; const P = [];
    const dim = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = cv.width = Math.max(1, r.width * d); H = cv.height = Math.max(1, r.height * d); };
    dim(); addEventListener('resize', dim);
    const COL = ['110,165,255', '110,165,255', '255,90,110', '255,214,120', '200,220,255'];
    const nuova = y => ({ x: Math.random() * W, y: y ?? H + 10, r: (Math.random() * 1.8 + .6) * (W / 1300), v: Math.random() * .6 + .25, a: Math.random() * .7 + .3, o: Math.random() * 6.28, c: COL[Math.floor(Math.random() * COL.length)] });
    for (let i = 0; i < 80; i++) P.push(nuova(Math.random() * H));
    let vis = true; new IntersectionObserver(v => { vis = v[0].isIntersecting; }).observe(cv);
    (function ciclo(t) {
      requestAnimationFrame(ciclo); if (!vis || document.hidden || vista !== 'home') return;
      if (!W || W < 2) dim();
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y -= p.v * (W / 1300) * 1.4; p.x += Math.sin(t / 900 + p.o) * .35; if (p.y < -10) Object.assign(p, nuova());
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5); g.addColorStop(0, `rgba(${p.c},${p.a})`); g.addColorStop(1, `rgba(${p.c},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 6.29); ctx.fill();
      }
    })(0);
  }

  /* ═════════════ NUMERI CHE CONTANO ═════════════ */
  const totDomande = ESAMI.capitoli.reduce((a, c) => a + (c.totale ?? c.banca.length), 0);
  $('#n-art').dataset.conta = ARTS.length; $('#n-cod').dataset.conta = CODICI.length; $('#n-dom').dataset.conta = totDomande;
  function conta(el) {
    const fin = +el.dataset.conta; if (RIDOTTO) { el.textContent = fin; return; }
    const t0 = performance.now(); (function c(t) { const k = Math.min(1, (t - t0) / 1300); el.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(c); })(t0);
  }
  if (io) { const oc = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { conta(e.target); oc.unobserve(e.target); } }), { threshold: .4 }); $$('[data-conta]').forEach(el => oc.observe(el)); }
  else $$('[data-conta]').forEach(conta);

  /* ═════════════ STRUMENTI: schede ═════════════ */
  let scheda = 'radio';
  function apriScheda(s) {
    if (!$('#s-' + s)) s = 'radio'; scheda = s;
    $$('.schede [role="tab"]').forEach(b => b.setAttribute('aria-selected', b.dataset.s === s));
    $$('.pannello-s').forEach(p => { p.hidden = p.id !== 's-' + s; });
  }
  $('.schede').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) location.hash = 'strumenti-' + b.dataset.s; });

  /* ── carte di allenamento ── */
  let mazzo = [], sapute = 0, ripasso = 0, giro;
  const carta = $('#flash-carta');
  function mostraCarta() {
    carta.classList.remove('girata');
    if (!mazzo.length) { $('#fc-cod').textContent = '✓'; clearTimeout(giro); giro = setTimeout(() => { $('#fc-sig').textContent = 'Mazzo finito!'; $('#fc-tipo').textContent = `${sapute} sapute al primo colpo`; }, 300); $('#flash-stat').textContent = 'Premi un pulsante per mescolare un mazzo nuovo'; return; }
    const [cod, sig, t] = mazzo[0];
    $('#fc-cod').textContent = cod;
    clearTimeout(giro); giro = setTimeout(() => { $('#fc-sig').textContent = sig; $('#fc-tipo').innerHTML = `<span class="pill ${t}">${NOMI_T[t]}</span>`; }, 320);
    $('#flash-stat').textContent = `Sapute ${sapute} · Da ripassare ${ripasso} · Rimaste ${mazzo.length}`;
  }
  const nuovoMazzo = () => { mazzo = mescola(CODICI); sapute = 0; ripasso = 0; mostraCarta(); };
  carta.addEventListener('click', () => { if (mazzo.length) carta.classList.toggle('girata'); });
  $('#flash').addEventListener('click', e => {
    const b = e.target.closest('[data-fa]'); if (!b) return;
    if (!mazzo.length) return nuovoMazzo();
    if (b.dataset.fa === 'si') { mazzo.shift(); sapute++; } else { mazzo.push(mazzo.shift()); ripasso++; }
    mostraCarta();
  });
  nuovoMazzo();

  /* ── prontuario ── */
  const PRONTUARIO = [
    ['Arresto', 'var(--blu)', 'art-4-6', ['Identificare con il documento cartaceo (impronta solo se manca)', 'Leggere il Miranda Warning prima dell\'entrata in centrale', 'Foto segnaletica con nome e cognome nell\'applicativo', 'Trasferimento al carcere di Bolingbroke', 'Inserire tempo di pena e reati (max $25.000 · 8 mesi)', 'Bodycam conservata per 48 ore', 'Compilare il rapporto secondo il template']],
    ['Fermo stradale · 10-55', 'var(--giallo)', 'art-4-2', ['Comunicare il 10-55 in radio', 'Fermare il veicolo in modo sicuro', 'Identificare conducente e passeggeri con il documento', 'Verificare documenti e precedenti con la centrale o l\'MDT', 'Arma con la sicura inserita, mai estratta senza motivo']],
    ['Inseguimento · 10-80', '#a78bfa', 'art-6-5', ['Comunicare 10-80, posizione e velocità al coordinatore', 'Tre ALT, uno al minuto, per tre minuti', 'PIT solo fuori città, solo su auto e dopo danni del sospetto', 'Aspettare la conferma del coordinatore o del superiore', 'Rispettare 160 km/h in autostrada e 100 km/h in extraurbana']],
    ['Rapina e ostaggi · 10-99', 'var(--rosso)', 'art-4-11', ['Bloccare ogni via di fuga', 'Comunicare la contrattazione al superiore più alto in grado', 'Banche e Vangelico: priorità S.W.A.T., agire su suo coordinamento', 'Con ostaggi: negoziare proteggendone l\'incolumità', 'Senza ostaggi: intimare la resa, poi irruzione']],
    ['Perquisizione', 'var(--arancio)', 'art-4-7', ['Forte presunzione di armi, munizioni, droga, esplosivi o soggetto mascherato', 'Dal DEFCON 3 in su: perquisizione consentita quando necessaria', 'In caso positivo: sequestro temporaneo', 'Far convalidare il sequestro dal procuratore con un mandato', 'Grandi quantità di droga o armi: consegna al C.I.D.']],
    ['Minaccia sul campo', '#ff6b6b', 'art-4-4', ['Riconoscere la situazione di pericolo', 'Chiamare supporto', 'Mettere in sicurezza l\'area', 'Valutare il rischio', 'Agire con forza proporzionata · mai sparare per primi']],
    ['Panic button', '#ff3b3b', 'art-3-3', ['Solo in emergenza reale (pericolo di vita o radio inutilizzabile)', 'Parte la segnalazione a tutte le unità con la tua posizione', 'Ristabilire la sicurezza', 'Relazionare l\'accaduto']],
    ['Rilascio PDA', 'var(--verde)', 'art-7-4', ['Maggiore età e fedina penale pulita', 'Visita medica certificata e certificato balistico', 'Incassare $10.000', 'Rilasciare il documento cartaceo', 'Scrivere la nota di rilascio sull\'MDT (validità 1 mese)']],
    ['Inizio e fine servizio', '#22d3ee', 'art-2-3', ['10-8: entrata in servizio', 'Status 1 e 10-50: pattugliamento', 'Bodycam efficiente e operativa', 'Recluta: solo affiancata da un Agente I o superiore', '10-44 rientro in centrale, poi 10-7 fuori servizio']],
  ];
  $('#prontuario').innerHTML = PRONTUARIO.map(([t, c, a, p], i) => `<article class="pron rivela" style="--c:${c}" data-p="${i}"><div class="pron-t"><h3>${esc(t)}</h3><span class="pron-n">0/${p.length}</span></div><ol>${p.map(x => `<li><label><input type="checkbox"><span>${esc(x)}</span></label></li>`).join('')}</ol><div class="pron-p"><a href="#${a}">Leggi l'articolo →</a><button type="button" class="azzera">Azzera</button></div></article>`).join('');
  $('#prontuario').addEventListener('change', e => { const c = e.target.closest('.pron'); if (!c) return; const tot = $$('input', c).length, n = $$('input:checked', c).length; $('.pron-n', c).textContent = `${n}/${tot}`; c.classList.toggle('completa', n === tot); if (n === tot) toast(`«${$('h3', c).textContent}» completato ✓`, 'ok'); });
  $('#prontuario').addEventListener('click', e => { const b = e.target.closest('.azzera'); if (!b) return; const c = b.closest('.pron'); $$('input', c).forEach(i => { i.checked = false; }); $('.pron-n', c).textContent = `0/${$$('input', c).length}`; c.classList.remove('completa'); });

  /* ── codice penale: ricerca, filtri e verbale con i limiti dell'art. 4.14 ── */
  const CP = (window.LSPD_CP && window.LSPD_CP.reati) || [];
  const CPsel = new Set(LS.get('lspd-cp-sel', []));
  let cpCat = 'Tutte', cpQ = '';
  const COL_CL = { A: '#ff3b3b', B: '#ff9f43', C: '#ffc94a', D: '#8db8ff', E: '#2fd38a', S: '#a78bfa' };
  const cpEuro = s => { const m = String(s).match(/^\$\s?([\d.]+)$/); return m ? +m[1].replace(/\./g, '') : null; };
  const cpMesi = s => { if (/ergastolo/i.test(s)) return Infinity; const n = (String(s).replace(/\[[^\]]*\]/g, '').match(/\d+/g) || []).map(Number); return n.length ? Math.max(...n) : 0; };
  const cpSoldi = n => '$' + n.toLocaleString('it-IT');
  function cpLista() {
    const box = $('#cp-lista'); if (!box) return;
    const q = cpQ.toLowerCase().trim();
    const L = CP.filter(r => (cpCat === 'Tutte' || r.c === cpCat) && (!q || `${r.a} ${r.r} ${r.n} ${r.d}`.toLowerCase().includes(q)));
    box.innerHTML = L.map(r => `<details class="cp-r${CPsel.has(r.a) ? ' sel' : ''}"><summary><code>${esc(r.a)}</code><b>${esc(r.r)}</b><span class="cp-m">${esc(r.m)}</span><span class="cp-p">${esc(r.p)}</span>${r.k ? `<em class="cp-k" style="--k:${COL_CL[r.k] || '#8a96b6'}">${esc(r.k)}</em>` : '<em class="cp-k vuota">—</em>'}<button type="button" class="cp-add" data-cpadd="${esc(r.a)}" aria-label="${CPsel.has(r.a) ? 'Togli dal' : 'Aggiungi al'} verbale">${CPsel.has(r.a) ? '✓' : '＋'}</button></summary>
      <div class="cp-det">${r.d ? `<p>${esc(r.d)}</p>` : ''}${r.n ? `<p class="cp-nota"><b>Note</b> ${esc(r.n)}</p>` : ''}<small>${esc(r.c)}</small></div></details>`).join('') || '<p class="intro-s">Nessun reato trovato.</p>';
  }
  function cpFiltri() {
    const f = $('#cp-filtri'); if (!f) return;
    f.innerHTML = ['Tutte', ...new Set(CP.map(r => r.c))].map(c => `<button type="button" class="cp-f${c === cpCat ? ' on' : ''}" data-cpcat="${esc(c)}">${esc(c.replace(" non perseguibili d'ufficio (interne alla Procura)", ' (Procura)'))}${c === 'Tutte' ? ` · ${CP.length}` : ''}</button>`).join('');
  }
  function cpVerbale() {
    const v = $('#cp-verbale'); if (!v) return;
    const S = CP.filter(r => CPsel.has(r.a));
    if (!S.length) { v.innerHTML = '<h4>Verbale</h4><p class="intro-s">Tocca ＋ accanto ai reati: qui si sommano multe e pene e copi il testo per il rapporto di arresto.</p>'; return; }
    let tot = 0, nonFisse = false, mesi = 0, erg = false; const cl = {};
    for (const r of S) { const e = cpEuro(r.m); if (e == null) nonFisse = true; else tot += e; const m = cpMesi(r.p); if (m === Infinity) erg = true; else mesi += m; if (r.k) cl[r.k] = (cl[r.k] || 0) + 1; }
    const cumulo = [cl.B >= 5 && `${cl.B} reati di classe B: ogni cinque equivalgono a un reato di classe A`, cl.C >= 5 && `${cl.C} reati di classe C: ogni cinque equivalgono a un reato di classe B`].filter(Boolean);
    v.innerHTML = `<h4>Verbale <small>${S.length} ${S.length === 1 ? 'reato' : 'reati'}</small></h4>
      <ul>${S.map(r => `<li><span><code>${esc(r.a)}</code> ${esc(r.r)}</span><button type="button" data-cpadd="${esc(r.a)}" aria-label="Togli">✕</button></li>`).join('')}</ul>
      <div class="cp-tot"><div><small>Multe sommate</small><b>${cpSoldi(tot)}${nonFisse ? ' +' : ''}</b></div><div><small>Pene massime sommate</small><b>${erg ? 'Ergastolo' : mesi + ' mesi'}</b></div></div>
      <div class="box obbligo"><b class="e">LIMITI IN ARRESTO · ART. 4.14</b><p>In un arresto si applicano al massimo <b>${cpSoldi(Math.min(tot, 25000))}</b> e <b>${erg ? 8 : Math.min(mesi, 8)} mesi</b> (8 minuti effettivi).${nonFisse ? ' Alcune voci non hanno un importo fisso (No Limit, percentuali o restituzioni): leggi le note.' : ''}</p></div>
      ${cumulo.length ? `<div class="box nota"><b class="e">CUMULO · ART. 4.16</b><p>${cumulo.join('. ')}.</p></div>` : ''}
      <div class="cp-az"><button class="btn p" type="button" data-cpcopia>📋 Copia per il rapporto</button><button class="btn ghost" type="button" data-cpsvuota>Svuota</button></div>`;
  }
  const cpSalva = () => LS.set('lspd-cp-sel', [...CPsel]);
  if ($('#cp-lista')) {
    cpFiltri(); cpLista(); cpVerbale();
    $('#cp-q').addEventListener('input', e => { cpQ = e.target.value; cpLista(); });
    $('#s-codice').addEventListener('click', async e => {
      const f = e.target.closest('[data-cpcat]'); if (f) { cpCat = f.dataset.cpcat; cpFiltri(); cpLista(); return; }
      const ad = e.target.closest('[data-cpadd]');
      if (ad) { e.preventDefault(); e.stopPropagation(); const k = ad.dataset.cpadd; CPsel.has(k) ? CPsel.delete(k) : CPsel.add(k); cpSalva(); cpLista(); cpVerbale(); return; }
      if (e.target.closest('[data-cpsvuota]')) { CPsel.clear(); cpSalva(); cpLista(); cpVerbale(); return; }
      if (e.target.closest('[data-cpcopia]')) {
        const S = CP.filter(r => CPsel.has(r.a)); let tot = 0, mesi = 0, erg = false;
        for (const r of S) { const x = cpEuro(r.m); if (x != null) tot += x; const m = cpMesi(r.p); if (m === Infinity) erg = true; else mesi += m; }
        const testo = ['REATI CONTESTATI', ...S.map(r => `- Art. ${r.a} · ${r.r}${r.k ? ` · classe ${r.k}` : ''} · ${r.m} · ${r.p}`), '', `Multa applicata: ${cpSoldi(Math.min(tot, 25000))} (somma ${cpSoldi(tot)}, massimo in arresto $25.000)`, `Detenzione: ${erg ? 8 : Math.min(mesi, 8)} mesi (massimo in arresto 8 mesi · art. 4.14)`].join('\n');
        toast((await copia(testo)) ? 'Verbale copiato: incollalo nel rapporto di arresto' : 'Copia non riuscita', 'ok');
      }
    });
  }

  /* ── carriera ── */
  const PASSI = { 'Recluta': ['Accademia H.R.', '2 lezioni teoriche e 1 pratica (3 bollini verdi), esame orale, 14 giorni di affiancamento con 5 rapporti (almeno 4 positivi), esame pratico su strada'], 'Agente I': ['Almeno 14 giorni', 'Valutazioni operative e disciplinari positive'], 'Agente II': ['Almeno 14 giorni', 'Valutazioni operative e disciplinari positive'], 'Agente III': ['Almeno 14 giorni', 'Valutazioni positive e capacità di coordinamento'], 'Agente Coordinatore': ['Almeno 2 settimane da Agente III', 'Eccellenza nel coordinare le squadre ed esame da Sergente'] };
  const percorso = FASCE.flatMap(([fascia, , g]) => g.map(x => [...x, fascia])).reverse();
  $('#carriera').innerHTML = percorso.map(([nome, sig, f, fascia], i) => {
    const pros = percorso[i + 1], req = PASSI[nome] || (pros ? ['A discrezione', 'Nomina dell\'Alto Comando'] : null);
    return `<li class="rivela">${svgGrado(nome)}<div><h4>${nome}<code>${sig}</code><span>${fascia}</span></h4><p>${f}</p>${req ? `<div class="req"><b>Per diventare ${pros[0]}</b><span>⏱ ${req[0]}</span><span>· ${req[1]}</span></div>` : '<div class="req"><b>Vertice del Dipartimento</b></div>'}</div></li>`;
  }).join('');

  /* ── domande frequenti ── */
  const FAQ = [
    ['Come si entra nell\'LSPD?', 'Si risponde a un <a href="#bandi">bando di reclutamento</a> aperto con la candidatura online. Dopo il colloquio con le Risorse Umane si entra in Accademia come Recluta (<a href="#art-6-1">art. 6.1</a>).'],
    ['Cosa serve per passare da Recluta ad Agente I?', 'Cinque rapporti di arresto convalidati, le tre lezioni obbligatorie (due teoriche e una pratica) con i bollini verdi dell\'H.R. e almeno cinque giorni di servizio attivo. Poi esame pratico e teorico (<a href="#art-6-1">art. 6.1</a>). Calendario e percorso in <a href="#accademia">Accademia</a>.'],
    ['Ogni quanto si può essere promossi?', 'Le revisioni per anzianità si fanno ogni 14 giorni dall\'ultima promozione, se le valutazioni sono positive (<a href="#art-1-5">art. 1.5</a>). Guarda la <a href="#strumenti-carriera">carriera completa</a>.'],
    ['Devo assentarmi qualche giorno.', 'Avvisa nella sezione «Ferie»: oltre tre giorni di assenza senza avviso si rischiano sanzioni (<a href="#art-2-3">art. 2.3</a>).'],
    ['Quando posso sparare?', 'Mai per primo. Solo con pericolo di vita per te o i civili, nei blitz autorizzati o alle ruote per fermare una fuga in veicolo (<a href="#art-4-5">art. 4.5</a>).'],
    ['Posso usare la mia arma personale?', 'No: solo l\'arma d\'ordinanza dell\'armeria LSPD. Se si guasta, avvisa subito i sottufficiali (<a href="#art-3-2">art. 3.2</a>).'],
    ['La mia bodycam non funziona.', 'Senza bodycam efficiente rischi sanzioni gravi: le prove servono per arresti leciti e vanno conservate 48 ore (<a href="#art-4-12">art. 4.12</a>).'],
    ['Posso usare una maschera in servizio?', 'Solo se fai parte di C.I.D. o S.W.A.T., salvo eccezioni autorizzate (<a href="#art-4-13">art. 4.13</a>).'],
    ['Come segnalo un collega?', 'Con un ticket alle Risorse Umane: dati, data e ora, bodycam e descrizione. Mai farsi giustizieri (<a href="#art-2-7">art. 2.7</a>).'],
    ['Da che grado posso entrare nella S.W.A.T.?', 'Dal grado di Agente II puoi partecipare al bando S.W.A.T. (<a href="#art-10-1">art. 10.1</a>).'],
    ['Cosa cambia con il DEFCON?', 'Ogni livello decide armi, veicoli e operatori minimi per pattuglia. Il livello attuale lo vedi in home e in alto a destra (<a href="#art-10-1">art. 10.1</a>).'],
    ['I miei progressi restano salvati?', 'Articoli letti ed esiti restano nel browser di questo dispositivo. Le candidature e gli esiti ufficiali stanno nell\'archivio del Comando.'],
  ];
  $('#faq').innerHTML = FAQ.map(([d, r]) => `<details class="rivela"><summary>${d}</summary><div class="r"><p>${r}</p></div></details>`).join('');

  /* ═════════════ DISCORD ═════════════ */
  async function inviaDiscord(url, payload) {
    if (!url) return { ok: false, motivo: 'off' };
    try {
      const r = await fetch(url + (url.includes('?') ? '&' : '?') + 'wait=true', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      return r.ok ? { ok: true } : { ok: false, motivo: 'HTTP ' + r.status };
    } catch { return { ok: false, motivo: 'rete' }; }
  }
  const avatar = () => sitoURL() ? sitoURL() + 'immagini/logo.png' : undefined;
  const menzione = m => m ? { content: m, allowed_mentions: { parse: ['roles', 'users'] } } : {};

  /* ═════════════ BANDI ═════════════ */
  function annuncio(b) {
    const st = statoBando(b), url = sitoURL(), link = url ? `${url}#bando-${b.id}` : '(link al sito)';
    const testa = st === 'aperto' ? '📢 **BANDO APERTO**' : st === 'spento' ? '🗓️ **BANDO IN PREPARAZIONE**' : '🔒 **BANDO CHIUSO**';
    const r = [`${testa} · **${b.titolo.toUpperCase()}**`, `${b.numero} · Posti: **${b.posti}** · Aperto a: ${b.apertoA}`, (b.attivo && b.apertura ? `Candidature dal **${dataB(b.apertura)}** al **${dataB(b.chiusura)}**` : `Candidature fino al **${dataB(b.chiusura)}**, dall'avvio del bando`), '', b.descrizione, '', '**Requisiti**', ...b.requisiti.map(x => `• ${x}`), '', '**Come candidarsi**', `1. Leggi il bando completo: ${link}`];
    r.push('2. Invia la candidatura dal sito: arriva direttamente all\'Alto Comando');
    r.push('', '_Le candidature scritte qui su Discord non vengono prese in considerazione._');
    return r.join('\n');
  }
  function renderBandi(aperto) {
    const ord = { aperto: 0, spento: 1, chiuso: 2 };
    const lista = visibiliBandi().sort((a, b) => ord[statoBando(a)] - ord[statoBando(b)]);
    const inviate = LS.get('gu-candidature', {});
    $('#bandi-lista').innerHTML = lista.length ? lista.map(b => {
      const st = statoBando(b), cd = st === 'aperto' ? +new Date(b.chiusura) : 0;
      const inv = inviate[b.id];
      return `<article class="bando-card${b.foto ? ' con-foto' : ''}" id="bando-${esc(b.id)}" data-stato="${st}">${b.foto ? `<div class="bc-foto" style="background-image:url('${esc(b.foto)}')"></div>` : ''}
        <div class="bc-testa"><span class="stato-pill"><i></i>${NOMI_STATO[st]}</span><span class="bc-num">${esc(b.numero)}</span>${b.interno ? '<span class="chip">Interno</span>' : ''}${inv ? `<span class="chip" style="color:var(--verde)">✓ Candidatura inviata</span>` : ''}</div>
        <h3>${esc(b.titolo)}</h3><p class="bc-sotto">${esc(b.sottotitolo || '')}</p>
        <div class="bc-dati">
          <div><small>Posti</small><b>${b.posti}</b></div>
          <div><small>Aperto a</small><b style="font-size:16px">${esc(b.apertoA)}</b></div>
          <div><small>Apertura</small><b>${b.attivo && b.apertura ? dataB(b.apertura) : 'Al via dal Comando'}</b></div>
          <div><small>Chiusura</small><b>${dataB(b.chiusura)}</b></div>
          <div class="cd"><small>${st === 'aperto' ? 'Chiude tra' : st === 'spento' ? 'Stato' : 'Esito'}</small><b ${cd ? `data-cd="${cd}"` : ''}>${cd ? quanto(cd - Date.now()) : st === 'spento' ? 'In attesa di avvio' : (b.esito ? 'Concluso' : 'Chiuso')}</b></div>
        </div>
        ${Array.isArray(b.galleria) && b.galleria.length ? `<div class="bc-gal">${b.galleria.map((f, i) => `<button type="button" data-bgal="${esc(b.id)}" data-i="${i}" aria-label="Foto ${i + 1} del bando"><img src="${esc(f.replace('immagini/foto/', 'immagini/foto/mini/'))}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
        ${b.esito ? `<p class="bc-nota" style="border-color:var(--verde);background:rgba(47,211,138,.06)">${esc(b.esito)}</p>` : ''}
        <details class="bc-dettagli" ${aperto === b.id ? 'open' : ''}><summary>Leggi il bando completo</summary>
          <div class="bc-corpo">
            <div><p>${esc(b.descrizione)}</p><div class="bc-sez"><h4>Requisiti</h4><ul>${b.requisiti.map(r => `<li>${esc(r)}</li>`).join('')}</ul>${b.preferenziali?.length ? `<h4>Titoli preferenziali</h4><ul>${b.preferenziali.map(r => `<li class="pref">${esc(r)}</li>`).join('')}</ul>` : ''}</div></div>
            <div class="bc-sez"><h4>Fasi della selezione</h4><ol class="fasi">${(b.fasi || []).map(([t, d]) => `<li><div><b>${esc(t)}</b><span>${esc(d)}</span></div></li>`).join('')}</ol>${b.note ? `<p class="bc-nota" style="margin-top:14px">${esc(b.note)}</p>` : ''}</div>
          </div>
        </details>
        <div class="bc-azioni">
          ${st === 'aperto' ? `<a class="btn p" href="#candidatura-${esc(b.id)}">${inv ? 'Rivedi la candidatura' : 'Candidati ora'} →</a>` : ''}
          ${ACC.stato === 'comandante' ? `${st === 'spento' ? `<button class="btn p" type="button" data-battiva="${esc(b.id)}" data-on="1">▶ Avvia bando</button>` : st === 'aperto' ? `<button class="btn rosso" type="button" data-battiva="${esc(b.id)}" data-on="0">⏹ Disattiva bando</button>` : ''}
          <button class="btn ghost" type="button" data-annuncio="${esc(b.id)}">📋 Copia annuncio per Discord</button>
          <button class="btn ghost" type="button" data-link="${esc(b.id)}">🔗 Copia link</button>` : ''}
        </div>
      </article>`;
    }).join('') : '<div class="vuoto" style="display:block">Al momento non ci sono bandi.</div>';
  }
  $('#bandi-lista').addEventListener('click', async e => {
    const a = e.target.closest('[data-annuncio]'), l = e.target.closest('[data-link]');
    if (a) { const b = BANDI.find(x => x.id === a.dataset.annuncio); toast((await copia(annuncio(b))) ? 'Annuncio copiato: incollalo nel canale Discord' : 'Copia non riuscita', 'ok'); }
    if (l) { const u = sitoURL(); toast((await copia(`${u}#bando-${l.dataset.link}`)) ? 'Link del bando copiato' : 'Copia non riuscita', 'ok'); }
  });
  function aggiornaBandiHome() {
    const ap = bandiAperti(), n = ap.length;
    const nb = $('#nav-bandi'); nb.hidden = !n; nb.textContent = n;
    $('#cta-bandi').textContent = n ? `Bandi aperti (${n})` : 'Bandi';
    const ev = $('#bando-evidenza');
    if (!n) { ev.hidden = true; return; }
    const b = ap[0];
    ev.hidden = false;
    ev.innerHTML = `<div class="be-t"><small>BANDO APERTO · ${esc(b.numero.toUpperCase())}</small><h3>${esc(b.titolo)}</h3><span style="color:var(--tenue)">${b.posti} posti · candidature sul sito, arrivano su Discord</span></div><div class="be-cd"><small>Chiude tra</small><b data-cd="${+new Date(b.chiusura)}">${quanto(+new Date(b.chiusura) - Date.now())}</b></div><a class="btn p" href="#bando-${esc(b.id)}">Leggi e candidati →</a>`;
  }
  setInterval(() => {
    for (const el of $$('[data-cd]')) {
      if (!el.offsetParent) continue;
      const ms = +el.dataset.cd - Date.now(); el.textContent = quanto(ms);
      if (ms <= 0 && !el.dataset.fine) { el.dataset.fine = 1; setTimeout(() => { if (vista === 'bandi') renderBandi(); aggiornaBandiHome(); nastro(); }, 1200); }
    }
  }, 1000);

  /* ── candidatura ── */
  const candidato = () => LS.get('gu-candidato', { nome: '', matricola: '', discord: '' });
  const esiti = () => LS.get('gu-esiti', {});
  function apriCandidatura(id) {
    const box = $('#candidatura'), b = BANDI.find(x => x.id === id);
    if (!b) { box.hidden = true; toast('Bando non trovato', 'ko'); return; }
    const st = statoBando(b); box.hidden = false;
    if (st !== 'aperto') { box.innerHTML = `<div class="cand-testa"><div><small>${esc(b.numero)}</small><h2>Candidature ${st === 'spento' ? 'non attive' : 'chiuse'}</h2></div><a class="btn piccolo" href="#bandi">← Torna ai bandi</a></div><p style="color:var(--tenue)">${st === 'spento' ? 'Questo bando non è stato avviato dal Comando.' : `Il bando si è chiuso il ${dataB(b.chiusura)}.`}</p>`; return; }
    const c = candidato(), e = esiti().finale, ok = !!(e && e.superato), att = e?.attestato;
    const inv = LS.get('gu-candidature', {})[b.id];
    const blocca = false;
    const statoEsame = b.esameRichiesto ? (ok
      ? `<div class="esame-stato ok"><span class="es-i">✓</span><div><b>Test quiz superato · ${att ? `${att.punti}/${att.tot} (${att.pct}%)` : e.best + '%'}</b><small>${att ? `Codice attestato ${att.codice} · verrà allegato alla candidatura` : 'Il risultato verrà allegato alla candidatura'}</small></div><a class="btn piccolo" href="#attestato">Vedi attestato</a></div>`
      : `<div class="esame-stato ko"><span class="es-i">!</span><div><b>Prima devi superare il test quiz finale</b><small>Questo bando richiede almeno il ${Math.round(ESAMI.finale.soglia * 100)}% nell'esame finale. ${e ? `Il tuo miglior risultato finora: ${e.best}%.` : 'Non l\'hai ancora sostenuto.'}</small></div><a class="btn p piccolo" href="#esame-finale">Fai l'esame →</a></div>`) : '';
    const campo = (id, lab, html, req, largo, aiuto) => `<label class="campo${largo ? ' largo' : ''}" data-campo="${id}"><span>${lab}${req ? ' <em>*</em>' : ''}</span>${html}${aiuto ? `<small>${aiuto}</small>` : ''}</label>`;
    box.innerHTML = `<div class="cand-testa"><div><small>${esc(b.numero)} · Candidatura online</small><h2>${esc(b.titolo)}</h2></div><a class="btn piccolo" href="#bando-${esc(b.id)}">← Torna al bando</a></div>
      ${inv ? `<div class="esame-stato ok"><span class="es-i">✓</span><div><b>Hai già inviato una candidatura per questo bando</b><small>Il ${dataIt(new Date(inv.data))} · protocollo ${esc(inv.protocollo)}. Inviala di nuovo solo se te lo chiede l'Alto Comando.</small></div></div>` : ''}
      <form id="cand-form" novalidate><div class="form-griglia">
        ${campo('nome', 'Nome e cognome del personaggio', `<input name="nome" required maxlength="60" value="${esc(c.nome || att?.nome || '')}" placeholder="es. Marco Rossi">`, 1)}
        ${campo('matricola', 'Documento del personaggio', `<input name="matricola" maxlength="20" value="${esc(c.matricola || att?.matricola || '')}" placeholder="es. numero del documento in città (facoltativo)">`)}
        ${campo('grado', 'Lavoro attuale in città', `<input name="grado" maxlength="40" placeholder="es. meccanico, tassista, disoccupato">`)}
        ${campo('discord', 'Nome Discord', `<input name="discord" required maxlength="40" value="${esc(c.discord || '')}" placeholder="es. @marcorossi">`, 1)}
        ${campo('discordid', 'ID Discord (solo numeri)', `<input name="discordid" required inputmode="numeric" maxlength="20" value="${esc(c.discordId || '')}" placeholder="es. 633339352491229184">`, 1, true, 'Su Discord: Impostazioni → Avanzate → attiva «Modalità sviluppatore», poi tasto destro sul tuo nome → «Copia ID utente». Serve per mostrarti l\'esito qui sul sito.')}
        ${campo('eta', 'Età reale', `<input name="eta" type="number" min="10" max="99" required placeholder="es. 19">`, 1)}
        ${campo('ore', 'Ore di servizio a settimana', `<select name="ore" required><option value="">Scegli…</option><option>Meno di 8 ore</option><option>8–15 ore</option><option>15–25 ore</option><option>Più di 25 ore</option></select>`, 1)}
        ${b.interno ? campo('ufficiale', 'Ufficiale che ti propone', `<input name="ufficiale" required maxlength="60" placeholder="Grado e nome">`, 1, true) : ''}
        <div class="campo largo" data-campo="fasce"><span>In che fasce orarie sei disponibile? <em>*</em></span><div class="scelte">${['Mattina', 'Pomeriggio', 'Sera', 'Notte', 'Weekend'].map(f => `<label><input type="checkbox" name="fasce" value="${f}">${f}</label>`).join('')}</div></div>
        ${campo('esperienze', 'Esperienze precedenti (reparti, ruoli, server)', `<textarea name="esperienze" maxlength="900" rows="3" placeholder="Facoltativo"></textarea>`, 0, true)}
        ${campo('motivazione', 'Perché vuoi entrare nella LSPD?', `<textarea name="motivazione" required maxlength="900" rows="4" data-min="150"></textarea><div class="contatore" data-per="motivazione">0 / almeno 150 caratteri</div>`, 1, true)}
        ${campo('caso', 'Caso pratico: arrivi per primo su uno scontro tra gang con 5 soggetti armati e un ferito a terra. Cosa fai, passo per passo?', `<textarea name="caso" required maxlength="900" rows="4" data-min="100"></textarea><div class="contatore" data-per="caso">0 / almeno 100 caratteri</div>`, 1, true, 'Rispondi con parole tue: la commissione valuta come ragioni, non se citi gli articoli a memoria.')}
        <div class="campo largo dichiara" data-campo="dichiara">
          <label><input type="checkbox" name="d1" required>Ho letto e accetto il <a href="#regolamento">Manuale operativo LSPD</a>.</label>
          <label><input type="checkbox" name="d2" required>Nessun mio personaggio fa parte di gang o organizzazioni criminali.</label>
          <label><input type="checkbox" name="d3" required>Le informazioni che ho scritto sono vere. So che quelle false portano all'esclusione.</label>
        </div>
      </div>
      <div class="cand-invia"><small>${CFG.webhookCandidature || DB_ATTIVO ? 'La candidatura arriva subito all\'Alto Comando.' : 'Il collegamento automatico a Discord non è ancora attivo: dopo l\'invio avrai il testo pronto da copiare nel canale delle candidature.'}</small><button class="btn p" type="submit" ${blocca ? 'disabled title="Prima supera l\'esame d\'accademia"' : ''}>Invia candidatura →</button></div>
      </form>`;
    const form = $('#cand-form');
    form.addEventListener('input', ev => {
      const t = ev.target; t.closest('.campo')?.classList.remove('errore');
      if (t.dataset.min) { const n = t.value.trim().length, k = $(`.contatore[data-per="${t.name}"]`); k.textContent = `${n} / almeno ${t.dataset.min} caratteri`; k.classList.toggle('ok', n >= +t.dataset.min); }
    });
    form.addEventListener('submit', ev => { ev.preventDefault(); inviaCandidatura(b, form); });
  }
  async function inviaCandidatura(b, form) {
    const f = new FormData(form), get = k => String(f.get(k) || '').trim();
    const fasce = f.getAll('fasce');
    const err = [];
    for (const k of ['nome', 'discord', 'eta', 'ore', ...(b.interno ? ['ufficiale'] : [])]) if (!get(k)) err.push(k);
    if (get('eta') && +get('eta') < 17) err.push('eta');
    if (!/^\d{17,20}$/.test(get('discordid'))) err.push('discordid');
    const eta = +get('eta'); if (get('eta') && (eta < 10 || eta > 99)) err.push('eta');
    if (!fasce.length) err.push('fasce');
    if (get('motivazione').length < 150) err.push('motivazione');
    if (get('caso').length < 100) err.push('caso');
    if (!f.get('d1') || !f.get('d2') || !f.get('d3')) err.push('dichiara');
    $$('.campo.errore', form).forEach(x => x.classList.remove('errore'));
    if (err.length) { err.forEach(k => $(`[data-campo="${k}"]`, form)?.classList.add('errore')); $(`[data-campo="${err[0]}"]`, form)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); toast('Controlla i campi evidenziati in rosso', 'ko'); return; }
    const e = esiti().finale, att = e?.attestato;
    const btn = $('button[type="submit"]', form); btn.disabled = true; btn.textContent = 'Invio in corso…';
    const d = { nome: get('nome'), matricola: get('matricola'), grado: get('grado'), discord: get('discord'), discordId: get('discordid'), eta: get('eta'), ore: get('ore'), ufficiale: get('ufficiale'), fasce: fasce.join(', '), esperienze: get('esperienze'), motivazione: get('motivazione'), caso: get('caso') };
    LS.set('gu-candidato', { ...candidato(), nome: d.nome, matricola: d.matricola, discord: d.discord, discordId: d.discordId });
    const protocollo = 'PD-C-' + firma(d.nome + d.matricola + b.id + Date.now()).slice(0, 5);
    const esame = att ? `${att.punti}/${att.tot} (${att.pct}%) · codice ${att.codice}` : e ? `${e.best}% (miglior risultato)` : 'Non sostenuto';
    const testo = [`📨 **CANDIDATURA · ${b.titolo.toUpperCase()}**`, `${b.numero} · Protocollo \`${protocollo}\``, '', `**Personaggio:** ${d.nome}`, `**Documento:** ${d.matricola || '—'}`, `**Lavoro attuale:** ${d.grado || '—'}`, `**Discord:** ${d.discord} (ID ${d.discordId})`, `**Età:** ${d.eta}`, `**Ore a settimana:** ${d.ore}`, `**Fasce orarie:** ${d.fasce}`, b.interno ? `**Ufficiale proponente:** ${d.ufficiale}` : null, `**Test quiz finale:** ${esame}`, '', `**Esperienze:** ${d.esperienze || '—'}`, '', `**Motivazione:**\n${d.motivazione}`, '', `**Caso pratico:**\n${d.caso}`].filter(x => x !== null).join('\n');
    const payload = {
      username: 'LSPD · Bandi', avatar_url: avatar(), ...menzione(CFG.menzioneCandidature),
      embeds: [{
        title: `📨 Nuova candidatura · ${b.titolo}`.slice(0, 250), description: `**${b.numero}** · Protocollo \`${protocollo}\``, color: 0x3b82f6,
        fields: [
          { name: 'Personaggio', value: tronca(d.nome, 100), inline: true }, { name: 'Documento', value: tronca(d.matricola, 60), inline: true }, { name: 'Lavoro attuale', value: tronca(d.grado, 60), inline: true },
          { name: 'Discord', value: `<@${d.discordId}> · ${tronca(d.discord, 40)}`, inline: true }, { name: 'Età', value: tronca(d.eta, 10), inline: true }, { name: 'Ore a settimana', value: tronca(d.ore, 40), inline: true },
          { name: 'Fasce orarie', value: tronca(d.fasce, 200), inline: true }, { name: 'Esame d\'accademia', value: tronca(esame, 200), inline: true },
          ...(b.interno ? [{ name: 'Ufficiale proponente', value: tronca(d.ufficiale, 100), inline: true }] : []),
          { name: 'Esperienze', value: tronca(d.esperienze, 1000) }, { name: 'Motivazione', value: tronca(d.motivazione, 1000) }, { name: 'Caso pratico', value: tronca(d.caso, 1000) },
        ],
        footer: { text: 'Inviata dal sito LSPD · NOW V4' }, timestamp: new Date().toISOString(),
      }],
    };
    const [r0, rdb] = await Promise.all([inviaDiscord(CFG.webhookCandidature, payload), salvaDB('candidature', { bando_id: b.id, bando_titolo: b.titolo, protocollo, nome: d.nome, matricola: d.matricola, grado: d.grado || null, discord: d.discord, discord_id: d.discordId, eta: +d.eta || null, ore: d.ore, fasce: d.fasce, ufficiale: d.ufficiale || null, esperienze: d.esperienze || null, motivazione: d.motivazione, caso: d.caso, esame })]);
    const r = r0.ok || !rdb.ok ? r0 : { ok: true };
    const inviate = LS.get('gu-candidature', {}); inviate[b.id] = { protocollo, data: Date.now(), discord: r.ok, discordId: d.discordId }; LS.set('gu-candidature', inviate);
    const box = $('#candidatura');
    box.innerHTML = `<div class="inviata"><div class="ok-i">${r.ok ? '✓' : '📋'}</div><h2>${r.ok ? 'Candidatura inviata' : 'Candidatura pronta'}</h2><div class="protocollo">Protocollo ${protocollo}</div>
      <p>${r.ok ? 'La tua candidatura è arrivata all\'Alto Comando. Quando l\'Alto Comando decide, <b>l\'esito compare qui sul sito</b>, nella pagina Bandi. Conserva il codice pratica qui sopra: ti serve per controllarlo da un altro telefono o PC.' : `${r.motivo === 'off' ? 'Il collegamento automatico a Discord non è ancora attivo.' : 'Non è stato possibile inviarla a Discord in automatico.'} Copia il testo qui sotto e incollalo nel canale delle candidature.`}</p>
      <div class="esito-az" style="justify-content:center;margin:14px 0">${r.ok ? '' : `<button class="btn p" type="button" id="cand-copia">📋 Copia candidatura</button>${CFG.invitoDiscord ? `<a class="btn" href="${esc(CFG.invitoDiscord)}" target="_blank" rel="noopener">Apri Discord</a>` : ''}`}<a class="btn ghost" href="#bandi">Torna ai bandi</a></div>
      ${r.ok ? '' : `<div class="modulo"><div class="mh"><b>Testo della candidatura</b></div><pre>${esc(testo)}</pre></div>`}</div>`;
    if (!r.ok) $('#cand-copia').addEventListener('click', async () => toast((await copia(testo)) ? 'Candidatura copiata: incollala su Discord' : 'Copia non riuscita', 'ok'));
    else { toast('Candidatura inviata ✓', 'ok'); coriandoli(); }
    history.replaceState(null, '', '#bando-' + b.id); renderBandi(); renderEsiti();
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ═════════════ ESAMI ═════════════ */
  const TIPI = { s: 'Scelta singola', v: 'Vero o falso', m: 'Più risposte giuste', o: 'Metti in ordine' };
  const totFinale = () => Object.values(ESAMI.finale.perCapitolo).reduce((a, b) => a + b, 0);
  function infoEsame(id) {
    if (id === 'finale') { const f = ESAMI.finale; return { id, titolo: f.titolo, sotto: f.sotto, n: totFinale(), minuti: f.minuti, soglia: f.soglia, finale: true }; }
    const c = ESAMI.capitoli.find(x => x.id === id); if (!c) return null;
    return { id, titolo: `Verifica capitolo ${c.n}`, nome: c.titolo, sotto: c.sotto, n: Math.min(c.domande, c.totale ?? c.banca.length), minuti: c.minuti, soglia: ESAMI.sogliaCapitolo, cap: c };
  }
  const iniziali = n => (n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join('') || '?';

  function centroEsami() {
    $('#esami-centro').hidden = false; $('#esami-prova').hidden = true;
    const c = candidato(), E = esiti();
    const cb = $('#candidato');
    const formC = (aperto) => `<form id="cand-dati" ${aperto ? '' : 'hidden'}><label class="campo"><span>Nome e cognome del personaggio</span><input name="nome" value="${esc(c.nome)}" maxlength="60" placeholder="es. Marco Rossi"></label><label class="campo"><span>Matricola</span><input name="matricola" value="${esc(c.matricola)}" maxlength="20" placeholder="es. LSPD-214"></label><label class="campo"><span>Nome Discord</span><input name="discord" value="${esc(c.discord)}" maxlength="40" placeholder="es. @marcorossi"></label><button class="btn p piccolo" style="align-self:end" type="submit">Salva</button></form>`;
    cb.innerHTML = c.nome
      ? `<span class="av">${esc(iniziali(c.nome))}</span><div class="cn"><small>Candidato</small><b>${esc(c.nome)}</b><span style="color:var(--tenue);font-size:14px">${esc(c.matricola || 'Matricola non indicata')}${c.discord ? ' · ' + esc(c.discord) : ''}</span></div><button class="btn piccolo" type="button" id="cand-mod">Modifica</button>${formC(false)}`
      : `<span class="av">?</span><div class="cn"><small>Prima di iniziare</small><b>Chi sta facendo l'esame?</b><span style="color:var(--tenue);font-size:14px">Nome e matricola compaiono nell'esito e nell'attestato.</span></div>${formC(true)}`;
    $('#cand-mod')?.addEventListener('click', () => { $('#cand-dati').hidden = !$('#cand-dati').hidden; });
    $('#cand-dati').addEventListener('submit', ev => { ev.preventDefault(); const f = new FormData(ev.target); LS.set('gu-candidato', { nome: String(f.get('nome')).trim(), matricola: String(f.get('matricola')).trim(), discord: String(f.get('discord')).trim() }); toast('Dati salvati', 'ok'); centroEsami(); });

    const fi = infoEsame('finale'), ef = E.finale;
    $('#finale-card').innerHTML = `<div><small class="eyebrow">★ Quiz finale · tutto il manuale</small><h2>${esc(fi.titolo)}</h2><p>${fi.n} domande pescate da tutti i capitoli, con casi pratici, vero o falso, risposte multiple e procedure da mettere in ordine. È l'allenamento completo sul Manuale operativo, utile per prepararsi agli esami dell'Accademia: chi lo supera ottiene l'attestato${CFG.webhookEsami || DB_ATTIVO ? ' e il risultato arriva al Comando' : ''}.</p>
      <div class="meta"><span>📝 ${fi.n} domande</span><span>⏱ ${fi.minuti} minuti</span><span>🎯 soglia ${Math.round(fi.soglia * 100)}%</span><span>🔁 tentativi: ${ef?.tentativi || 0}</span></div></div>
      <div class="finale-dx"><div class="medaglia" style="--p:${ef?.best || 0};--c:${ef?.superato ? 'var(--verde)' : 'var(--oro)'}"><div><b>${ef ? ef.best + '%' : '—'}</b><small>${ef ? 'RECORD' : 'DA FARE'}</small></div></div>
      <a class="btn p" href="#esame-finale">${ef ? 'Rifai il quiz' : 'Inizia il quiz'} →</a>${ef?.attestato ? '<a class="btn piccolo ghost" href="#attestato">🎖 Vedi attestato</a>' : ''}</div>`;
    let sup = 0;
    $('#esami-griglia').innerHTML = ESAMI.capitoli.map(cap => {
      const i = infoEsame(cap.id), e = E[cap.id]; if (e?.superato) sup++;
      return `<article class="es-card rivela${e?.superato ? ' superato' : ''}">
        <span class="badge ${e ? (e.superato ? 'ok' : 'ko') : 'nuovo'}">${e ? (e.superato ? '✓ SUPERATA' : 'NON SUPERATA') : 'NUOVA'}</span>
        <div class="es-t"><span class="n">${cap.n}</span><div><h3>${esc(cap.titolo)}</h3><div class="es-sotto">${esc(cap.sotto)}</div></div></div>
        <div class="es-info"><span>${i.n} domande · ${i.minuti} min</span><span>${e ? `record ${e.best}%` : `soglia ${Math.round(i.soglia * 100)}%`}</span></div>
        <div class="barra-best" style="--soglia:${Math.round(i.soglia * 100)}%"><i style="width:${e?.best || 0}%"></i></div>
        <a class="btn ${e?.superato ? '' : 'p'}" href="#esame-${cap.id}">${e ? 'Rifai la verifica' : 'Inizia la verifica'} →</a>
      </article>`;
    }).join('');
    $('#cap-superati').textContent = `${sup} di ${ESAMI.capitoli.length} superate`;
    aggiornaCTAEsami();
    rivela($('#v-esami'));
  }
  function aggiornaCTAEsami() {
    const E = esiti();
    const ce = $('#capi-esami'); if (ce) { const sup = ESAMI.capitoli.filter(c => E[c.id]?.superato).length; ce.textContent = E.finale?.superato ? `✓ Test quiz superato · ${sup}/${ESAMI.capitoli.length} verifiche` : sup ? `${sup} di ${ESAMI.capitoli.length} verifiche superate` : `${ESAMI.capitoli.length} verifiche e il test quiz finale`; }
    aggiornaLetti();
    $$('.cap-esame').forEach(a => { const e = E[a.dataset.esame]; a.classList.toggle('fatto', !!e?.superato); $('.ce-v', a).textContent = e ? (e.superato ? `✓ Superata · ${e.best}%` : `Record ${e.best}% · Riprova →`) : 'Inizia →'; });
  }

  // le domande con le risposte stanno nell'archivio protetto: le leggono solo i membri verificati
  let bancaPronta = ESAMI.capitoli.length > 0 && ESAMI.capitoli.every(c => c.banca && c.banca.length);
  async function caricaBanca() {
    if (bancaPronta) return true;
    const sb = await db(); if (!sb) return false;
    try {
      const { data, error } = await sb.from(T('banca_esami')).select('esame,domande');
      if (error || !Array.isArray(data)) return false;
      for (const r of data) { const c = ESAMI.capitoli.find(x => x.id === r.esame); if (c && Array.isArray(r.domande)) c.banca = r.domande; }
      bancaPronta = ESAMI.capitoli.every(c => c.banca && c.banca.length);
      return bancaPronta;
    } catch { return false; }
  }
  async function introEsame(id) {
    const info = infoEsame(id);
    if (!info) { location.hash = 'esami'; return; }
    $('#esami-centro').hidden = true; const box = $('#esami-prova'); box.hidden = false;
    if (!bancaPronta) {
      box.innerHTML = '<div class="intro-esame"><p class="intro-s">Carico le domande…</p></div>';
      if (!(await caricaBanca())) { box.innerHTML = `<div class="cmd-porta blocco"><div class="cmd-lucchetto">${LUCCHETTO}</div><small>Esami riservati</small><h2>Domande non disponibili</h2><p>Le domande d'esame si caricano solo per i membri verificati della LSPD. Accedi con Discord e riprova.</p><div class="esito-az" style="justify-content:center"><a class="btn ghost" href="#esami">Centro esami</a></div></div>`; return; }
    }
    const c = candidato(), e = esiti()[id];
    const tipi = new Set((info.finale ? ESAMI.capitoli.flatMap(x => x.banca) : info.cap.banca).map(d => d.t));
    box.innerHTML = `<div class="intro-esame">
      <small class="eyebrow">${info.finale ? '★ Esame finale · tutto il regolamento' : `Capitolo ${info.cap.n} · ${esc(info.nome)}`}</small>
      <h2>${esc(info.finale ? info.titolo : info.titolo + ' · ' + info.nome)}</h2>
      <div class="regole"><div><b>${info.n}</b><span>domande</span></div><div><b>${info.minuti}′</b><span>tempo</span></div><div><b>${Math.round(info.soglia * 100)}%</b><span>per superarlo</span></div><div><b>${e?.tentativi || 0}</b><span>tentativi fatti</span></div></div>
      <ul>
        <li>Le domande sono pescate a caso e le risposte vengono mescolate: ogni tentativo è diverso.</li>
        <li>Tipi di domanda: ${[...tipi].map(t => TIPI[t].toLowerCase()).join(', ')}.</li>
        <li>Puoi spostarti tra le domande e <b>contrassegnare</b> quelle in dubbio. Le risposte giuste si vedono solo dopo la consegna.</li>
        <li>Nelle domande a più risposte il punto vale solo se scegli <b>tutte e sole</b> quelle giuste.</li>
        <li>Allo scadere del tempo l'esame si consegna da solo. Le uscite dalla pagina vengono registrate nell'esito.</li>
        ${(info.finale && CFG.webhookEsami) || DB_ATTIVO ? '<li>L\'esito, con punteggio e tempo, viene registrato e lo vede l\'Alto Comando.</li>' : ''}
      </ul>
      <form id="intro-form" class="form-griglia" autocomplete="off">
        <label class="campo" data-campo="nome"><span>Nome e cognome del personaggio${info.finale ? ' <em>*</em>' : ''}</span><input name="nome" maxlength="60" value="${esc(c.nome)}" placeholder="es. Marco Rossi"></label>
        <label class="campo" data-campo="matricola"><span>Matricola${info.finale ? ' <em>*</em>' : ''}</span><input name="matricola" maxlength="20" value="${esc(c.matricola)}" placeholder="es. LSPD-214"></label>
        <div class="az largo"><button class="btn p" type="submit">▶ Inizia ora</button><a class="btn ghost" href="#esami">Torna al centro esami</a>${info.cap ? `<a class="btn ghost" href="#${info.cap.id}">Ripassa il capitolo</a>` : ''}</div>
      </form></div>`;
    $('#intro-form').addEventListener('submit', ev => {
      ev.preventDefault(); const f = new FormData(ev.target), nome = String(f.get('nome')).trim(), matricola = String(f.get('matricola')).trim();
      if (info.finale && (!nome || !matricola)) { if (!nome) $('[data-campo="nome"]').classList.add('errore'); if (!matricola) $('[data-campo="matricola"]').classList.add('errore'); toast('Per l\'esame finale servono nome e matricola', 'ko'); return; }
      if (nome || matricola) LS.set('gu-candidato', { ...candidato(), nome, matricola });
      iniziaProva(info, { ...candidato(), nome, matricola });
    });
  }

  /* ── svolgimento ── */
  let prova = null, timer = null;
  function prepara(d) {
    if (d.t === 'v') return { ...d, opz: ['Vero', 'Falso'], giusta: d.r ? 0 : 1 };
    if (d.t === 's') { const o = mescola(d.o.map((_, i) => i)); return { ...d, opz: o.map(i => d.o[i]), giusta: o.indexOf(d.r) }; }
    if (d.t === 'm') { const o = mescola(d.o.map((_, i) => i)); return { ...d, opz: o.map(i => d.o[i]), giuste: d.r.map(r => o.indexOf(r)).sort((a, b) => a - b) }; }
    let o; do { o = mescola(d.o.map((_, i) => i)); } while (d.o.length > 1 && o.every((v, i) => v === i));
    return { ...d, opz: o.map(i => d.o[i]), pos: o };
  }
  function domandeEsame(info) {
    if (info.finale) return mescola(ESAMI.capitoli.flatMap(c => mescola(c.banca).slice(0, ESAMI.finale.perCapitolo[c.id] || 0).map(d => ({ ...d, cap: c.n })))).map(prepara);
    return mescola(info.cap.banca).slice(0, info.n).map(d => prepara({ ...d, cap: info.cap.n }));
  }
  const giusta = (d, r) => {
    if (r == null) return false;
    if (d.t === 's' || d.t === 'v') return r === d.giusta;
    if (d.t === 'm') return r.length === d.giuste.length && [...r].sort((a, b) => a - b).every((v, i) => v === d.giuste[i]);
    return r.length === d.opz.length && r.every((k, i) => d.pos[k] === i);
  };
  const fatta = (d, r) => d.t === 'm' ? !!(r && r.length) : d.t === 'o' ? !!(r && r.length === d.opz.length) : r != null;

  function iniziaProva(info, cand) {
    const domande = domandeEsame(info);
    prova = { info, cand, domande, risposte: domande.map(() => null), segnate: new Set(), i: 0, inizio: Date.now(), fine: Date.now() + info.minuti * 60000, uscite: 0, hash: location.hash || '#esame-' + info.id };
    const box = $('#esami-prova');
    box.innerHTML = `<div class="prova">
      <div class="prova-testa"><div class="pt-t"><small>${info.finale ? 'Esame finale' : 'Capitolo ' + info.cap.n}${cand.nome ? ' · ' + esc(cand.nome) : ''}</small><b>${esc(info.finale ? info.titolo : info.nome)}</b></div>
        <div class="timer" id="timer"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg><span id="timer-t">${mmss(info.minuti * 60)}</span></div>
        <button class="btn piccolo rosso" type="button" id="consegna-alto">Consegna</button>
        <div class="prova-barra"><i id="prova-barra" style="width:0"></i></div></div>
      <div class="q-punti" id="q-punti" aria-label="Domande"></div>
      <div id="q-area"></div></div>`;
    timer = setInterval(tic, 250); tic();
    addEventListener('beforeunload', bloccaUscita);
    vaiDomanda(0);
    scrollTo({ top: 0, ...SALTA });
  }
  function bloccaUscita(e) { if (prova) { e.preventDefault(); e.returnValue = ''; } }
  function stopProva() { clearInterval(timer); timer = null; prova = null; removeEventListener('beforeunload', bloccaUscita); }
  let ultimoT = -1;
  function tic() {
    if (!prova) return;
    const rest = Math.max(0, Math.ceil((prova.fine - Date.now()) / 1000));
    if (rest !== ultimoT) { ultimoT = rest; const t = $('#timer-t'); if (t) t.textContent = mmss(rest); $('#timer')?.classList.toggle('urgente', rest <= 60); }
    if (rest <= 0) { toast('Tempo scaduto: l\'esame è stato consegnato', 'ko'); if ($('#dialogo').open) $('#dialogo').close('no'); consegna(true); }
  }
  document.addEventListener('visibilitychange', () => {
    if (!prova) return;
    if (document.hidden) prova.uscite++;
    else toast(`Uscita dalla pagina registrata (${prova.uscite})`, 'ko');
  });
  function puntini() {
    const p = prova, n = p.domande.length;
    $('#q-punti').innerHTML = p.domande.map((d, i) => `<button type="button" data-q="${i}" class="${fatta(d, p.risposte[i]) ? 'risp' : ''}${i === p.i ? ' cur' : ''}${p.segnate.has(i) ? ' flag' : ''}" aria-label="Domanda ${i + 1}">${i + 1}</button>`).join('');
    $('#prova-barra').style.width = (p.domande.filter((d, i) => fatta(d, p.risposte[i])).length / n * 100) + '%';
  }
  function vaiDomanda(i) {
    const p = prova; if (!p || i < 0 || i >= p.domande.length) return;
    p.i = i; const d = p.domande[i], r = p.risposte[i], n = p.domande.length;
    let corpo;
    if (d.t === 'o') {
      const messi = r || [], resto = d.opz.map((_, k) => k).filter(k => !messi.includes(k));
      corpo = `<p class="q-aiuto">Tocca gli elementi nell'ordine giusto. Tocca un elemento già messo per toglierlo.</p><div class="q-ordine">
        <div><h5>Da mettere in ordine</h5><div class="lista" data-lista="resto">${resto.length ? resto.map(k => `<button type="button" data-ord="${k}">${esc(d.opz[k])}</button>`).join('') : '<div class="vuota">Tutti messi ✓</div>'}</div></div>
        <div><h5>Il tuo ordine</h5><div class="lista" data-lista="messi">${messi.length ? messi.map((k, j) => `<button type="button" data-tolgo="${j}"><i>${j + 1}</i>${esc(d.opz[k])}</button>`).join('') : '<div class="vuota">Ancora vuoto</div>'}</div>${messi.length ? '<button type="button" class="btn piccolo ghost" data-azzera style="margin-top:8px">Ricomincia</button>' : ''}</div></div>`;
    } else {
      const sel = k => d.t === 'm' ? (r || []).includes(k) : r === k;
      const lettera = k => d.t === 'v' ? (k ? 'F' : 'V') : 'ABCDEFG'[k];
      corpo = `${d.t === 'm' ? '<p class="q-aiuto">Seleziona tutte le risposte giuste (può essere più di una).</p>' : ''}<div class="q-opz" data-t="${d.t}">${d.opz.map((x, k) => `<button type="button" data-k="${k}" class="${sel(k) ? 'sel' : ''}" aria-pressed="${sel(k)}"><span class="l"><span>${lettera(k)}</span></span><span>${esc(x)}</span></button>`).join('')}</div>`;
    }
    $('#q-area').innerHTML = `<div class="q-card"><div class="q-tipo"><span>Domanda ${i + 1} di ${n}</span><span class="t">${TIPI[d.t]}</span><span>Cap. ${d.cap}</span><button type="button" class="segna" aria-pressed="${p.segnate.has(i)}">⚑ ${p.segnate.has(i) ? 'Contrassegnata' : 'Contrassegna'}</button></div><p class="q-dom">${esc(d.d)}</p>${corpo}</div>
      <div class="q-nav"><button class="btn" type="button" data-nav="-1" ${i === 0 ? 'disabled' : ''}>← Precedente</button><span class="sp"></span>${i < n - 1 ? '<button class="btn p" type="button" data-nav="1">Successiva →</button>' : '<button class="btn verde" type="button" data-consegna>Consegna l\'esame ✓</button>'}</div>`;
    puntini();
  }
  $('#esami-prova').addEventListener('click', e => {
    if (!prova) {
      if (e.target.closest('#esito-rifai')) { const id = e.target.closest('#esito-rifai').dataset.id; iniziaProva(infoEsame(id), candidato()); }
      if (e.target.closest('#att-stampa')) { $('#stampa').innerHTML = $('#esami-prova .attestato').outerHTML; print(); }
      return;
    }
    const p = prova, d = p.domande[p.i];
    const t = e.target;
    if (t.closest('[data-q]')) return vaiDomanda(+t.closest('[data-q]').dataset.q);
    if (t.closest('[data-nav]')) return vaiDomanda(p.i + +t.closest('[data-nav]').dataset.nav);
    if (t.closest('[data-consegna]') || t.closest('#consegna-alto')) return consegna(false);
    if (t.closest('.segna')) { p.segnate.has(p.i) ? p.segnate.delete(p.i) : p.segnate.add(p.i); return vaiDomanda(p.i); }
    const k = t.closest('.q-opz [data-k]');
    if (k) {
      const v = +k.dataset.k;
      if (d.t === 'm') { const r = new Set(p.risposte[p.i] || []); r.has(v) ? r.delete(v) : r.add(v); p.risposte[p.i] = [...r]; }
      else p.risposte[p.i] = v;
      return vaiDomanda(p.i);
    }
    const o = t.closest('[data-ord]'); if (o) { p.risposte[p.i] = [...(p.risposte[p.i] || []), +o.dataset.ord]; return vaiDomanda(p.i); }
    const tg = t.closest('[data-tolgo]'); if (tg) { const r = [...(p.risposte[p.i] || [])]; r.splice(+tg.dataset.tolgo, 1); p.risposte[p.i] = r.length ? r : null; return vaiDomanda(p.i); }
    if (t.closest('[data-azzera]')) { p.risposte[p.i] = null; return vaiDomanda(p.i); }
  });

  let consegnando = false;
  async function consegna(auto) {
    if (!prova || (consegnando && !auto)) return;
    if (!auto) {
      const p0 = prova, nr = p0.domande.filter((d, i) => !fatta(d, p0.risposte[i])).length, ns = p0.segnate.size;
      consegnando = true;
      const ok = await chiedi('Consegnare l\'esame?', (nr ? `Hai ${nr} domand${nr === 1 ? 'a' : 'e'} senza risposta: conteranno come sbagliate. ` : 'Hai risposto a tutte le domande. ') + (ns ? `Hai ancora ${ns} domand${ns === 1 ? 'a contrassegnata' : 'e contrassegnate'}. ` : '') + 'Dopo la consegna non potrai più cambiare le risposte.', 'Consegna', 'Continua l\'esame');
      consegnando = false;
      if (!ok || prova !== p0) return;
    }
    const p = prova; stopProva();
    const esatte = p.domande.map((d, i) => giusta(d, p.risposte[i]));
    const punti = esatte.filter(Boolean).length, tot = p.domande.length, pct = Math.round(punti / tot * 100), superato = punti / tot >= p.info.soglia - 1e-9;
    const tempo = Math.min(p.info.minuti * 60, Math.round((Date.now() - p.inizio) / 1000));
    const E = esiti(), e = E[p.info.id] || { best: 0, superato: false, tentativi: 0 };
    e.tentativi++; e.best = Math.max(e.best, pct); e.superato = e.superato || superato; e.ultimo = { punti, tot, pct, data: Date.now(), tempo };
    let codice = null;
    if (p.info.finale && superato) {
      codice = 'PD-' + firma(`${p.cand.nome}|${p.cand.matricola}|${punti}|${Date.now()}`);
      if (!e.attestato || pct >= e.attestato.pct) e.attestato = { nome: p.cand.nome, matricola: p.cand.matricola, punti, tot, pct, data: Date.now(), codice };
    }
    E[p.info.id] = e; LS.set('gu-esiti', E);
    salvaDB('esiti', { esame: p.info.id, titolo: p.info.finale ? p.info.titolo : `${p.info.titolo} · ${p.info.nome}`, nome: p.cand.nome || null, matricola: p.cand.matricola || null, discord: p.cand.discord || null, punti, totale: tot, percentuale: pct, superato, tempo, uscite: p.uscite, tentativo: e.tentativi, codice });
    aggiornaCTAEsami();
    mostraEsito(p, esatte, { punti, tot, pct, superato, tempo, codice, tentativo: e.tentativi });
    if (superato) coriandoli();
    if (CFG.webhookEsami && (p.info.finale || CFG.inviaEsamiCapitolo)) {
      const st = $('#invio-stato'); st.className = 'invio-stato'; st.textContent = '⏳ Invio dell\'esito all\'Alto Comando…';
      const r = await inviaDiscord(CFG.webhookEsami, {
        username: 'LSPD · Accademia', avatar_url: avatar(), ...menzione(CFG.menzioneEsami),
        embeds: [{
          title: `${superato ? '✅' : '❌'} ${p.info.finale ? 'Esame d\'accademia' : `Verifica capitolo ${p.info.cap.n} · ${p.info.nome}`} · ${superato ? 'SUPERATO' : 'NON SUPERATO'}`,
          color: superato ? 0x2fd38a : 0xff4d5e,
          fields: [
            { name: 'Candidato', value: tronca(p.cand.nome, 100), inline: true }, { name: 'Matricola', value: tronca(p.cand.matricola, 60), inline: true }, { name: 'Discord', value: tronca(p.cand.discord, 60), inline: true },
            { name: 'Punteggio', value: `**${punti}/${tot}** (${pct}%)`, inline: true }, { name: 'Soglia', value: `${Math.round(p.info.soglia * 100)}%`, inline: true }, { name: 'Tempo', value: `${mmss(tempo)} su ${mmss(p.info.minuti * 60)}`, inline: true },
            { name: 'Uscite dalla pagina', value: String(p.uscite), inline: true }, { name: 'Tentativo n.', value: String(e.tentativi), inline: true },
            ...(codice ? [{ name: 'Codice attestato', value: '`' + codice + '`', inline: true }] : []),
          ],
          footer: { text: 'Sito LSPD · NOW V4' }, timestamp: new Date().toISOString(),
        }],
      });
      st.className = 'invio-stato ' + (r.ok ? 'ok' : 'ko');
      st.textContent = r.ok ? '✓ Esito inviato all\'Alto Comando su Discord' : '⚠ Non è stato possibile inviare l\'esito a Discord. Fai uno screenshot di questa pagina.';
    }
  }
  function testoRisposta(d, r) {
    if (r == null || (Array.isArray(r) && !r.length)) return '<em>nessuna risposta</em>';
    if (d.t === 'm') return r.map(k => esc(d.opz[k])).join(' · ');
    if (d.t === 'o') return r.map((k, j) => `${j + 1}. ${esc(d.opz[k])}`).join(' → ');
    return esc(d.opz[r]);
  }
  function testoGiusta(d) {
    if (d.t === 'm') return d.giuste.map(k => esc(d.opz[k])).join(' · ');
    if (d.t === 'o') return d.o.map((x, j) => `${j + 1}. ${esc(x)}`).join(' → ');
    return esc(d.opz[d.giusta]);
  }
  function mostraEsito(p, esatte, x) {
    const info = p.info, box = $('#esami-prova');
    const [tit, txt] = x.superato
      ? (info.finale ? ['Test quiz superato', 'Conosci bene il Manuale operativo: sei pronto per gli esami dell\'Accademia. Conserva il codice dell\'attestato.'] : x.pct === 100 ? ['Perfetto', 'Nessun errore: conosci questo capitolo alla perfezione.'] : ['Verifica superata', 'Ripassa le domande sbagliate qui sotto prima del prossimo turno.'])
      : ['Non superato', `Serviva almeno il ${Math.round(info.soglia * 100)}%. Rileggi gli articoli indicati nelle risposte sbagliate e riprova.`];
    const ref = id => { const el = document.getElementById(id); return el ? ($('.ref', el)?.textContent || 'regolamento') : 'regolamento'; };
    box.innerHTML = `<div class="prova">
      <div class="esito-card ${x.superato ? 'ok' : 'ko'}">
        <div class="esito-anello" style="--p:${x.pct}"><div><b>${x.pct}%</b><small>${x.punti}/${x.tot} giuste</small></div></div>
        <div><span class="esito-tag">${x.superato ? 'SUPERATO' : 'NON SUPERATO'}</span><h2>${tit}</h2><p>${txt}</p>
          <div class="stat-esito"><span>${esc(info.finale ? info.titolo : info.titolo + ' · ' + info.nome)}</span><span>Tempo <b>${mmss(x.tempo)}</b></span><span>Soglia <b>${Math.round(info.soglia * 100)}%</b></span><span>Uscite dalla pagina <b>${p.uscite}</b></span><span>Tentativo <b>n. ${x.tentativo}</b></span>${x.codice ? `<span>Codice <b>${x.codice}</b></span>` : ''}</div>
          <div class="esito-az">${x.superato && info.finale ? '<a class="btn verde" href="#attestato">🎖 Vedi l\'attestato</a>' : ''}<button class="btn ${x.superato ? '' : 'p'}" type="button" id="esito-rifai" data-id="${info.id}">↻ Rifai</button><a class="btn ghost" href="#esami">Centro esami</a></div>
          <div class="invio-stato" id="invio-stato"></div>
        </div>
      </div>
      <div class="revisione"><h3>Correzione</h3>${p.domande.map((d, i) => `<div class="rv ${esatte[i] ? 'ok' : 'ko'}"><div class="rv-t">${esatte[i] ? '✓' : '✗'} DOMANDA ${i + 1} · ${TIPI[d.t].toUpperCase()}</div><div class="rv-d">${esc(d.d)}</div><div class="rv-r"><span><em>La tua risposta:</em> ${testoRisposta(d, p.risposte[i])}</span>${esatte[i] ? '' : `<span><em>Risposta giusta:</em> ${testoGiusta(d)}</span>`}</div><div class="rv-s">${esc(d.s || '')} <a href="#${d.a}">${esc(ref(d.a))} →</a></div></div>`).join('')}</div>
    </div>`;
    scrollTo({ top: 0, ...SALTA });
  }

  function mostraAttestato() {
    const a = esiti().finale?.attestato;
    if (!a) { toast('L\'attestato si ottiene superando l\'esame d\'accademia', 'ko'); centroEsami(); return; }
    $('#esami-centro').hidden = true; const box = $('#esami-prova'); box.hidden = false;
    box.innerHTML = `<div class="attestato"><div class="att-foglio"><div class="att-filigrana"></div>
      <span class="emblema att-emblema"><img src="immagini/logo.png" alt="" onerror="this.remove()"><svg viewBox="0 0 150 170"><use href="#stemma"/></svg></span>
      <div class="a1">LOS SANTOS POLICE DEPARTMENT · ACCADEMIA DI POLIZIA</div>
      <h2>Attestato di idoneità</h2>
      <div class="a2">Si certifica che</div>
      <div class="nome">${esc(a.nome || '—')}</div>
      <div class="mat">MATRICOLA ${esc(a.matricola || '—')}</div>
      <p class="a3">ha superato il <b>Test Quiz finale</b> della LSPD con <b>${a.punti}/${a.tot}</b> risposte corrette (${a.pct}%), dimostrando la conoscenza del Manuale operativo LSPD.</p>
      <div class="att-righe"><div>Data<b>${dataIt(new Date(a.data))}</b></div><div>Codice di verifica<b>${esc(a.codice)}</b></div><div>Per l'Alto Comando<b>Accademia LSPD</b></div></div>
      <div class="att-sigillo">LSPD<br>★</div></div>
      <div class="att-az"><button class="btn p" type="button" id="att-stampa">🖨 Stampa o salva in PDF</button><a class="btn ghost" href="#esami">Centro esami</a></div></div>`;
  }

  /* ═════════════ CORIANDOLI ═════════════ */
  function coriandoli() {
    if (RIDOTTO) return;
    const c = $('#coriandoli'), x = c.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2);
    c.width = innerWidth * d; c.height = innerHeight * d;
    const COL = ['#3b82f6', '#7cb0ff', '#ff4d5e', '#f5b942', '#2fd38a', '#ffffff'];
    const P = Array.from({ length: 160 }, () => ({ x: c.width / 2 + (Math.random() - .5) * c.width * .3, y: c.height * .35, vx: (Math.random() - .5) * 26 * d, vy: (-Math.random() * 22 - 8) * d, r: (Math.random() * 6 + 4) * d, a: Math.random() * 6.28, va: (Math.random() - .5) * .4, col: COL[Math.floor(Math.random() * COL.length)] }));
    const t0 = performance.now();
    (function f(t) {
      const k = (t - t0) / 1000; x.clearRect(0, 0, c.width, c.height);
      for (const p of P) { p.vy += .55 * d; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - k / 3.2); x.fillStyle = p.col; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); }
      if (k < 3.3) requestAnimationFrame(f); else x.clearRect(0, 0, c.width, c.height);
    })(t0);
  }

  /* ═════════════ ALTO COMANDO (profili Discord) ═════════════ */
  const AC = (CFG.altoComando || []).filter(p => p && p.discordId);
  const INFO_GRADO = Object.fromEntries(FASCE.flatMap(([f, , g]) => g.map(([n, s, d]) => [n, { sigla: s, desc: d, fascia: f }])));
  const RUOLO_BREVE = { 'Capo della Polizia': 'Vertice del Dipartimento: decisioni strategiche e organizzazione interna.', 'Vice Capo della Polizia': 'Affianca il Capo nella guida del Dipartimento.', 'Comandante': 'Garantisce il corretto funzionamento dell\'intero corpo.', 'Capitano': 'Coordina le operazioni sul campo e supervisiona gli agenti.' };
  const avatarBase = id => { try { return `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(id) >> 22n) % 6n)}.png`; } catch { return 'https://cdn.discordapp.com/embed/avatars/0.png'; } };
  const cdnDc = (tipo, id, h, size) => h ? `https://cdn.discordapp.com/${tipo}/${id}/${h}.${h.startsWith('a_') ? 'gif' : 'png'}?size=${size}` : null;
  const profiliAC = {};
  async function profiloDiscord(id) {
    const k = 'gu-dc-' + id, c = LS.get(k, null);
    if (c && Date.now() - c.t < 6 * 3600e3) return c.p;
    try {
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 7000);
      const r = await fetch(`https://japi.rest/discord/v1/user/${encodeURIComponent(id)}`, { signal: ctl.signal }); clearTimeout(to);
      if (!r.ok) throw new Error(r.status);
      const d = (await r.json()).data || {};
      const p = { nome: d.global_name || d.username || '', utente: d.username || '', avatar: cdnDc('avatars', id, d.avatar, 256), banner: cdnDc('banners', id, d.banner, 600), colore: d.banner_color || (typeof d.accent_color === 'number' ? '#' + d.accent_color.toString(16).padStart(6, '0') : null) };
      LS.set(k, { t: Date.now(), p }); return p;
    } catch { return c ? c.p : null; }
  }
  // credito del web designer in home (separato dal Comando)
  (async () => {
    const p = await profiloDiscord('633339352491229184'); if (!p) return;
    if (p.avatar) { const im = $('#dev-img'); if (im) { im.onerror = () => { im.onerror = null; im.src = avatarBase('633339352491229184'); }; im.src = p.avatar; } }
    if (p.nome) { const n = $('#dev-nome'); if (n) n.textContent = p.nome; }
  })();
  const nomeAC = p => p.nome || profiliAC[p.discordId]?.nome || p.grado;
  const avatarAC = p => profiliAC[p.discordId]?.avatar || avatarBase(p.discordId);
  function cartaAC(p) {
    const pr = profiliAC[p.discordId], g = INFO_GRADO[p.grado] || { sigla: '', fascia: 'Alto Comando', desc: '' };
    return `<article class="ac-card${p === AC[0] ? ' oro' : ''}"${pr?.colore ? ` style="--bn:${esc(pr.colore)}"` : ''}>
      <div class="ac-banner">${pr?.banner ? `<img src="${esc(pr.banner)}" alt="" loading="lazy">` : ''}</div>
      <div class="ac-corpo">
        <div class="ac-av"><span class="ac-anello"></span><img src="${esc(avatarAC(p))}" alt="Foto profilo di ${esc(nomeAC(p))}" data-base="${esc(avatarBase(p.discordId))}"><span class="ac-ins">${INS[p.grado] ? svgGrado(p.grado) : '★'}</span></div>
        <small>${esc(g.sigla)}${g.sigla ? ' · ' : ''}${esc(g.fascia)}</small>
        <h4>${esc(p.grado)}</h4>
        <div class="ac-nome">${esc(nomeAC(p))}${pr?.utente ? `<span>@${esc(pr.utente)}</span>` : ''}</div>
        <p class="ac-ruolo">${esc(RUOLO_BREVE[p.grado] || g.desc)}</p>
        <div class="ac-az"><a class="btn piccolo" href="https://discord.com/users/${esc(p.discordId)}" target="_blank" rel="noopener">Profilo Discord ↗</a><button class="btn piccolo ghost" type="button" data-menz="${esc(p.discordId)}">Copia menzione</button></div>
      </div></article>`;
  }
  function inCarica() {
    for (const p of AC) {
      const g = $$('#piramide .grado').find(x => $('b', x)?.textContent === p.grado);
      if (!g || $('.in-carica', g)) continue;
      $('div', g).insertAdjacentHTML('beforeend', `<a class="in-carica" href="https://discord.com/users/${esc(p.discordId)}" target="_blank" rel="noopener"><img src="${esc(avatarAC(p))}" alt="" data-base="${esc(avatarBase(p.discordId))}">In carica: ${esc(nomeAC(p))}</a>`);
    }
  }
  async function renderAC() {
    const lista = $('#ac-lista');
    if (!AC.length || !lista) { $('#alto-comando')?.remove(); return; }
    for (const p of AC) { const c = LS.get('gu-dc-' + p.discordId, null); if (c) profiliAC[p.discordId] = c.p; }
    lista.innerHTML = AC.map(cartaAC).join(''); inCarica();
    const prima = JSON.stringify(AC.map(p => profiliAC[p.discordId] || null));
    const pr = await Promise.all(AC.map(p => profiloDiscord(p.discordId)));
    AC.forEach((p, i) => { if (pr[i]) profiliAC[p.discordId] = pr[i]; });
    if (JSON.stringify(AC.map(p => profiliAC[p.discordId] || null)) !== prima) { lista.innerHTML = AC.map(cartaAC).join(''); $$('#piramide .in-carica').forEach(x => x.remove()); inCarica(); }
  }
  // se una foto Discord non si carica, metto quella predefinita di Discord
  document.addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG' && i.dataset.base && i.src !== i.dataset.base) i.src = i.dataset.base; }, true);

  /* ═════════════ ARCHIVIO ONLINE (Supabase) ═════════════ */
  const DB_ATTIVO = !!(CFG.supabaseUrl && CFG.supabaseChiave);
  let _sb = null;
  function db() {
    if (!DB_ATTIVO) return Promise.resolve(null);
    if (!_sb) _sb = new Promise(res => {
      const crea = () => { try { res(window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseChiave, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true } })); } catch { res(null); } };
      if (window.supabase?.createClient) return crea();
      const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/dist/umd/supabase.js'; s.onload = crea; s.onerror = () => res(null); document.head.appendChild(s);
    });
    return _sb;
  }
  async function salvaDB(tab, riga) { const sb = await db(); if (!sb) return { ok: false }; try { const { error } = await sb.from(T(tab)).insert(riga); return { ok: !error }; } catch { return { ok: false }; } }
  const normBando = b => ({ numero: '', titolo: 'Bando', sottotitolo: '', apertoA: '', posti: 1, descrizione: '', requisiti: [], preferenziali: [], fasi: [], ...b });
  async function caricaBandiDB() {
    const sb = await db(); if (!sb) return;
    try { const { data, error } = await sb.from(T('bandi')).select('*').order('ordine', { ascending: true }); if (error || !Array.isArray(data)) return; BANDI = data.map(r => normBando({ ...(r.dati || {}), id: r.id, ordine: r.ordine })); }
    catch { return; }
    nastro(); aggiornaBandiHome(); if (vista === 'bandi' && $('#candidatura').hidden) renderBandi();
  }

  async function cambiaAttivo(id, on) {
    const b = BANDI.find(x => x.id === id); if (!b || ACC.stato !== 'comandante') return;
    if (on && !(+new Date(b.chiusura) > Date.now())) { toast('La data di chiusura è già passata: premi «Modifica» e mettine una nuova', 'ko'); return; }
    if (!(await chiedi(on ? `Avviare «${b.titolo}»?` : `Disattivare «${b.titolo}»?`, on ? `Il bando si apre subito: tutti lo vedono e possono candidarsi fino al ${dataB(b.chiusura)}.` : 'Il bando resta visibile come «In preparazione», ma non si accettano più candidature finché non lo riavvii.', on ? 'Avvia ora' : 'Disattiva', 'Annulla'))) return;
    const sb = await db(); if (!sb) return;
    const { id: _id, ordine: _o, ...dati } = b;
    dati.attivo = on; if (on) dati.apertura = new Date().toISOString();
    const { error } = await sb.from(T('bandi')).update({ dati, aggiornato: new Date().toISOString() }).eq('id', id);
    if (error) { toast('Non riesco a cambiare il bando: ' + error.message, 'ko'); return; }
    toast(on ? 'Bando avviato ✓ Ora è aperto a tutti' : 'Bando disattivato ✓ Ora è «In preparazione»', on ? 'ok' : 'ok');
    if (on) coriandoli?.();
    await caricaBandiDB();
    if (vista === 'comando' && C.utente) { await caricaCmd(sb); renderCmd(); }
  }
  document.addEventListener('click', e => { const x = e.target.closest('[data-battiva]'); if (x) { e.preventDefault(); e.stopPropagation(); cambiaAttivo(x.dataset.battiva, x.dataset.on === '1'); } }, true);

  /* ═════════════ ACCADEMIA · solo membri LSPD (il contenuto sta nell'archivio protetto) ═════════════ */
  const GIORNI = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
  let ACCAD = null, accTimer = null;
  async function accademia() {
    const box = $('#accademia'); if (!box) return;
    if (!ACCAD) {
      box.innerHTML = '<p class="intro-s">Carico l\'accademia…</p>';
      try { const sb = await db(); const { data } = await sb.from(T('riservati')).select('dati').eq('id', 'accademia').maybeSingle(); ACCAD = data?.dati || null; } catch {}
      if (!ACCAD) { box.innerHTML = `<div class="cmd-porta blocco"><div class="cmd-lucchetto">${LUCCHETTO}</div><small>Accademia riservata</small><h2>Contenuto non disponibile</h2><p>Calendario e percorso dell'accademia si caricano solo per i membri verificati della LSPD. Accedi con Discord e riprova.</p></div>`; return; }
    }
    await Promise.all([caricaMioLibretto(), caricaComunicazioni()]);
    renderAccademia();
    clearInterval(accTimer); accTimer = setInterval(() => { if (vista === 'accademia' && !document.hidden) aggiornaProssima(); }, 1000);
  }
  function lezioniDa(now) {
    const out = [];
    for (const l of ACCAD.lezioni || []) {
      const [hi, mi] = l.inizio.split(':').map(Number), [hf, mf] = l.fine.split(':').map(Number);
      for (let k = 0; k < 8; k++) {
        const d = new Date(now); d.setDate(now.getDate() + k); if (d.getDay() !== l.g) continue;
        const ini = new Date(d); ini.setHours(hi, mi, 0, 0); const fin = new Date(d); fin.setHours(hf, mf, 0, 0);
        if (fin <= now) continue;
        out.push({ ...l, ini, fin }); break;
      }
    }
    return out.sort((a, b) => a.ini - b.ini);
  }
  function aggiornaProssima() {
    const el = $('#acc-prox'); if (!el || !ACCAD) return;
    const now = new Date(), [p, dopo] = lezioniDa(now); if (!p) { el.innerHTML = '<small>Prossima lezione</small><b>Nessuna in calendario</b>'; return; }
    const inCorso = now >= p.ini, oggi = p.ini.toDateString() === now.toDateString();
    const giorno = oggi ? 'Oggi' : (p.ini - now < 2 * 864e5 && new Date(now.getTime() + 864e5).toDateString() === p.ini.toDateString()) ? 'Domani' : GIORNI[p.g];
    el.dataset.stato = inCorso ? 'corso' : (p.ini - now < 36e5 ? 'presto' : '');
    el.innerHTML = `<small>${inCorso ? '● Lezione in corso' : 'Prossima lezione'}</small>
      <b>${esc(giorno)} · ${esc(p.inizio)}–${esc(p.fine)}</b><span class="acc-tipo ${esc(p.tipo.toLowerCase())}">${esc(p.tipo)}</span>
      <div class="acc-cd">${inCorso ? `Finisce tra <em>${quanto(p.fin - now)}</em>` : `Inizia tra <em>${quanto(p.ini - now)}</em>`}</div>
      ${!inCorso && p.ini - now < 36e5 ? '<p class="acc-avviso">Mettiti in divisa e raggiungi il desk: si entra con 5–10 minuti di anticipo.</p>' : dopo ? `<p class="acc-dopo">Poi: ${esc(GIORNI[dopo.g])} ${esc(dopo.inizio)} · ${esc(dopo.tipo)}</p>` : ''}`;
  }
  const LIB_VUOTO = { lezioni: ['', '', ''], rapporti: ['', '', '', '', ''], assunto: '' };
  const LIB = { dati: null, salvato: null, controllo: null, nota: '', da: '', sporco: false, caricato: false };
  const NOMI_LEZ = ['Teorico 1', 'Teorico 2', 'Pratico'];
  const CTRL = { da_controllare: ['Da controllare', 'var(--giallo)'], corretto: ['Corretto ✓', 'var(--verde)'], non_corrisponde: ['Non corrisponde ✗', 'var(--rosso)'] };
  const libDati = () => ({ ...LIB_VUOTO, ...(LIB.dati || LS.get('lspd-libretto', null) || {}) });
  function statLib(L) {
    L = { ...LIB_VUOTO, ...(L || {}) };
    const verdi = L.lezioni.filter(x => x === 'verde').length, pos = L.rapporti.filter(x => x === 'pos').length, fatti = L.rapporti.filter(Boolean).length;
    const giorni = L.assunto ? Math.max(0, Math.floor((Date.now() - new Date(L.assunto)) / 864e5)) : null;
    const ok = [verdi >= 3, giorni != null && giorni >= 14, fatti >= 5 && pos >= 4];
    return { L, verdi, pos, fatti, giorni, ok, pronto: ok.every(Boolean), manca: [!ok[0] && 'bollini verdi', !ok[1] && '14 giorni di affiancamento', !ok[2] && '5 rapporti (almeno 4 positivi)'].filter(Boolean) };
  }
  async function caricaMioLibretto() {
    if (LIB.caricato) return; LIB.caricato = true;
    try {
      const sb = await db(); const uid = (await sb.auth.getSession()).data.session?.user?.id; if (!uid) throw 0;
      const { data } = await sb.from(T('libretti')).select('*').eq('user_id', uid).maybeSingle();
      if (data) Object.assign(LIB, { dati: data.dati, salvato: data.salvato, controllo: data.controllo, nota: data.nota_comando || '', da: data.controllato_da || '' });
    } catch {}
    const bozza = LS.get('lspd-libretto-bozza', null);
    if (bozza) { LIB.dati = bozza; LIB.sporco = true; }
  }
  function libretto() {
    const { L, verdi, pos, fatti, giorni, pronto, manca } = statLib(libDati());
    const [ct, cc] = CTRL[LIB.controllo] || [];
    const stato = LIB.sporco ? '<b class="lib-sporco">● Modifiche non salvate</b>' : LIB.salvato ? `<b class="lib-ok">✓ Salvato ${esc(quandoBreve(LIB.salvato))}</b>` : '<b class="lib-sporco">Non ancora inviato al Comando</b>';
    return `<div class="acc-lib">
      <div class="acc-lib-c"><h4>Lezioni <small>${verdi}/3 verdi</small></h4><div class="acc-slot">${L.lezioni.map((x, i) => `<button type="button" class="bol ${x}" data-lib="l${i}" title="Tocca per cambiare">${NOMI_LEZ[i]}<i></i></button>`).join('')}</div></div>
      <div class="acc-lib-c"><h4>Affiancamento <small>${giorni == null ? 'da iniziare' : `${giorni} giorni su 14`}</small></h4><label class="acc-data">Assunto il <input type="date" data-lib="assunto" value="${esc(L.assunto)}" max="${new Date().toISOString().slice(0, 10)}"></label><div class="acc-barra"><span style="width:${Math.min(100, (giorni || 0) / 14 * 100)}%"></span></div></div>
      <div class="acc-lib-c"><h4>Rapporti <small>${pos} positivi su ${fatti}/5</small></h4><div class="acc-slot r">${L.rapporti.map((x, i) => `<button type="button" class="rap ${x}" data-lib="r${i}" title="Tocca per cambiare">${x === 'pos' ? '✓' : x === 'neg' ? '✗' : i + 1}</button>`).join('')}</div></div>
      <div class="acc-lib-esito ${pronto ? 'pronto' : ''}">${pronto ? '🎓 Requisiti raggiunti: puoi essere convocato per l\'esame pratico su strada.' : `Ti mancano: ${manca.join(', ')}.`}</div>
      <div class="acc-lib-salva"><div class="lib-stato">${stato}${LIB.salvato ? `<span>Controllo del Comando: <em class="pill st" style="--sc:${cc}">${esc(ct || '')}</em>${LIB.da && LIB.controllo !== 'da_controllare' ? ` · da ${esc(LIB.da)}` : ''}</span>${LIB.nota ? `<span class="lib-nota">💬 ${esc(LIB.nota)}</span>` : ''}` : ''}</div>
        <button class="btn p" type="button" data-lib-salva ${LIB.sporco || !LIB.salvato ? '' : 'disabled'}>💾 Salva libretto</button></div>
      <p class="acc-lib-n">Quando salvi, il Comando vede il tuo libretto e ogni modifica resta registrata con data e ora. I bollini ufficiali li assegna l'H.R.: segna solo quelli veri.</p>
    </div>`;
  }
  const ridisegnaLib = () => { const el = $('#acc-libretto'); if (el) el.innerHTML = libretto(); };
  document.addEventListener('click', async e => {
    if (e.target.closest('[data-lib-salva]')) {
      const btn = e.target.closest('[data-lib-salva]'); btn.disabled = true;
      try {
        const sb = await db(); const s = (await sb.auth.getSession()).data.session;
        if (!s) { toast('Accedi con Discord per salvare il libretto', 'ko'); btn.disabled = false; return; }
        const { data, error } = await sb.from(T('libretti')).upsert({ user_id: s.user.id, discord_nome: ACC.utente?.nome || null, avatar: ACC.utente?.avatar || null, dati: libDati() }).select().maybeSingle();
        if (error) { toast('Salvataggio non riuscito: ' + error.message, 'ko'); btn.disabled = false; return; }
        Object.assign(LIB, { dati: data?.dati || libDati(), salvato: data?.salvato || new Date().toISOString(), controllo: data?.controllo || 'da_controllare', nota: data?.nota_comando || '', da: data?.controllato_da || '', sporco: false });
        LS.set('lspd-libretto-bozza', null); toast('Libretto salvato ✓ Il Comando può vederlo', 'ok'); ridisegnaLib();
      } catch { toast('Salvataggio non riuscito', 'ko'); btn.disabled = false; }
      return;
    }
    const b = e.target.closest('[data-lib]'); if (!b || b.tagName === 'INPUT') return;
    const L = libDati(), k = b.dataset.lib, i = +k.slice(1);
    if (k[0] === 'l') { const giro = ['', 'verde', 'giallo', 'rosso']; L.lezioni = [...L.lezioni]; L.lezioni[i] = giro[(giro.indexOf(L.lezioni[i]) + 1) % giro.length]; }
    if (k[0] === 'r') { const giro = ['', 'pos', 'neg']; L.rapporti = [...L.rapporti]; L.rapporti[i] = giro[(giro.indexOf(L.rapporti[i]) + 1) % giro.length]; }
    LIB.dati = L; LIB.sporco = true; LS.set('lspd-libretto-bozza', L); ridisegnaLib();
  });
  document.addEventListener('change', e => {
    const d = e.target.closest('[data-lib="assunto"]'); if (!d) return;
    if (d.value && new Date(d.value) > new Date()) { toast('La data di assunzione non può essere nel futuro', 'ko'); d.value = libDati().assunto; return; }
    const L = { ...libDati(), assunto: d.value }; LIB.dati = L; LIB.sporco = true; LS.set('lspd-libretto-bozza', L); ridisegnaLib();
  });
  /* ── comunicazioni: Accademia (le scrive il Comando) e reparti (Comando e responsabile del reparto) ── */
  let COM = [];
  const COM_VISTO = () => LS.get('lspd-com-visto', 0);
  const REP_VISTO = () => LS.get('lspd-repcom-visto', 0);
  const sezCom = c => c.sezione || 'accademia';
  async function caricaComunicazioni() {
    try { const sb = await db(); const { data, error } = await sb.from(T('comunicazioni')).select('*').order('fissata', { ascending: false }).order('creato', { ascending: false }).limit(120); COM = error || !Array.isArray(data) ? [] : data; } catch { COM = []; }
    COM.sort((a, b) => (b.fissata === true) - (a.fissata === true) || new Date(b.creato) - new Date(a.creato));
  }
  // testo incollato da Discord: **grassetto**, __sottolineato__, *corsivo*, # titoli, elenchi e citazioni
  function discordMd(t) {
    const riga = s => esc(s).replace(/&lt;@(?:&amp;|!)?\d+&gt;/g, '').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/__(.+?)__/g, '<u>$1</u>').replace(/~~(.+?)~~/g, '<s>$1</s>').replace(/(^|[^*\w])\*(?!\s)([^*]+?)\*(?!\*)/g, '$1<i>$2</i>');
    const out = []; let lista = false, vuota = false;
    for (let r of String(t || '').replace(/\r/g, '').split('\n')) {
      let cit = false; if (/^\s*>\s?/.test(r)) { cit = true; r = r.replace(/^\s*>\s?/, ''); }
      const li = r.match(/^\s*[*-]\s+(.*)$/), h = r.match(/^\s*(#{1,3})\s+(.*?)\s*#*\s*$/);
      if (li) { if (!lista) { out.push('<ul>'); lista = true; } out.push(`<li${cit ? ' class="cit"' : ''}>${riga(li[1])}</li>`); vuota = false; continue; }
      if (lista) { out.push('</ul>'); lista = false; }
      if (!r.trim()) { if (!vuota && out.length) out.push('<p class="spazio"></p>'); vuota = true; continue; }
      vuota = false;
      if (h) { out.push(`<h${h[1].length + 3}>${riga(h[2])}</h${h[1].length + 3}>`); continue; }
      out.push(`<p${cit ? ' class="cit"' : ''}>${riga(r)}</p>`);
    }
    if (lista) out.push('</ul>');
    return out.join('');
  }
  function blocchiCom(sez = 'accademia') {
    const cmd = puoScrivereCom(sez), visto = sez === 'accademia' ? COM_VISTO() : REP_VISTO();
    const form = cmd ? `<details class="com-nuova" id="com-box-${sez}"><summary>＋ Nuova comunicazione</summary>
      <form id="com-form-${sez}" class="com-form" data-sez="${sez}" novalidate>
        <label class="campo largo"><span>Titolo <em>*</em></span><input name="titolo" maxlength="120" required placeholder="${sez === 'accademia' ? 'es. 📚 Calendario lezioni della settimana' : 'es. 🚓 Addestramento di sabato'}"></label>
        <label class="campo largo"><span>Testo <em>*</em></span><textarea name="testo" rows="9" maxlength="6000" required placeholder="Puoi incollare il testo da Discord: **grassetto**, __sottolineato__, elenchi con * e citazioni con >. Le menzioni dei ruoli vengono tolte da sole."></textarea></label>
        <label class="campo"><span>Firma</span><input name="firma" maxlength="120" value="${esc(LS.get('lspd-com-firma-' + sez, LS.get('lspd-com-firma', '')))}" placeholder="es. Responsabile ${sez === 'accademia' ? 'H.R. Team' : sez.toUpperCase()} · Cpt. Rossi"></label>
        <label class="com-check"><input type="checkbox" name="fissata"> 📌 Metti in evidenza (resta in cima)</label>
        <div class="com-az"><button class="btn ghost" type="button" data-com-annulla>Annulla</button><button class="btn p" type="submit">📢 Pubblica</button></div>
      </form></details>` : '';
    const lista = COM.filter(c => sezCom(c) === sez).map(c => { const nuova = new Date(c.creato) > new Date(visto || 0) && visto, lunga = (c.testo || '').length > 700; return `<article class="com${c.fissata ? ' fissa' : ''}${nuova ? ' nuova' : ''}" data-com="${esc(c.id)}">
        <div class="com-testa"><span class="com-ico">${c.fissata ? '📌' : '📢'}</span><div><b>${esc(c.titolo)}</b><small>${quando(c.creato)}${c.autore ? ` · pubblicata da ${esc(c.autore)}` : ''}${c.modificato ? ` · modificata ${quando(c.modificato)}` : ''}</small></div>${nuova ? '<em class="com-new">Nuova</em>' : ''}</div>
        <div class="com-corpo${lunga ? ' lunga' : ''}">${discordMd(c.testo)}</div>${lunga ? '<button class="com-tutto" type="button" data-com-tutto>Leggi tutto ↓</button>' : ''}
        ${c.firma ? `<p class="com-firma">${esc(c.firma)}</p>` : ''}
        ${cmd ? `<div class="com-gest"><button class="btn piccolo" type="button" data-com-mod="${esc(c.id)}">✏️ Modifica</button><button class="btn piccolo ghost" type="button" data-com-pin="${esc(c.id)}">${c.fissata ? 'Togli dall\'evidenza' : '📌 Metti in evidenza'}</button><button class="btn piccolo ghost" type="button" data-com-del="${esc(c.id)}">🗑 Elimina</button></div>` : ''}
      </article>`; }).join('');
    return form + (lista || '<p class="intro-s">Nessuna comunicazione per ora.</p>');
  }
  const ridisegnaCom = () => {
    const a = $('#acc-com'); if (a) { a.innerHTML = blocchiCom('accademia'); rivela(a); }
    const r = $('#rep-com'); if (r) { r.innerHTML = blocchiCom(REP.id); rivela(r); }
  };
  function segnaComLette() {
    const ultima = COM.filter(c => sezCom(c) === 'accademia').reduce((m, c) => Math.max(m, +new Date(c.creato)), 0);
    if (!COM_VISTO()) LS.set('lspd-com-visto', ultima || Date.now());
    else setTimeout(() => { if (vista === 'accademia') LS.set('lspd-com-visto', Math.max(ultima, COM_VISTO())); }, 4000);
    const nb = $('#nav-acc'); if (nb) nb.hidden = true;
  }
  function segnaRepLette() {
    const ultima = COM.filter(c => sezCom(c) !== 'accademia').reduce((m, c) => Math.max(m, +new Date(c.creato)), 0);
    if (!REP_VISTO()) LS.set('lspd-repcom-visto', ultima || Date.now());
    else setTimeout(() => { if (vista === 'reparti' && REP.scheda === 'comunicazioni') LS.set('lspd-repcom-visto', Math.max(ultima, REP_VISTO())); }, 4000);
    const nb = $('#nav-rep'); if (nb) nb.hidden = true;
  }
  let comContate = false;
  async function contaComunicazioni() {
    if (comContate || !DB_ATTIVO || !['membro', 'comandante'].includes(ACC.stato)) return; comContate = true;
    try {
      const sb = await db(); const { data } = await sb.from(T('comunicazioni')).select('*').order('creato', { ascending: false }).limit(120);
      const L = data || [], va = COM_VISTO(), vr = REP_VISTO();
      const na = va ? L.filter(c => sezCom(c) === 'accademia' && new Date(c.creato) > new Date(va)).length : 0;
      const nr = vr ? L.filter(c => sezCom(c) !== 'accademia' && new Date(c.creato) > new Date(vr)).length : 0;
      const ba = $('#nav-acc'); if (ba && na && vista !== 'accademia') { ba.hidden = false; ba.textContent = na; }
      const br = $('#nav-rep'); if (br && nr && vista !== 'reparti') { br.hidden = false; br.textContent = nr; }
      if (na + nr) toast(na + nr === 1 ? `📢 C'è una nuova comunicazione ${na ? 'in Accademia' : 'nei Reparti'}` : `📢 Ci sono ${na + nr} nuove comunicazioni (Accademia ${na} · Reparti ${nr})`, 'ok');
    } catch {}
  }
  document.addEventListener('click', async e => {
    const tt = e.target.closest('[data-com-tutto]'); if (tt) { const c = tt.previousElementSibling; c.classList.toggle('aperta'); tt.textContent = c.classList.contains('aperta') ? 'Riduci ↑' : 'Leggi tutto ↓'; return; }
    const an = e.target.closest('[data-com-annulla]');
    if (an) { const box = an.closest('.com-nuova'), f = $('form', box); f.reset(); delete f.dataset.id; box.open = false; $('summary', box).textContent = '＋ Nuova comunicazione'; return; }
    const m = e.target.closest('[data-com-mod]');
    if (m) { const c = COM.find(x => String(x.id) === m.dataset.comMod); if (!c || !puoScrivereCom(sezCom(c))) return; const sz = sezCom(c), f = $('#com-form-' + sz), box = $('#com-box-' + sz); if (!f) return; f.dataset.id = c.id; f.titolo.value = c.titolo; f.testo.value = c.testo; f.firma.value = c.firma || ''; f.fissata.checked = !!c.fissata; box.open = true; $('summary', box).textContent = '✏️ Modifica comunicazione'; box.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const p = e.target.closest('[data-com-pin]');
    if (p) { const c = COM.find(x => String(x.id) === p.dataset.comPin); if (!c || !puoScrivereCom(sezCom(c))) return; const sb = await db(); const { error } = await sb.from(T('comunicazioni')).update({ fissata: !c.fissata }).eq('id', c.id); if (error) { toast('Non riuscito: ' + error.message, 'ko'); return; } await caricaComunicazioni(); ridisegnaCom(); toast(c.fissata ? 'Tolta dall\'evidenza' : '📌 Messa in evidenza', 'ok'); return; }
    const d = e.target.closest('[data-com-del]');
    if (d) { const c = COM.find(x => String(x.id) === d.dataset.comDel); if (!c || !puoScrivereCom(sezCom(c))) return; if (!(await chiedi('Eliminare la comunicazione?', `«${c.titolo}» sparisce per tutti. Non si può annullare.`, 'Elimina', 'Annulla'))) return; const sb = await db(); const { error } = await sb.from(T('comunicazioni')).delete().eq('id', c.id); if (error) { toast('Non riuscito: ' + error.message, 'ko'); return; } await caricaComunicazioni(); ridisegnaCom(); toast('Comunicazione eliminata', 'ok'); }
  });
  document.addEventListener('submit', async e => {
    if (!e.target.classList.contains('com-form')) return; e.preventDefault();
    const f = e.target, sez = f.dataset.sez || 'accademia', g = k => String(f[k].value || '').trim();
    if (!puoScrivereCom(sez)) return;
    if (!g('titolo') || !g('testo')) { toast('Scrivi titolo e testo', 'ko'); return; }
    const riga = { titolo: g('titolo'), testo: g('testo'), firma: g('firma') || null, fissata: f.fissata.checked };
    if (sez !== 'accademia') riga.sezione = sez;
    LS.set('lspd-com-firma-' + sez, g('firma'));
    const sb = await db(); const q = f.dataset.id ? sb.from(T('comunicazioni')).update(riga).eq('id', f.dataset.id) : sb.from(T('comunicazioni')).insert(riga);
    const { error } = await q; if (error) { toast('Pubblicazione non riuscita: ' + error.message, 'ko'); return; }
    toast(f.dataset.id ? 'Comunicazione aggiornata ✓' : `📢 Comunicazione pubblicata: la vedono tutti i membri${sez === 'accademia' ? '' : ' nella sezione ' + sez.toUpperCase()}`, 'ok');
    await caricaComunicazioni(); ridisegnaCom(); if (!f.dataset.id) coriandoli();
  });

  /* ═════════════ REPARTI · H.S.U. e MARY (solo membri: i testi stanno nell'archivio protetto) ═════════════ */
  const REPARTI = { hsu: ['H.S.U.', '🚓', 'High Speed Unit', '#22d3ee'], mary: ['MARY', '🏍️', 'Unità motociclistica', '#ff9f43'], asd: ['A.S.D.', '🚁', 'Air Support Division', '#a78bfa'] };
  const REP_FOTO = {
    hsu: [['hsu-fronte', 'H.S.U. · supercar di servizio'], ['hsu-centrale', 'H.S.U. davanti alla centrale'], ['hsu-profilo', 'H.S.U. · pattuglia ad alta velocità'], ['hsu-alberi', 'H.S.U. in pattuglia']],
    mary: [['mary-corsa', 'MARY · unità motociclistica in azione'], ['mary-centrale', 'MARY · motociclista davanti alla centrale']],
    asd: [['asd-eliporto', 'A.S.D. · elicottero sull\'eliporto'], ['asd-pilota', 'A.S.D. · pilota pronto al decollo'], ['asd-retro', 'A.S.D. · controlli prima del volo'], ['asd-pilota-fianco', 'A.S.D. · equipaggio di volo'], ['asd-911', 'A.S.D. · Dial 911'], ['elicottero-fianco', 'Elicottero A.S.D. in servizio'], ['elicottero-tramonto', 'A.S.D. · volo al tramonto'], ['elicottero-palazzi', 'A.S.D. · sorvolo della città']],
  };
  const REP = { id: 'hsu', scheda: 'comunicazioni', dati: {}, membri: [], corsi: [], miei: [], caricato: false, corso: null };
  const puoScrivereCom = sez => ACC.stato === 'comandante' || (sez !== 'accademia' && REP.miei.includes(sez));
  const gestisco = r => ACC.stato === 'comandante' || REP.miei.includes(r);
  async function caricaReparti(forza) {
    if (REP.caricato && !forza) return; REP.caricato = true;
    const sb = await db(); if (!sb) return;
    try {
      const [d, m, c, mi] = await Promise.all([
        sb.from(T('riservati')).select('id,dati'),
        sb.from(T('reparto_membri')).select('*').order('aggiunto', { ascending: true }),
        sb.from(T('reparto_corsi')).select('*'),
        sb.rpc(T('miei_reparti')),
      ]);
      REP.dati = {}; for (const r of d.data || []) if (String(r.id).startsWith('reparto-')) REP.dati[r.id.slice(8)] = r.dati;
      REP.membri = m.data || []; REP.corsi = c.data || []; REP.miei = Array.isArray(mi.data) ? mi.data : [];
    } catch {}
  }
  async function reparti(id) {
    const box = $('#reparti'); if (!box) return;
    if (id && REPARTI[id]) REP.id = id;
    if (!REP.caricato) box.innerHTML = '<p class="intro-s">Carico i reparti…</p>';
    await Promise.all([caricaReparti(), COM.length ? null : caricaComunicazioni()]);
    if (!Object.keys(REP.dati).length && !REP.membri.length) { box.innerHTML = `<div class="cmd-porta blocco"><div class="cmd-lucchetto">${LUCCHETTO}</div><small>Reparti riservati</small><h2>Contenuto non disponibile</h2><p>Le sezioni dei reparti si caricano solo per i membri verificati della LSPD. Accedi con Discord e riprova.</p></div>`; return; }
    if (REP.scheda === 'gestione' && !gestisco(REP.id)) REP.scheda = 'comunicazioni';
    renderReparto();
  }
  const membriRep = r => REP.membri.filter(m => m.reparto === r);
  const ruoliRep = r => (REP.dati[r]?.gerarchia || []).map(x => x[0]);
  function totCorso(D, c) { return (D?.corso?.aree || []).reduce((t, [k, , max]) => t + Math.min(max, Math.max(0, +(c?.punteggi?.[k] ?? 0) || 0)), 0); }
  function giorniCorso(c) { return c?.inizio ? Math.max(0, Math.floor((Date.now() - new Date(c.inizio)) / 864e5)) : null; }
  function renderReparto() {
    const id = REP.id, [sig, emo, nome, col] = REPARTI[id], D = REP.dati[id] || {}, ges = gestisco(id);
    const canali = [['comunicazioni', '📌', 'comunicazioni'], ['manuale', '📖', 'manuale operativo'], ['regolamento', '📖', 'regolamento'], ['gerarchia', '👮', 'gerarchia interna'], ...(ges ? [['gestione', '🛠️', 'gestione']] : []), ['addestramento', emo, 'addestramento']];
    const nuove = COM.filter(c => sezCom(c) === id && REP_VISTO() && new Date(c.creato) > new Date(REP_VISTO())).length;
    $('#reparti').innerHTML = `
      <div class="rep-scelta">${Object.entries(REPARTI).map(([k, [s, e, n, c]]) => `<button type="button" class="rep-card${k === id ? ' on' : ''}" data-rep="${k}" style="--rc:${c}"><span class="rep-emo">${e}</span><span><b>${s}</b><small>${n} · ${membriRep(k).length} ${membriRep(k).length === 1 ? 'membro' : 'membri'}</small></span>${REP.miei.includes(k) && ACC.stato !== 'comandante' ? '<em>Responsabile</em>' : ''}</button>`).join('')}</div>
      <div class="rep-corpo" style="--rc:${col}">
        <nav class="rep-canali" aria-label="Canali ${esc(sig)}"><div class="rep-cat">${emo} ${esc(sig)}</div>${canali.map(([k, e, t]) => `<button type="button" data-rcan="${k}" class="${REP.scheda === k ? 'on' : ''}"><span class="hash">#</span>${e} ${esc(t)}${k === 'comunicazioni' && nuove ? `<i class="rep-n">${nuove}</i>` : ''}${k === 'gestione' ? ' 🔒' : ''}</button>`).join('')}</nav>
        <div class="rep-vista">${(REP_FOTO[id]?.[0] ? `immagini/foto/${REP_FOTO[id][0][0]}.jpg` : D.foto) ? `<div class="rep-banner" style="background-image:url('${esc(REP_FOTO[id]?.[0] ? `immagini/foto/${REP_FOTO[id][0][0]}.jpg` : D.foto)}')"><span>${emo} ${esc(sig)}</span><b>${esc(nome)}</b></div>` : ''}${(REP_FOTO[id] || []).length > 1 ? `<div class="rep-foto">${REP_FOTO[id].map(([n, t], i) => `<button type="button" data-rfoto="${i}" aria-label="${esc(t)}"><img src="immagini/foto/mini/${n}.jpg" alt="" loading="lazy"></button>`).join('')}</div>` : ''}${D.missione ? `<p class="rep-missione">${esc(D.missione)}</p>` : ''}${schedaRep(id, D, ges)}</div>
      </div>`;
    rivela();
    if (REP.scheda === 'comunicazioni') segnaRepLette();
  }
  const prossimamente = (cosa, sig) => `<div class="rep-vuoto"><span>📄</span><b>${esc(cosa)} ${esc(sig)} in arrivo</b><p>Sarà pubblicato qui appena il reparto lo consegna.</p></div>`;
  function schedaRep(id, D, ges) {
    const sig = REPARTI[id][0], S = REP.scheda;
    if (S === 'comunicazioni') return `<div id="rep-com">${blocchiCom(id)}</div>`;
    if (S === 'manuale') return D.manuale ? `<div class="rep-doc"><div class="rep-doc-t"><small>${esc(D.manuale.versione || '')}</small><h3>${esc(D.manuale.titolo)}</h3></div>${D.manuale.nota ? `<div class="box nota"><b class="e">NOTA</b><p>${esc(D.manuale.nota)}</p></div>` : ''}
      <div class="rep-indice">${D.manuale.capitoli.map(([t], i) => `<a href="#" data-rvai="rm-${i}">${esc(t)}</a>`).join('')}</div>
      ${D.manuale.capitoli.map(([t, x], i) => `<article class="rep-art rivela" id="rm-${i}"><h4>${esc(t)}</h4><div class="com-corpo">${discordMd(x)}</div></article>`).join('')}</div>` : prossimamente('Manuale operativo', sig);
    if (S === 'regolamento') return D.regolamento ? `<div class="rep-doc"><div class="rep-doc-t"><small>LSPD · ${esc(sig)}</small><h3>${esc(D.regolamento.titolo)}</h3></div>${D.regolamento.articoli.map(([t, x]) => `<article class="rep-art rivela"><h4>${esc(t)}</h4><div class="com-corpo">${discordMd(x)}</div></article>`).join('')}</div>` : prossimamente('Regolamento', sig);
    if (S === 'gerarchia') {
      const M = membriRep(id), ruoli = ruoliRep(id), altri = [...new Set(M.map(m => m.ruolo).filter(r => !ruoli.includes(r)))];
      const lista = [...(D.gerarchia || []), ...altri.map(r => [r, ''])];
      if (!lista.length) return prossimamente('Gerarchia interna', sig);
      return `<ol class="rep-gerarchia">${lista.map(([r, f], i) => { const chi = M.filter(m => m.ruolo === r); return `<li class="rivela"><span class="rg-n">${i + 1}</span><div><b>${esc(r)}</b>${f ? `<small>${esc(f)}</small>` : ''}<div class="rg-chi">${chi.map(m => `<a class="in-carica" href="https://discord.com/users/${esc(m.discord_id)}" target="_blank" rel="noopener"><img src="${esc(avatarBase(m.discord_id))}" alt="">${esc(m.nome)}</a>`).join('') || '<em>Nessuno al momento</em>'}</div></div></li>`; }).join('')}</ol>`;
    }
    if (S === 'gestione' && ges) {
      const M = membriRep(id), ruoli = ruoliRep(id);
      return `<p class="intro-s">Aggiungi chi entra nel reparto e assegna il ruolo: compare subito nella gerarchia interna. Per le reclute in corso puoi segnare inizio e valutazione: ogni recluta vede solo la sua.</p>
        <form class="rep-add riquadro" id="rep-add" novalidate>
          <label class="campo"><span>ID Discord <em>*</em></span><input name="did" inputmode="numeric" maxlength="20" placeholder="es. 123456789012345678"></label>
          <label class="campo"><span>Nome del personaggio <em>*</em></span><input name="nome" maxlength="60" placeholder="es. Marco Rossi"></label>
          <label class="campo"><span>Ruolo <em>*</em></span>${ruoli.length ? `<select name="ruolo">${[...ruoli].reverse().map(r => `<option>${esc(r)}</option>`).join('')}</select>` : '<input name="ruolo" maxlength="40" placeholder="es. Operatore MARY">'}</label>
          <button class="btn p" type="submit">＋ Aggiungi al reparto</button>
        </form>
        <div class="rep-membri">${M.map(m => { const c = REP.corsi.find(x => x.reparto === id && x.discord_id === m.discord_id), tot = totCorso(D, c), gg = giorniCorso(c), recl = /recluta/i.test(m.ruolo); return `<article class="rep-m">
          <div class="cmd-v-t"><img src="${esc(avatarBase(m.discord_id))}" alt=""><div><b>${esc(m.nome)}</b><small><a href="https://discord.com/users/${esc(m.discord_id)}" target="_blank" rel="noopener">profilo Discord</a>${m.aggiunto_da ? ` · aggiunto da ${esc(m.aggiunto_da)}` : ''}</small></div>
            ${ruoli.length ? `<select data-rruolo="${esc(m.id)}">${[...ruoli].reverse().map(r => `<option${r === m.ruolo ? ' selected' : ''}>${esc(r)}</option>`).join('')}${ruoli.includes(m.ruolo) ? '' : `<option selected>${esc(m.ruolo)}</option>`}</select>` : `<span class="pill st" style="--sc:var(--rc)">${esc(m.ruolo)}</span>`}
            <button class="btn piccolo ghost" type="button" data-rdel="${esc(m.id)}" title="Togli dal reparto">🗑</button></div>
          ${recl || c ? `<details class="rep-corso-ed"${REP.corso === m.discord_id ? ' open' : ''}><summary>🎓 Corso ${c?.inizio ? `· giorno ${Math.min(gg + 1, D.corso?.durata || gg + 1)}/${D.corso?.durata || '—'}` : '· da iniziare'}${D.corso?.aree ? ` · ${tot}/100` : ''}</summary>
            <form class="rep-corso-form" data-did="${esc(m.discord_id)}" novalidate>
              <label class="campo"><span>Inizio del corso</span><input type="date" name="inizio" value="${esc(c?.inizio || '')}" max="${new Date().toISOString().slice(0, 10)}"></label>
              ${(D.corso?.aree || []).map(([k, t, max]) => `<label class="campo"><span>${esc(t)} (max ${max})</span><input type="number" name="p-${k}" min="0" max="${max}" value="${esc(c?.punteggi?.[k] ?? '')}"></label>`).join('')}
              <label class="campo largo"><span>Note dell'istruttore</span><input name="note" maxlength="500" value="${esc(c?.note || '')}" placeholder="Motivazione del punteggio"></label>
              <div class="com-az">${D.corso?.soglia ? `<span class="rep-tot ${tot >= D.corso.soglia ? 'ok' : ''}">Totale ${tot}/100 · soglia ${D.corso.soglia}</span>` : ''}<button class="btn p" type="submit">Salva corso</button></div>
              ${c?.aggiornato_da ? `<small class="lib-ctrl">Ultimo aggiornamento di ${esc(c.aggiornato_da)} · ${quando(c.aggiornato)}</small>` : ''}
            </form></details>` : ''}
        </article>`; }).join('') || '<p class="intro-s">Nessun membro nel reparto. Aggiungi il primo qui sopra.</p>'}</div>`;
    }
    if (S === 'addestramento') {
      const C0 = D.corso, mio = REP.corsi.find(x => x.reparto === id && x.discord_id === ACC.utente?.id);
      const mioB = mio ? (() => { const gg = giorniCorso(mio), tot = totCorso(D, mio), dur = C0?.durata; return `<div class="rep-mio rivela"><h4>🎓 Il mio corso</h4>
        ${mio.inizio ? `<div class="rep-gg"><span>Iniziato il ${dataIt(new Date(mio.inizio))}</span><b>${dur ? `Giorno ${Math.min(gg + 1, dur)} di ${dur}` : `${gg} giorni`}</b></div>${dur ? `<div class="acc-barra"><span style="width:${Math.min(100, gg / dur * 100)}%"></span></div>` : ''}` : '<p class="intro-s">Il responsabile non ha ancora segnato l\'inizio del corso.</p>'}
        ${(C0?.aree || []).some(([k]) => mio.punteggi?.[k] != null && mio.punteggi[k] !== '') ? `<div class="rep-punti">${C0.aree.map(([k, t, max]) => { const v = Math.min(max, +(mio.punteggi?.[k] ?? 0) || 0); return `<div><span>${esc(t)}</span><i style="--p:${v / max * 100}%"></i><b>${v}/${max}</b></div>`; }).join('')}</div>
        <div class="acc-lib-esito ${tot >= (C0.soglia || 80) ? 'pronto' : ''}">${tot >= (C0.soglia || 80) ? `✓ ${tot}/100: soglia superata. La certificazione arriva con la conferma della direzione del reparto.` : `Valutazione attuale ${tot}/100 · soglia ${C0.soglia || 80}.`}</div>` : '<p class="intro-s">La valutazione arriva al termine del corso.</p>'}
        ${mio.note ? `<p class="lib-nota">💬 ${esc(mio.note)}</p>` : ''}</div>`; })() : '';
      if (!C0) return mioB + prossimamente('Corso', sig);
      return `${mioB}<div class="rep-corso rivela"><div class="rep-doc-t"><small>Un solo corso · ${C0.durata} giorni · soglia ${C0.soglia}/100</small><h3>${esc(C0.titolo)}</h3></div><p>${esc(C0.descrizione)}</p>
        <div class="rep-2"><div><h4>Durante il corso</h4><ul>${C0.cosa.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h4>Come si entra</h4><ol class="fasi">${C0.fasi.map(x => `<li><div><span>${esc(x)}</span></div></li>`).join('')}</ol></div></div>
        <h4>Valutazione finale</h4><div class="tab"><table><thead><tr><th>Area</th><th>Punti</th><th>Cosa si osserva</th></tr></thead><tbody>${C0.aree.map(([, t, p, d]) => `<tr><td><b>${esc(t)}</b></td><td>${p}</td><td>${esc(d)}</td></tr>`).join('')}<tr><td><b>Totale</b></td><td><b>100</b></td><td>Soglia minima <b>${C0.soglia}/100</b></td></tr></tbody></table></div></div>`;
    }
    return '';
  }
  document.addEventListener('click', async e => {
    const r = e.target.closest('[data-rep]'); if (r) { REP.scheda = 'comunicazioni'; location.hash = 'reparto-' + r.dataset.rep; return; }
    const c = e.target.closest('[data-rcan]'); if (c) { REP.scheda = c.dataset.rcan; renderReparto(); $('.rep-corpo')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const v = e.target.closest('[data-rvai]'); if (v) { e.preventDefault(); document.getElementById(v.dataset.rvai)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const d = e.target.closest('[data-rdel]');
    if (d && gestisco(REP.id)) { const m = REP.membri.find(x => String(x.id) === d.dataset.rdel); if (!m || !(await chiedi(`Togliere ${m.nome} dal reparto?`, 'Sparisce dalla gerarchia interna. Puoi riaggiungerlo quando vuoi.', 'Togli', 'Annulla'))) return; const sb = await db(); const { error } = await sb.from(T('reparto_membri')).delete().eq('id', m.id); if (error) { toast('Non riuscito: ' + error.message, 'ko'); return; } await caricaReparti(true); renderReparto(); toast('Tolto dal reparto', 'ok'); }
  });
  document.addEventListener('change', async e => {
    const s = e.target.closest('[data-rruolo]'); if (!s || !gestisco(REP.id)) return;
    const sb = await db(); const { error } = await sb.from(T('reparto_membri')).update({ ruolo: s.value }).eq('id', s.dataset.rruolo);
    if (error) { toast('Non riuscito: ' + error.message, 'ko'); return; } await caricaReparti(true); renderReparto(); toast('Ruolo aggiornato ✓', 'ok');
  });
  document.addEventListener('submit', async e => {
    const f = e.target; if (!f.matches('#rep-add, .rep-corso-form')) return; e.preventDefault();
    if (!gestisco(REP.id)) return; const sb = await db(), id = REP.id;
    if (f.id === 'rep-add') {
      const did = f.did.value.trim(), nome = f.nome.value.trim(), ruolo = f.ruolo.value.trim();
      if (!/^\d{17,20}$/.test(did)) { toast('L\'ID Discord è un numero di 17-20 cifre', 'ko'); return; }
      if (!nome || !ruolo) { toast('Scrivi nome e ruolo', 'ko'); return; }
      const { error } = await sb.from(T('reparto_membri')).upsert({ reparto: id, discord_id: did, nome, ruolo }, { onConflict: 'reparto,discord_id' });
      if (error) { toast('Non riuscito: ' + error.message, 'ko'); return; }
      await caricaReparti(true); renderReparto(); toast(`${nome} aggiunto al reparto ✓`, 'ok'); return;
    }
    const D = REP.dati[id] || {}, punteggi = {};
    for (const [k, , max] of D.corso?.aree || []) { const v = f['p-' + k].value; if (v !== '') punteggi[k] = Math.min(max, Math.max(0, Math.round(+v))); }
    REP.corso = f.dataset.did;
    const { error } = await sb.from(T('reparto_corsi')).upsert({ reparto: id, discord_id: f.dataset.did, inizio: f.inizio.value || null, punteggi, note: f.note.value.trim() || null }, { onConflict: 'reparto,discord_id' });
    if (error) { toast('Non riuscito: ' + error.message, 'ko'); return; }
    await caricaReparti(true); renderReparto(); toast('Corso salvato ✓ La recluta lo vede nel suo addestramento', 'ok');
  });

  function renderAccademia() {
    const A = ACCAD, oggi = new Date().getDay();
    const sett = [1, 2, 3, 4, 5, 6, 0].map(g => { const ls = (A.lezioni || []).filter(l => l.g === g); return `<div class="acc-g${g === oggi ? ' oggi' : ''}${ls.length ? '' : ' vuoto'}"><b>${GIORNI[g]}</b>${ls.length ? ls.map(l => `<span class="acc-l ${esc(l.tipo.toLowerCase())}"><i>${esc(l.inizio)}–${esc(l.fine)}</i>${esc(l.tipo)}</span>`).join('') : '<em>Nessuna lezione</em>'}</div>`; }).join('');
    $('#accademia').innerHTML = `
      <div class="acc-top rivela">
        <div class="acc-prox" id="acc-prox"></div>
        <div class="acc-luogo"><small>Dove</small><b>${esc(A.luogo || '')}</b><span>${esc(A.anticipo || '')}</span></div>
      </div>
      <div class="sez-testa rivela"><small>Dal Comando e dall'H.R.</small><h2>Comunicazioni</h2>${ACC.stato === 'comandante' ? '<span class="sez-dx">Le scrivete voi: le vedono solo i membri verificati</span>' : ''}</div>
      <div id="acc-com" class="rivela">${blocchiCom('accademia')}</div>
      <div class="sez-testa rivela"><small>Calendario</small><h2>Lezioni della settimana</h2></div>
      <div class="acc-sett rivela">${sett}</div>
      <div class="sez-testa rivela"><small>Prima di presentarsi</small><h2>Requisiti obbligatori</h2></div>
      <div class="acc-req rivela">${(A.requisiti || []).map(([i, t, d]) => `<div class="acc-r"><span>${esc(i)}</span><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>
      <div class="sez-testa rivela"><small>Valutazione H.R.</small><h2>I bollini</h2></div>
      <div class="acc-bollini rivela">${(A.bollini || []).map(([c, t, d]) => `<div class="acc-b ${esc(c)}"><i></i><b>Bollino ${esc(t.toLowerCase())}</b><p>${esc(d)}</p></div>`).join('')}</div>
      <div class="acc-obiettivo rivela"><span>🟢🟢🟢</span><p>${esc(A.obiettivo || '')}</p></div>
      <div class="sez-testa rivela"><small>Dal bando all'Agente I</small><h2>Il percorso</h2></div>
      <ol class="acc-percorso rivela">${(A.percorso || []).map(([t, p], i) => `<li><span class="n">${i + 1}</span><div><b>${esc(t)}</b><ul>${p.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></li>`).join('')}</ol>
      <div class="sez-testa rivela"><small>Solo per te</small><h2>Il mio libretto</h2></div>
      <div id="acc-libretto" class="rivela">${libretto()}</div>
      ${(A.note || []).map(n => `<div class="box vietato rivela" style="margin-top:14px"><b class="e">N.B.</b><p>${esc(n)}</p></div>`).join('')}
      ${A.firma ? `<p class="acc-firma rivela">${esc(A.firma[0])}<b>${esc(A.firma[1] || '')}</b></p>` : ''}`;
    aggiornaProssima(); rivela(); segnaComLette();
  }

  /* ── presentazione a schermo intero: la prima volta che si aprono i Bandi in ogni visita ── */
  const pm = $('#promo-modale');
  function apriPresentazione(forza) {
    if (!pm || !pm.hidden) return;
    let visto = false; try { visto = sessionStorage.getItem('lspd-promo') === '1'; } catch {}
    if (visto && !forza) return;
    if (!$('#porta').hidden || !$('#intro').hidden) return;
    try { sessionStorage.setItem('lspd-promo', '1'); } catch {}
    $('#pm-video').innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/WCFCk238L8M?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="They Want You · NOW v4 LSPD" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
    pm.hidden = false; document.documentElement.classList.add('porta-su');
    requestAnimationFrame(() => pm.classList.add('aperta'));
  }
  function chiudiPresentazione() {
    if (!pm || pm.hidden) return;
    pm.classList.remove('aperta'); $('#pm-video').innerHTML = '';
    setTimeout(() => { pm.hidden = true; if ($('#porta').hidden && $('#intro').hidden) document.documentElement.classList.remove('porta-su'); }, 300);
  }
  pm?.addEventListener('click', e => { if (e.target === pm || e.target.closest('[data-pm-chiudi]')) chiudiPresentazione(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') chiudiPresentazione(); });

  /* ── video promozionale: YouTube si carica solo quando si preme play ── */
  document.addEventListener('click', e => {
    if (e.target.closest('[data-promo-giu]')) { $('#bandi-lista').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const v = e.target.closest('[data-yt]'); if (!v) return;
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.dataset.yt)}?autoplay=1&rel=0&modestbranding=1`;
    f.title = 'They Want You · NOW v4 LSPD'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin'; f.className = 'promo-frame'; v.replaceWith(f);
  });

  /* ═════════════ APPUNTAMENTI DEI CITTADINI ═════════════ */
  const TIPI_APP = [
    ['denuncia', '📝', 'Denuncia o querela', 'Segnalare un reato o un fatto illecito che hai subito o visto.', 'Agente di turno'],
    ['superiore', '🎖️', 'Colloquio con un superiore', 'Parlare con un graduato: dal Sergente fino al Capo della Polizia.', 'Capitano'],
    ['pda', '🔫', "Porto d'armi (PDA)", 'Richiesta del porto d\'armi: costo $10.000, validità un mese.', 'Agente di turno'],
    ['restituzione', '🚗', 'Restituzione beni o veicoli', 'Ritiro di oggetti o veicoli sequestrati o ritrovati.', 'Agente di turno'],
    ['arresto', '⚖️', 'Informazioni su un arresto', 'Notizie su un fermo o un arresto di un familiare o conoscente.', 'Sergente'],
    ['reclamo', '📣', 'Reclamo su un agente', 'Segnalare il comportamento di un agente: lo gestiscono le Risorse Umane.', 'Risorse Umane (H.R.)'],
    ['testimonianza', '🕵️', 'Testimonianza o informazioni', 'Fornire informazioni utili a un\'indagine in corso.', 'C.I.D.'],
    ['orientamento', '🎓', "Entrare nell'LSPD", 'Informazioni su bandi, requisiti e Accademia.', 'Risorse Umane (H.R.)'],
    ['documenti', '📄', 'Copia di documenti', 'Copia di denunce, verbali o rapporti che ti riguardano.', 'Agente di turno'],
    ['altro', '💬', 'Altra richiesta', 'Qualsiasi altra richiesta al Dipartimento.', 'Agente di turno'],
  ];
  const CON_CHI = ['Agente di turno', 'Sergente', 'Tenente', 'Capitano', 'Comandante', 'Vice Capo della Polizia', 'Capo della Polizia', 'Risorse Umane (H.R.)', 'C.I.D.', 'S.W.A.T.', 'H.S.U.', 'MARY', 'A.S.D.'];
  const FASCE_APP = ['Mattina (10:00 - 13:00)', 'Pomeriggio (14:00 - 18:00)', 'Sera (18:00 - 22:00)', 'Notte (22:00 - 02:00)', 'Qualsiasi orario'];
  // campi in più per ogni tipo: [chiave, etichetta, tipo, segnaposto]
  const EXTRA_APP = {
    denuncia: [['Quando è successo', 'quando', 'datetime-local'], ['Dove', 'dove', 'text', 'es. Vinewood, davanti al Galaxy'], ['Persone coinvolte', 'persone', 'text', 'Nomi o descrizioni, se li conosci'], ['Danni o oggetti', 'danni', 'text', 'es. veicolo danneggiato, telefono rubato']],
    superiore: [['Argomento del colloquio', 'argomento', 'text', 'es. proposta di collaborazione, problema con un servizio']],
    pda: [['Ho superato la maggiore età', 'maggiorenne', 'check'], ['Ho la fedina penale pulita', 'fedina', 'check'], ['Ho la visita medica certificata', 'visita', 'check'], ['Ho il certificato balistico', 'balistico', 'check'], ['Posso pagare $10.000 al rilascio', 'costo', 'check']],
    restituzione: [['Cosa devi ritirare', 'cosa', 'text', 'es. veicolo, arma, oggetti personali'], ['Targa o numero di pratica', 'riferimento', 'text', 'se lo conosci']],
    arresto: [['Persona fermata o arrestata', 'persona', 'text', 'Nome e cognome'], ['Quando, più o meno', 'quando', 'datetime-local']],
    reclamo: [['Agente coinvolto', 'agente', 'text', 'Nome, grado o matricola, se li conosci'], ['Quando è successo', 'quando', 'datetime-local'], ['Dove', 'dove', 'text']],
    testimonianza: [['A cosa si riferisce', 'caso', 'text', 'es. rapina al Fleeca di ieri sera'], ['Quando hai visto i fatti', 'quando', 'datetime-local']],
    documenti: [['Quale documento', 'documento', 'text', 'es. copia della denuncia n° 12'], ['Numero o data', 'riferimento', 'text']],
  };
  let APP = { tipo: null };
  const mieiApp = () => LS.get('lspd-appuntamenti', []);
  const codiceApp = () => { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = new Uint8Array(5); crypto.getRandomValues(b); return 'PD-A-' + [...b].map(x => c[x % c.length]).join(''); };
  function appuntamenti(tipo) {
    if (!$('#app-tipi')) return;
    if (tipo && TIPI_APP.some(t => t[0] === tipo)) APP.tipo = tipo;
    $('#app-tipi').innerHTML = TIPI_APP.map(([k, e, t, d, c]) => `<button type="button" class="app-t${APP.tipo === k ? ' on' : ''}" data-app="${k}"><span>${e}</span><b>${esc(t)}</b><small>${esc(d)}</small><em>Con: ${esc(c)}</em></button>`).join('');
    renderModuloApp(); renderMieiApp();
    const al = $('#ag-link'); if (al) al.hidden = !(DB_ATTIVO && sonoAgente());
  }
  function renderModuloApp() {
    const box = $('#app-modulo'); if (!box) return;
    if (!APP.tipo) { box.innerHTML = '<p class="intro-s" style="text-align:center;margin:20px 0 60px">Scegli qui sopra il tipo di appuntamento per aprire il modulo.</p>'; return; }
    const [k, e, t, , c] = TIPI_APP.find(x => x[0] === APP.tipo), u = ACC.utente, oggi = new Date().toISOString().slice(0, 10);
    const campo = ([lab, n, tp, ph]) => tp === 'check' ? `<label class="app-chk"><input type="checkbox" name="x-${n}"> ${esc(lab)}</label>` : `<label class="campo${tp === 'text' ? ' largo' : ''}"><span>${esc(lab)}</span><input name="x-${n}" type="${tp}" maxlength="200" ${ph ? `placeholder="${esc(ph)}"` : ''}></label>`;
    box.innerHTML = `<form class="riquadro app-form rivela vis" id="app-form" novalidate>
      <div class="app-form-t"><span>${e}</span><div><small>Passo 2 · Modulo</small><h3>${esc(t)}</h3></div><button type="button" class="btn piccolo ghost" data-app-cambia>Cambia tipo</button></div>
      <h4>Chi sei</h4>
      <div class="form-griglia">
        <label class="campo"><span>Nome e cognome <em>*</em></span><input name="nome" maxlength="60" required placeholder="Del tuo personaggio"></label>
        <label class="campo"><span>Data di nascita</span><input name="nascita" maxlength="20" placeholder="es. 12/04/1998"></label>
        <label class="campo"><span>Numero di telefono</span><input name="telefono" maxlength="20" inputmode="tel" placeholder="Numero in città"></label>
        <label class="campo"><span>Nome Discord</span><input name="discord" maxlength="40" value="${esc(u?.nome || '')}" placeholder="es. @mario.rossi"></label>
        <label class="campo largo"><span>ID Discord <em>*</em></span><input name="did" inputmode="numeric" maxlength="20" value="${esc(u?.id || '')}" placeholder="es. 123456789012345678"><small>Serve per vedere qui la risposta. Lo trovi su Discord: Impostazioni → Avanzate → Modalità sviluppatore, poi tasto destro sul tuo nome → «Copia ID utente».</small></label>
      </div>
      <h4>L'appuntamento</h4>
      <div class="form-griglia">
        <label class="campo"><span>Con chi vuoi parlare <em>*</em></span><select name="con_chi">${CON_CHI.map(x => `<option${x === c ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
        <label class="campo"><span>Giorno preferito</span><input type="date" name="giorno" min="${oggi}"></label>
        <label class="campo"><span>Fascia oraria</span><select name="fascia">${FASCE_APP.map(x => `<option>${esc(x)}</option>`).join('')}</select></label>
        <label class="campo"><span>Altre disponibilità</span><input name="alternative" maxlength="200" placeholder="es. tutti i giorni dopo le 21"></label>
        <label class="app-chk largo"><input type="checkbox" name="urgente"> È urgente (non un'emergenza: per quelle c'è il 911)</label>
      </div>
      ${(EXTRA_APP[k] || []).length ? `<h4>${k === 'pda' ? 'Requisiti del porto d\'armi (art. 7.4)' : 'Dettagli'}</h4><div class="form-griglia">${EXTRA_APP[k].map(campo).join('')}</div>` : ''}
      <h4>Il motivo</h4>
      <label class="campo largo"><span>${k === 'denuncia' ? 'Descrivi l\'accaduto' : 'Spiega la tua richiesta'} <em>*</em></span><textarea name="motivo" rows="5" maxlength="2000" required placeholder="${k === 'denuncia' ? 'Cosa è successo, in ordine, con tutti i dettagli che ricordi.' : 'Scrivi tutto quello che serve al Dipartimento per prepararsi.'}"></textarea></label>
      <label class="app-chk largo"><input type="checkbox" name="vero"> Dichiaro che le informazioni sono vere: le false dichiarazioni e le false denunce sono reati.</label>
      <div class="cand-invia"><small>La richiesta arriva al Comando LSPD. Riceverai un codice pratica: con il tuo ID Discord vedi qui conferma, giorno, ora e agente.</small><button class="btn p" type="submit">📅 Invia la richiesta</button></div>
    </form>`;
  }
  async function renderMieiApp() {
    const box = $('#app-miei'); if (!box) return;
    const L = mieiApp();
    box.innerHTML = `<details class="esiti-cand app-miei rivela vis"${L.length ? ' open' : ''}><summary>📅 ${L.length ? `I miei appuntamenti (${L.length})` : 'Hai già chiesto un appuntamento? Controlla la risposta'}</summary>
      <div class="app-lista">${L.map(a => `<div class="app-esito" data-prot="${esc(a.protocollo)}"><div><code>${esc(a.protocollo)}</code><b>${esc(a.tipo)}</b><small>Inviata il ${dataIt(new Date(a.data))}</small></div><span class="app-stato">Carico…</span></div>`).join('')}</div>
      <form class="form-griglia" id="app-cerca" novalidate><label class="campo"><span>Codice pratica</span><input name="prot" maxlength="12" placeholder="es. PD-A-8K2PQ" autocapitalize="characters"></label><label class="campo"><span>ID Discord</span><input name="did" inputmode="numeric" maxlength="20" placeholder="Il tuo ID Discord"></label><button class="btn" type="submit">Controlla</button></form>
    </details>`;
    for (const a of L) mostraEsitoApp(a.protocollo, a.discordId);
  }
  async function esitoApp(prot, did) {
    try { const sb = await db(); if (!sb) return null; const { data, error } = await sb.rpc(T('esito_appuntamento'), { p_protocollo: prot, p_discord: did }); if (error) return null; return Array.isArray(data) ? (data[0] || null) : (data && typeof data === 'object' ? data : null); } catch { return null; }
  }
  const COL_APP = { Ricevuto: 'var(--giallo)', Confermato: 'var(--verde)', Rifiutato: 'var(--rosso)', Completato: 'var(--blu-chiaro)', Annullato: '#8a96b6' };
  async function mostraEsitoApp(prot, did, box) {
    box = box || $(`.app-esito[data-prot="${prot}"] .app-stato`); if (!box) return;
    const r = await esitoApp(prot, did);
    if (!r) { box.innerHTML = '<em class="pill st" style="--sc:var(--giallo)">In attesa</em>'; return; }
    box.innerHTML = `<em class="pill st" style="--sc:${COL_APP[r.stato] || 'var(--blu)'}">${esc(r.stato === 'Ricevuto' ? 'Ricevuta · in attesa' : r.stato)}</em>${r.stato === 'Confermato' && r.confermato_per ? `<b class="app-quando">📅 ${esc(dataB(r.confermato_per))}${r.assegnato ? ` · con ${esc(r.assegnato)}` : r.con_chi ? ` · ${esc(r.con_chi)}` : ''}</b>` : ''}${r.messaggio ? `<p>💬 ${esc(r.messaggio)}</p>` : ''}`;
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-app]'); if (t) { APP.tipo = t.dataset.app; appuntamenti(); $('#app-modulo').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (e.target.closest('[data-app-cambia]')) { $('#app-tipi').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  });
  document.addEventListener('submit', async e => {
    if (e.target.id === 'app-cerca') {
      e.preventDefault(); const f = new FormData(e.target), prot = String(f.get('prot') || '').trim().toUpperCase(), did = String(f.get('did') || '').trim();
      if (!/^PD-A-[A-Z0-9]{5}$/.test(prot) || !/^\d{17,20}$/.test(did)) { toast('Controlla codice pratica (PD-A-…) e ID Discord', 'ko'); return; }
      const L = mieiApp(); if (!L.some(a => a.protocollo === prot)) { L.unshift({ protocollo: prot, discordId: did, tipo: 'Appuntamento', data: Date.now() }); LS.set('lspd-appuntamenti', L.slice(0, 20)); }
      renderMieiApp(); return;
    }
    if (e.target.id !== 'app-form') return; e.preventDefault();
    const f = e.target, g = n => String(f[n]?.value || '').trim(), [k, , tit] = TIPI_APP.find(x => x[0] === APP.tipo);
    if (g('nome').length < 2) { toast('Scrivi nome e cognome', 'ko'); f.nome.focus(); return; }
    if (!/^\d{17,20}$/.test(g('did'))) { toast('L\'ID Discord è un numero di 17-20 cifre', 'ko'); f.did.focus(); return; }
    if (g('motivo').length < 10) { toast('Spiega la richiesta in almeno qualche parola', 'ko'); f.motivo.focus(); return; }
    if (k === 'pda' && EXTRA_APP.pda.some(([, n]) => !f['x-' + n].checked)) { toast('Per il porto d\'armi servono tutti i requisiti dell\'art. 7.4', 'ko'); return; }
    if (!f.vero.checked) { toast('Conferma che le informazioni sono vere', 'ko'); return; }
    const dettagli = {}; for (const [lab, n, tp] of EXTRA_APP[k] || []) { const el = f['x-' + n]; const v = tp === 'check' ? el.checked : String(el.value || '').trim(); if (v !== '' && v !== false) dettagli[lab] = tp === 'datetime-local' && v ? dataB(v) : v; }
    const protocollo = codiceApp();
    const riga = { protocollo, tipo: tit, con_chi: g('con_chi'), nome: g('nome'), nascita: g('nascita') || null, telefono: g('telefono') || null, discord: g('discord') || null, discord_id: g('did'), giorno: g('giorno') || null, fascia: g('fascia'), alternative: g('alternative') || null, urgente: f.urgente.checked, motivo: g('motivo'), dettagli };
    const btn = $('button[type="submit"]', f); btn.disabled = true;
    let errore = 'L\'archivio non risponde: riprova tra poco.';
    try { const sb = await db(); if (sb) { const { error } = await sb.from(T('appuntamenti')).insert(riga); errore = error ? error.message : ''; } } catch {}
    if (errore) { btn.disabled = false; toast('Richiesta non inviata: ' + errore, 'ko'); return; }
    const L = mieiApp(); L.unshift({ protocollo, discordId: g('did'), tipo: tit, data: Date.now() }); LS.set('lspd-appuntamenti', L.slice(0, 20));
    $('#app-modulo').innerHTML = `<div class="riquadro app-ok rivela vis"><span class="app-ok-i">✓</span><small>Richiesta inviata</small><h3>Il tuo codice pratica</h3><code class="app-cod">${esc(protocollo)}</code><p>Conservalo. Quando il Comando conferma, in questa pagina vedi <b>giorno, ora e agente</b>. Presentati al desk della centrale di Mission Row solo dopo la conferma.</p><div class="esito-az" style="justify-content:center"><button class="btn" type="button" data-copia-prot="${esc(protocollo)}">📋 Copia il codice</button><a class="btn ghost" href="#home">Torna alla home</a></div></div>`;
    APP.tipo = null; $$('.app-t').forEach(b => b.classList.remove('on')); renderMieiApp(); coriandoli();
    $('#app-modulo').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  /* ── Area LSPD: gli agenti da Agente I in su accettano gli appuntamenti operativi (non i colloqui con un superiore) ── */
  const SUPERIORE = 'Colloquio con un superiore';
  const sonoAgente = () => ACC.stato === 'comandante' || (ACC.stato === 'membro' && !!ACC.riga?.grado && !/^recluta/i.test(ACC.riga.grado));
  const mioNomeAg = () => [ACC.riga?.grado, ACC.riga?.nome || ACC.utente?.nome].filter(Boolean).join(' ');
  const AG = { lista: [], aperta: true, filtro: 'nuovi' };
  async function caricaAgenti() {
    try { const sb = await db(); const { data } = await sb.from(T('appuntamenti')).select('*').order('creato', { ascending: false }).limit(300); AG.lista = (data || []).filter(x => x.tipo !== SUPERIORE); } catch { AG.lista = []; }
  }
  let appContati = false;
  async function contaAppAgenti() {
    if (appContati || !DB_ATTIVO || !sonoAgente()) return; appContati = true;
    await caricaAgenti(); badgeApp();
  }
  function badgeApp() { const n = AG.lista.filter(x => x.stato === 'Ricevuto').length, b = $('#nav-app'); if (b) { b.hidden = !n; b.textContent = n; } }
  async function areaAgenti() {
    const box = $('#app-area'); if (!box) return;
    if (!DB_ATTIVO) { box.innerHTML = ''; return; }
    if (!sonoAgente()) { box.innerHTML = `<div class="cmd-porta blocco"><div class="cmd-lucchetto">${LUCCHETTO}</div><small>Area LSPD</small><h2>Riservata da Agente I in su</h2><p>${ACC.riga?.grado ? `Il tuo grado registrato è <b>${esc(ACC.riga.grado)}</b>: l'Area LSPD si apre dal grado di Agente I.` : 'Accedi con Discord come membro verificato della LSPD.'} Se il grado è cambiato, chiedi al Comando di aggiornarlo.</p></div>`; return; }
    box.innerHTML = '<p class="intro-s">Carico le richieste…</p>';
    await caricaAgenti(); badgeApp(); renderAgenti();
  }
  function renderAgenti() {
    const box = $('#app-area'); if (!box) return;
    const me = mioNomeAg(), COLA = { Ricevuto: 'var(--giallo)', Confermato: 'var(--verde)', Rifiutato: 'var(--rosso)', Completato: 'var(--blu-chiaro)', Annullato: '#8a96b6' };
    const F = { nuovi: x => x.stato === 'Ricevuto', miei: x => me && (x.assegnato || '').includes(ACC.riga?.nome || ACC.utente?.nome || '§'), confermati: x => x.stato === 'Confermato', tutti: () => true };
    const L = AG.lista.filter(F[AG.filtro] || F.nuovi), nuovi = AG.lista.filter(F.nuovi).length;
    const loc = s => { if (!s) return ''; const d = new Date(s), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; };
    const det = d => Object.entries(d || {}).filter(([, v]) => v !== '' && v != null && v !== false).map(([k, v]) => `<div><small>${esc(k)}</small><b>${esc(v === true ? 'Sì' : v)}</b></div>`).join('');
    box.innerHTML = `<section class="ag-area rivela vis">
      <button type="button" class="ag-testa" data-ag-apri aria-expanded="${AG.aperta}"><span class="ag-ico">🛡️</span><span><small>Area LSPD · da Agente I al Capo della Polizia</small><b>Appuntamenti dei cittadini</b><em>Accetta una richiesta, fissa giorno e ora: il cittadino vede la conferma con il tuo nome.</em></span>${nuovi ? `<i class="ag-n">${nuovi} ${nuovi === 1 ? 'nuovo' : 'nuovi'}</i>` : '<i class="ag-n zero">Nessuno nuovo</i>'}<span class="ag-freccia">${AG.aperta ? '▲' : '▼'}</span></button>
      ${AG.aperta ? `<div class="ag-corpo">
        <div class="cp-filtri">${[['nuovi', `Da accettare (${nuovi})`], ['miei', 'Accettati da me'], ['confermati', 'Confermati'], ['tutti', 'Tutti']].map(([k, t]) => `<button type="button" class="cp-f${AG.filtro === k ? ' on' : ''}" data-ag-f="${k}">${t}</button>`).join('')}<button type="button" class="cp-f" data-ag-agg>↻ Aggiorna</button></div>
        <p class="intro-s" style="margin:8px 0 0">Qui vedi solo le richieste operative: i colloqui con un superiore li gestisce il Comando.</p>
        <div class="ag-lista">${L.map(x => `<article class="cmd-v ag-app" style="--sc:${COLA[x.stato] || 'var(--blu)'}">
          <div class="cmd-v-t"><span class="app-tipo-ico">${esc((TIPI_APP.find(t => t[2] === x.tipo) || ['', '💬'])[1])}</span><div><b>${esc(x.tipo)}${x.urgente ? ' · <span style="color:var(--rosso)">URGENTE</span>' : ''}</b><small><code>${esc(x.protocollo)}</code> · ${quando(x.creato)}${x.assegnato ? ` · 👮 ${esc(x.assegnato)}` : ''}</small></div><span class="pill st" style="--sc:${COLA[x.stato]}">${esc(x.stato)}</span></div>
          <div class="app-dati"><div><small>Cittadino</small><b>${esc(x.nome)}</b></div><div><small>Telefono</small><b>${esc(x.telefono || '—')}</b></div><div><small>Preferenza</small><b>${x.giorno ? dataIt(new Date(x.giorno)) : 'Qualsiasi giorno'} · ${esc(x.fascia || '')}</b></div>${x.alternative ? `<div class="largo"><small>Altre disponibilità</small><b>${esc(x.alternative)}</b></div>` : ''}${det(x.dettagli)}</div>
          <p class="app-motivo">${esc(x.motivo)}</p>
          <form class="ag-app-form" data-aid="${esc(x.id)}">
            <label class="campo"><span>Stato</span><select name="stato">${['Confermato', 'Completato', 'Rifiutato', 'Ricevuto'].map(s => `<option${s === (x.stato === 'Ricevuto' ? 'Confermato' : x.stato) ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
            <label class="campo"><span>Giorno e ora</span><input type="datetime-local" name="confermato_per" value="${esc(loc(x.confermato_per))}"></label>
            <label class="campo"><span>Agente</span><input name="assegnato" maxlength="80" value="${esc(x.assegnato || me)}"></label>
            <label class="campo largo"><span>Messaggio per il cittadino</span><input name="messaggio" maxlength="600" value="${esc(x.messaggio || '')}" placeholder="es. Presentati al desk con un documento"></label>
            <div class="com-az">${x.gestito_da ? `<small class="lib-ctrl">Ultima modifica di ${esc(x.gestito_da)} · ${quando(x.aggiornato)}</small>` : ''}<button class="btn p piccolo" type="submit">${x.stato === 'Ricevuto' ? '✓ Accetto io' : 'Salva'}</button></div>
          </form>
        </article>`).join('') || `<p class="intro-s">${AG.filtro === 'nuovi' ? 'Nessuna richiesta da accettare in questo momento. 👍' : 'Nessun appuntamento in questo elenco.'}</p>`}</div>
      </div>` : ''}
    </section>`;
  }
  document.addEventListener('click', async e => {
    if (e.target.closest('[data-ag-apri]')) { AG.aperta = !AG.aperta; LS.set('lspd-ag-aperta', AG.aperta); renderAgenti(); return; }
    const f = e.target.closest('[data-ag-f]'); if (f) { AG.filtro = f.dataset.agF; renderAgenti(); return; }
    if (e.target.closest('[data-ag-agg]')) { await areaAgenti(); toast('Appuntamenti aggiornati', 'ok'); }
  });
  document.addEventListener('submit', async e => {
    const fa = e.target.closest('.ag-app-form'); if (!fa) return; e.preventDefault();
    if (!sonoAgente()) return;
    const f = new FormData(fa), q = k => String(f.get(k) || '').trim(), stato = q('stato'), quando = q('confermato_per');
    if (stato === 'Confermato' && !quando) { toast('Per accettare scegli giorno e ora', 'ko'); return; }
    if (stato === 'Confermato' && !q('assegnato')) { toast('Scrivi chi riceve il cittadino', 'ko'); return; }
    const sb = await db(); const { error } = await sb.from(T('appuntamenti')).update({ stato, confermato_per: quando ? new Date(quando).toISOString() : null, assegnato: q('assegnato') || null, messaggio: q('messaggio') || null }).eq('id', fa.dataset.aid);
    if (error) { toast('Non riuscito: ' + error.message, 'ko'); return; }
    toast(stato === 'Confermato' ? '✓ Appuntamento accettato: il cittadino vede la conferma sul sito' : 'Appuntamento aggiornato ✓', 'ok');
    await areaAgenti();
  });

  document.addEventListener('click', async e => { const c = e.target.closest('[data-copia-prot]'); if (c) toast((await copia(c.dataset.copiaProt)) ? 'Codice copiato' : 'Copia non riuscita', 'ok'); });

  /* ═════════════ AREA COMANDO (accesso con Discord) ═════════════ */
  const STATI_C = ['Nuova', 'In valutazione', 'Colloquio fissato', 'Accettata', 'Respinta'];
  const COL_STATO = { 'Nuova': 'var(--blu-chiaro)', 'In valutazione': 'var(--giallo)', 'Colloquio fissato': '#a78bfa', 'Accettata': 'var(--verde)', 'Respinta': 'var(--rosso)' };
  const ICO_DC = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.927 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .079.009c.12.099.246.198.373.292a.077.077 0 0 1-.007.128 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.041.107c.36.698.772 1.363 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.029zM8.02 15.331c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.332-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.332-.946 2.418-2.157 2.418z"/></svg>';
  const LUCCHETTO = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.6"/></svg>';
  const C = { scheda: 'riepilogo', esiti: [], cand: [], membri: [], libretti: [], storico: [], app: [], fA: 'aperti', cmd: [], resp: [], qR: '', utente: null, errore: '', fE: 'tutti', fR: 'tutti', qE: '', fS: 'tutti', qC: '', bando: null, manuale: null };
  const cmdEl = $('#cmd');
  const quando = s => { const d = new Date(s); return isNaN(d) ? '—' : `${dataIt(d)} ${oraIt(d)}`; };
  const nomeEsame = id => { if (id === 'finale') return 'Esame d\'accademia'; const c = ESAMI.capitoli.find(x => x.id === id); return c ? `Cap. ${c.n} · ${c.titolo}` : id; };
  const gradoUtente = id => AC.find(p => p.discordId === id)?.grado || 'Accesso Area Comando';
  const portaCmd = (tit, testo, extra = '') => `<div class="cmd-porta"><div class="cmd-lucchetto">${LUCCHETTO}</div><small>Area Comando · riservata</small><h2>${tit}</h2><p>${testo}</p>${extra}</div>`;
  const ammessi = () => AC.length ? `<div class="cmd-ammessi"><small>Accesso consentito a</small>${AC.map(p => `<span><img src="${esc(avatarAC(p))}" alt="" data-base="${esc(avatarBase(p.discordId))}">${esc(nomeAC(p))}<em>${esc(p.grado)}</em></span>`).join('')}</div>` : '';

  async function areaComando() {
    if (!DB_ATTIVO) { cmdEl.innerHTML = portaCmd('Area Comando', 'Qui il Comando LSPD, dopo l\'accesso con Discord, vedono gli esiti di tutti gli esami, gestiscono le candidature e pubblicano i bandi.<br><b style="color:var(--oro)">Non è ancora attiva:</b> va collegato l\'archivio online, come spiegato nel file LEGGIMI.txt al punto 5.', `<button class="btn dc" type="button" disabled>${ICO_DC} Accedi con Discord</button>${ammessi()}`); return; }
    cmdEl.innerHTML = portaCmd('Controllo l\'accesso…', 'Un attimo.');
    const sb = await db();
    if (!sb) { cmdEl.innerHTML = portaCmd('Archivio non raggiungibile', 'Non riesco a collegarmi. Controlla la connessione e riprova.', '<button class="btn p" type="button" data-cmd="riprova">Riprova</button>'); return; }
    let sess = null; try { sess = (await sb.auth.getSession()).data.session; } catch {}
    if (!sess) { cmdEl.innerHTML = portaCmd('Area Comando', 'Riservata al Comando LSPD. Accedi con il tuo account Discord: il sito controlla che il tuo ID sia tra quelli autorizzati.', `<button class="btn dc" type="button" data-cmd="entra">${ICO_DC} Accedi con Discord</button>${ammessi()}`); return; }
    const m = sess.user?.user_metadata || {};
    C.utente = { id: String(m.provider_id || m.sub || ''), nome: m.custom_claims?.global_name || m.full_name || m.name || 'Utente Discord', avatar: m.avatar_url || m.picture || '' };
    let ok = false; try { const r = await sb.rpc(T('e_comandante')); ok = r.data === true; } catch {}
    if (!ok) { cmdEl.innerHTML = portaCmd('Accesso negato', `Sei entrato come <b>${esc(C.utente.nome)}</b>, ma questo account Discord non fa parte dell'Alto Comando.`, '<button class="btn" type="button" data-cmd="esci">Esci e cambia account</button>'); return; }
    await caricaCmd(sb); renderCmd();
  }
  async function entraDiscord(dest = '') {
    const sb = await db(); if (!sb) return;
    try { sessionStorage.setItem('gu-dopo-login', dest || 'sito'); } catch {}
    const torna = /^https?:/.test(location.href) ? location.origin + location.pathname : sitoURL();
    const { error } = await sb.auth.signInWithOAuth({ provider: 'discord', options: { redirectTo: torna } });
    if (error) toast('Accesso non riuscito: ' + error.message, 'ko');
  }
  async function caricaCmd(sb) {
    sb = sb || await db();
    const [e, c, b, mb, lb, ls, ap, cm, rs, mn] = await Promise.all([
      sb.from(T('esiti')).select('*').order('creato', { ascending: false }).limit(1000),
      sb.from(T('candidature')).select('*').order('creato', { ascending: false }).limit(500),
      sb.from(T('bandi')).select('*').order('ordine', { ascending: true }),
      sb.from(T('membri')).select('*').order('aggiornato', { ascending: false }).limit(500),
      sb.from(T('libretti')).select('*').order('salvato', { ascending: false }).limit(500),
      sb.from(T('libretti_storico')).select('*').order('creato', { ascending: true }).limit(5000),
      sb.from(T('appuntamenti')).select('*').order('creato', { ascending: false }).limit(500),
      sb.from(T('comandanti')).select('*'),
      sb.from(T('responsabili')).select('*'),
      sb.from(T('manuale')).select('*').limit(1),
    ]);
    C.esiti = e.data || []; C.cand = c.data || []; C.membri = mb.data || []; C.libretti = lb.data || []; C.storico = ls.data || []; C.app = ap.data || []; C.cmd = cm.data || []; C.resp = rs.data || []; C.manuale = (mn && mn.data && mn.data[0]) || null;
    await Promise.all(C.membri.filter(x => x.screen && x.stato !== 'esterno').slice(0, 60).map(async x => { try { const { data } = await sb.storage.from(BUCKET).createSignedUrl(x.screen, 3600); x._url = data?.signedUrl || ''; } catch {} }));
    if (Array.isArray(b.data)) BANDI = b.data.map(r => normBando({ ...(r.dati || {}), id: r.id, ordine: r.ordine }));
    C.errore = [e.error, c.error, b.error, mb.error].filter(Boolean).map(x => x.message).join(' · ');
  }
  function renderCmd() {
    const nuove = C.cand.filter(x => (x.stato || 'Nuova') === 'Nuova').length, daVer = C.membri.filter(x => x.stato === 'in_verifica').length, daCtrl = C.libretti.filter(x => x.controllo === 'da_controllare').length;
    cmdEl.innerHTML = `<div class="cmd-testa">
        <div class="cmd-utente"><img src="${esc(C.utente.avatar || avatarBase(C.utente.id || '0'))}" alt="" data-base="${esc(avatarBase(C.utente.id || '0'))}"><div><small>Area Comando · accesso con Discord</small><b>${esc(C.utente.nome)}</b><span>${esc(gradoUtente(C.utente.id))}</span></div></div>
        <div class="cmd-az"><button class="btn piccolo" type="button" data-cmd="aggiorna">↻ Aggiorna</button><button class="btn piccolo ghost" type="button" data-cmd="esci">Esci</button></div>
      </div>
      ${C.errore ? `<p class="bc-nota" style="margin:0 0 14px">Alcuni dati non sono arrivati: ${esc(C.errore)}</p>` : ''}
      <div class="schede cmd-schede" role="tablist">${[['riepilogo', 'Riepilogo'], ['esiti', `Esiti esami <span class="cnt">${C.esiti.length}</span>`], ['candidature', `Candidature${nuove ? ` <span class="cnt nuovo">${nuove} nuove</span>` : ''}`], ['verifiche', `Verifiche membri${daVer ? ` <span class="cnt nuovo">${daVer} da fare</span>` : ''}`], ['ruoli', 'Ruoli'], ['appuntamenti', `Appuntamenti${C.app.filter(x => x.stato === 'Ricevuto').length ? ` <span class="cnt nuovo">${C.app.filter(x => x.stato === 'Ricevuto').length} da gestire</span>` : ` <span class="cnt">${C.app.length}</span>`}`], ['libretti', `Libretti${daCtrl ? ` <span class="cnt nuovo">${daCtrl} da controllare</span>` : ` <span class="cnt">${C.libretti.length}</span>`}`], ['bandi', `Bandi <span class="cnt">${BANDI.length}</span>`], ['manuale', 'Manuale']].map(([k, t]) => `<button type="button" role="tab" data-cs="${k}" aria-selected="${C.scheda === k}">${t}</button>`).join('')}</div>
      <div id="cmd-corpo"></div>`;
    renderScheda();
  }
  function renderScheda() {
    const el = $('#cmd-corpo'); if (!el) return;
    el.innerHTML = C.scheda === 'esiti' ? schedaEsiti() : C.scheda === 'candidature' ? schedaCandidature() : C.scheda === 'bandi' ? schedaBandi() : C.scheda === 'manuale' ? schedaManuale() : C.scheda === 'verifiche' ? schedaVerifiche() : C.scheda === 'libretti' ? schedaLibretti() : C.scheda === 'appuntamenti' ? schedaAppuntamenti() : C.scheda === 'ruoli' ? schedaRuoli() : schedaRiepilogo();
  }
  const rigaEsito = e => `<div class="cmd-riga"><span class="pill ${e.superato ? 'si' : 'no'}">${e.superato ? 'Superato' : 'Non sup.'}</span><div><b>${esc(e.nome || '—')}</b><small>${esc(nomeEsame(e.esame))} · ${quando(e.creato)}</small></div><em>${e.percentuale ?? 0}%</em></div>`;
  const rigaCand = c => { const st = c.stato || 'Nuova'; return `<div class="cmd-riga"><span class="pill st" style="--sc:${COL_STATO[st] || 'var(--blu)'}">${esc(st)}</span><div><b>${esc(c.nome || '—')}</b><small>${esc(c.bando_titolo || c.bando_id || '')} · ${quando(c.creato)}</small></div></div>`; };
  function schedaRiepilogo() {
    const fin = C.esiti.filter(e => e.esame === 'finale'), finOk = fin.filter(e => e.superato).length;
    const oggi0 = new Date(); oggi0.setHours(0, 0, 0, 0);
    return `<div class="numeri cmd-num">
        <div><b>${C.esiti.length}</b><span>Esami svolti</span></div>
        <div><b>${C.esiti.filter(e => new Date(e.creato) >= oggi0).length}</b><span>Esami oggi</span></div>
        <div><b>${fin.length ? Math.round(finOk / fin.length * 100) : 0}%</b><span>Promossi accademia</span></div>
        <div><b>${C.cand.filter(x => (x.stato || 'Nuova') === 'Nuova').length}</b><span>Candidature nuove</span></div>
        <div><b>${C.membri.filter(x => x.stato === 'in_verifica').length}</b><span>Screen da verificare</span></div></div>
      <div class="due cmd-due">
        <div class="riquadro"><h3 class="r-tit">Ultimi esiti <small><button class="link" type="button" data-cs="esiti">vedi tutti →</button></small></h3>${C.esiti.slice(0, 6).map(rigaEsito).join('') || '<p class="intro-s">Ancora nessun esame svolto.</p>'}</div>
        <div class="riquadro"><h3 class="r-tit">Ultime candidature <small><button class="link" type="button" data-cs="candidature">vedi tutte →</button></small></h3>${C.cand.slice(0, 6).map(rigaCand).join('') || '<p class="intro-s">Ancora nessuna candidatura.</p>'}</div>
      </div>`;
  }
  function esitiFiltrati() {
    const q = C.qE.trim().toLowerCase();
    return C.esiti.filter(e => (C.fE === 'tutti' || e.esame === C.fE) && (C.fR === 'tutti' || (C.fR === 'si') === !!e.superato) && (!q || [e.nome, e.matricola, e.discord, e.codice].join(' ').toLowerCase().includes(q)));
  }
  function schedaEsiti() {
    const L = esitiFiltrati();
    return `<div class="cmd-filtri">
        <input type="search" data-cf="qE" value="${esc(C.qE)}" placeholder="Cerca nome, matricola, Discord o codice">
        <select data-cf="fE"><option value="tutti">Tutti gli esami</option><option value="finale"${C.fE === 'finale' ? ' selected' : ''}>Test Quiz finale</option>${ESAMI.capitoli.map(c => `<option value="${c.id}"${C.fE === c.id ? ' selected' : ''}>Cap. ${c.n} · ${esc(c.titolo)}</option>`).join('')}</select>
        <select data-cf="fR"><option value="tutti">Tutti gli esiti</option><option value="si"${C.fR === 'si' ? ' selected' : ''}>Superati</option><option value="no"${C.fR === 'no' ? ' selected' : ''}>Non superati</option></select>
        <button class="btn piccolo" type="button" data-cmd="csv">⬇ Esporta in Excel</button>
      </div>
      <div class="tab"><table class="cmd-tab"><thead><tr><th>Data</th><th>Candidato</th><th>Esame</th><th>Punteggio</th><th>Esito</th><th>Tempo</th><th>Uscite</th><th>Codice</th><th></th></tr></thead><tbody>
      ${L.map(e => `<tr><td>${quando(e.creato)}</td><td><b>${esc(e.nome || '—')}</b><small>${esc(e.matricola || '')}${e.discord ? ' · ' + esc(e.discord) : ''}</small></td><td>${esc(nomeEsame(e.esame))}<small>tentativo n. ${esc(e.tentativo ?? '—')}</small></td><td><span class="punt"><i style="width:${+e.percentuale || 0}%"></i></span>${esc(e.punti)}/${esc(e.totale)} · ${esc(e.percentuale)}%</td><td><span class="pill ${e.superato ? 'si' : 'no'}">${e.superato ? 'Superato' : 'Non superato'}</span></td><td>${e.tempo != null ? mmss(+e.tempo) : '—'}</td><td>${e.uscite > 0 ? `<b style="color:var(--giallo)">${esc(e.uscite)}</b>` : '0'}</td><td><code>${esc(e.codice || '—')}</code></td><td><button class="cmd-x" type="button" data-del-esito="${esc(e.id)}" title="Elimina">🗑</button></td></tr>`).join('') || '<tr><td colspan="9" style="text-align:center;padding:30px">Nessun esito con questi filtri.</td></tr>'}
      </tbody></table></div><p class="intro-s" style="margin-top:10px">${L.length} esiti mostrati. «Uscite» = quante volte il candidato ha lasciato la pagina durante l'esame.</p>`;
  }
  function candFiltrate() {
    const q = C.qC.trim().toLowerCase();
    return C.cand.filter(c => (C.fS === 'tutti' || (c.stato || 'Nuova') === C.fS) && (!q || [c.nome, c.matricola, c.discord, c.protocollo, c.bando_titolo].join(' ').toLowerCase().includes(q)));
  }
  function schedaCandidature() {
    const L = candFiltrate();
    return `<div class="cmd-filtri"><input type="search" data-cf="qC" value="${esc(C.qC)}" placeholder="Cerca nome, matricola, Discord o protocollo"><select data-cf="fS"><option value="tutti">Tutti gli stati</option>${STATI_C.map(s => `<option${C.fS === s ? ' selected' : ''}>${s}</option>`).join('')}</select></div>
      <div class="cmd-cand">${L.map(c => { const st = c.stato || 'Nuova'; return `<details class="cmd-c" style="--sc:${COL_STATO[st] || 'var(--blu)'}"><summary><span class="pill st">${esc(st)}</span><div><b>${esc(c.nome || '—')}</b><small>${esc(c.matricola || '')} · ${esc(c.discord || '')} · ${esc(c.bando_titolo || c.bando_id || '')}</small></div><em>${quando(c.creato)}</em></summary>
        <div class="cmd-c-corpo">
          <div class="cmd-dati">${[['Protocollo', c.protocollo], ['ID Discord', c.discord_id], ['Documento', c.matricola], ['Lavoro attuale', c.grado], ['Età', c.eta], ['Ore a settimana', c.ore], ['Fasce orarie', c.fasce], ['Esame d\'accademia', c.esame], ...(c.ufficiale ? [['Ufficiale proponente', c.ufficiale]] : [])].map(([k, v]) => `<div><small>${k}</small><b>${esc(v ?? '—') || '—'}</b></div>`).join('')}</div>
          ${[['Esperienze', c.esperienze], ['Motivazione', c.motivazione], ['Caso pratico', c.caso]].map(([k, v]) => `<div class="cmd-testo"><small>${k}</small><p>${esc(v || '—')}</p></div>`).join('')}
          <form class="cmd-gestisci" data-cid="${esc(c.id)}"><label class="campo"><span>Stato</span><select name="stato">${STATI_C.map(s => `<option${st === s ? ' selected' : ''}>${s}</option>`).join('')}</select></label><label class="campo"><span>Messaggio per il candidato</span><input name="messaggio" value="${esc(c.messaggio || '')}" maxlength="500" placeholder="Lo vede lui sul sito, es. Colloquio venerdì alle 21"></label><label class="campo"><span>Nota interna</span><input name="nota" value="${esc(c.nota || '')}" maxlength="300" placeholder="La vede solo l'Alto Comando"></label><div class="cmd-gest-az"><button class="btn p piccolo" type="submit">Salva</button><button class="btn piccolo ghost" type="button" data-copia-cand="${esc(c.id)}">📋 Copia</button><button class="btn piccolo ghost" type="button" data-del-cand="${esc(c.id)}">🗑</button></div></form>
        </div></details>`; }).join('') || '<p class="intro-s">Nessuna candidatura con questi filtri.</p>'}</div>`;
  }
  function schedaVerifiche() {
    const ord = { in_verifica: 0, rifiutato: 1, approvato: 2, esterno: 3 };
    const NOMI = { in_verifica: 'Da verificare', rifiutato: 'Rifiutato', approvato: 'Membro', esterno: 'Esterno' };
    const COL = { in_verifica: 'var(--giallo)', rifiutato: 'var(--rosso)', approvato: 'var(--verde)', esterno: '#8a96b6' };
    const L = [...C.membri].sort((a, b) => (ord[a.stato] ?? 9) - (ord[b.stato] ?? 9));
    return `<p class="intro-s">Chi entra con Discord dice se fa parte della LSPD e manda uno screen. Se approvi, gli si apre tutto il sito; gli esterni e chi è in attesa vedono solo Bandi e Manuale.</p>
      <div class="cmd-ver">${L.map(x => `<article class="cmd-v" style="--sc:${COL[x.stato] || 'var(--blu)'}">
        <div class="cmd-v-t"><img src="${esc(x.avatar || avatarBase(x.discord_id || '0'))}" alt="" data-base="${esc(avatarBase(x.discord_id || '0'))}"><div><b>${esc(x.nome || x.discord_nome || '—')}</b><small>${esc(x.discord_nome || '')}${x.discord_id ? ` · <a href="https://discord.com/users/${esc(x.discord_id)}" target="_blank" rel="noopener">profilo Discord</a>` : ''}</small></div><span class="pill st">${esc(NOMI[x.stato] || x.stato)}</span></div>
        ${x.stato === 'approvato' ? `<label class="cmd-grado"><span>Grado nella LSPD</span><select data-mgrado="${esc(x.user_id)}"><option value="">—</option>${GRADI_LISTA.map(g => `<option${g === x.grado ? ' selected' : ''}>${esc(g)}</option>`).join('')}</select></label>` : ''}
        <div class="cmd-v-g">${x.grado ? `Grado dichiarato: <b>${esc(x.grado)}</b> · ` : ''}${quando(x.aggiornato || x.creato)}${x.verificato_da ? ` · verificato da ${esc(x.verificato_da)}` : ''}</div>
        ${x._url ? `<a class="cmd-v-img" href="${esc(x._url)}" target="_blank" rel="noopener"><img src="${esc(x._url)}" alt="Screen di verifica" loading="lazy"><span>Apri lo screen ↗</span></a>` : x.stato !== 'esterno' ? '<div class="cmd-v-noimg">Nessuno screen</div>' : ''}
        ${x.stato !== 'esterno' ? `<form class="cmd-v-az" data-uid="${esc(x.user_id)}"><input name="nota" maxlength="200" value="${esc(x.nota || '')}" placeholder="Nota (es. motivo del rifiuto)"><button class="btn verde piccolo" type="submit" value="approvato">✓ Approva</button><button class="btn rosso piccolo" type="submit" value="rifiutato">✗ Rifiuta</button></form>` : ''}
      </article>`).join('') || '<p class="intro-s">Nessuno ha ancora fatto l\'accesso con Discord.</p>'}</div>`;
  }
  // libretti: storico delle modifiche e segnali di chi «fa il furbo»
  function analisiLib(x) {
    const nb = v => ({ verde: '🟢 verde', giallo: '🟡 giallo', rosso: '🔴 rosso' }[v] || '—'), nr = v => ({ pos: '✓ positivo', neg: '✗ negativo' }[v] || '—');
    const sosp = [], ev = [];
    for (const s of C.storico.filter(y => y.user_id === x.user_id)) {
      const a = { ...LIB_VUOTO, ...(s.prima || {}) }, b = { ...LIB_VUOTO, ...(s.dopo || {}) }, d = [];
      b.lezioni.forEach((v, i) => { if (v !== a.lezioni[i]) { d.push(`${NOMI_LEZ[i]}: ${nb(a.lezioni[i])} → ${nb(v)}`); if (a.lezioni[i] === 'rosso' && v === 'verde') sosp.push(`${NOMI_LEZ[i]} passato da rosso a verde`); if (a.lezioni[i] === 'giallo' && v === 'verde') sosp.push(`${NOMI_LEZ[i]} passato da giallo a verde`); } });
      b.rapporti.forEach((v, i) => { if (v !== a.rapporti[i]) { d.push(`Rapporto ${i + 1}: ${nr(a.rapporti[i])} → ${nr(v)}`); if (a.rapporti[i] === 'neg' && v === 'pos') sosp.push(`Rapporto ${i + 1} cambiato da negativo a positivo`); } });
      if (b.assunto !== a.assunto) {
        d.push(`Assunzione: ${a.assunto ? dataIt(new Date(a.assunto)) : '—'} → ${b.assunto ? dataIt(new Date(b.assunto)) : '—'}`);
        if (s.prima && a.assunto) sosp.push(`Data di assunzione cambiata il ${dataIt(new Date(s.creato))}${b.assunto && a.assunto && new Date(b.assunto) < new Date(a.assunto) ? ' (spostata indietro)' : ''}`);
      }
      if (s.prima && d.length >= 4) sosp.push(`${d.length} modifiche in un solo salvataggio (${quando(s.creato)})`);
      if (d.length || !s.prima) ev.push({ quando: s.creato, d, primo: !s.prima });
    }
    const st = statLib(x.dati), primo = C.storico.find(y => y.user_id === x.user_id);
    if (st.L.assunto && primo && (new Date(primo.creato) - new Date(st.L.assunto)) / 864e5 > 30) sosp.push(`Assunzione dichiarata ${Math.round((new Date(primo.creato) - new Date(st.L.assunto)) / 864e5)} giorni prima del primo salvataggio`);
    if (st.L.assunto && st.giorni < 14 && st.fatti >= 5) sosp.push(`5 rapporti in soli ${st.giorni} giorni`);
    return { ev, sosp: [...new Set(sosp)], st };
  }
  function schedaLibretti() {
    const ord = { da_controllare: 0, non_corrisponde: 1, corretto: 2 };
    const L = C.libretti.map(x => ({ x, a: analisiLib(x) })).sort((p, q) => (q.a.sosp.length > 0) - (p.a.sosp.length > 0) || (ord[p.x.controllo] ?? 9) - (ord[q.x.controllo] ?? 9));
    const nb = { verde: 'v', giallo: 'g', rosso: 'r' };
    return `<p class="intro-s">I libretti che le reclute salvano dall'Accademia. Ogni modifica resta nello storico con data e ora e l'agente non può cancellarla; se cambia qualcosa dopo il vostro controllo, il libretto torna «Da controllare». In cima ci sono quelli con segnali sospetti.</p>
      <div class="cmd-ver">${L.map(({ x, a }) => { const [ct, cc] = CTRL[x.controllo] || CTRL.da_controllare, m = C.membri.find(y => y.user_id === x.user_id), st = a.st; return `<article class="cmd-v cmd-lib" style="--sc:${a.sosp.length ? 'var(--rosso)' : cc}">
        <div class="cmd-v-t"><img src="${esc(x.avatar || avatarBase(x.discord_id || '0'))}" alt="" data-base="${esc(avatarBase(x.discord_id || '0'))}"><div><b>${esc(m?.nome || x.discord_nome || '—')}</b><small>${esc(x.discord_nome || '')}${m?.grado ? ` · ${esc(m.grado)}` : ''}${x.discord_id ? ` · <a href="https://discord.com/users/${esc(x.discord_id)}" target="_blank" rel="noopener">profilo Discord</a>` : ''}</small></div><span class="pill st" style="--sc:${cc}">${esc(ct)}</span></div>
        <div class="lib-riass">
          <div><small>Lezioni</small><span>${st.L.lezioni.map((v, i) => `<i class="lb ${nb[v] || ''}" title="${NOMI_LEZ[i]}"></i>`).join('')}</span><b>${st.verdi}/3</b></div>
          <div><small>Affiancamento</small><b>${st.giorni == null ? '—' : `${st.giorni}/14 g`}</b></div>
          <div><small>Rapporti</small><span>${st.L.rapporti.map(v => `<i class="lr ${v}">${v === 'pos' ? '✓' : v === 'neg' ? '✗' : ''}</i>`).join('')}</span><b>${st.pos}/${st.fatti}</b></div>
        </div>
        <div class="cmd-v-g">${st.pronto ? '<b style="color:var(--verde)">🎓 Dichiara i requisiti per l\'esame pratico</b> · ' : ''}Ultimo salvataggio ${quando(x.salvato)} · ${x.modifiche || 1} salvataggi</div>
        ${a.sosp.length ? `<div class="lib-sosp"><b>⚠ Da controllare bene</b><ul>${a.sosp.map(z => `<li>${esc(z)}</li>`).join('')}</ul></div>` : ''}
        <details class="lib-det"><summary>Storico modifiche (${a.ev.length})</summary><ol class="lib-storia">${[...a.ev].reverse().map(e => `<li><time>${quando(e.quando)}</time>${e.primo ? '<b>Primo salvataggio</b>' : ''}${e.d.map(z => `<span>${esc(z)}</span>`).join('')}</li>`).join('') || '<li>Nessuna modifica registrata</li>'}</ol></details>
        <form class="cmd-v-az cmd-lib-az" data-luid="${esc(x.user_id)}"><input name="nota" maxlength="300" value="${esc(x.nota_comando || '')}" placeholder="Nota per l'agente (es. il rapporto 3 non risulta)"><button class="btn verde piccolo" type="submit" value="corretto">✓ Corretto</button><button class="btn rosso piccolo" type="submit" value="non_corrisponde">✗ Non corrisponde</button></form>
        ${x.controllato_da ? `<small class="lib-ctrl">Controllato da ${esc(x.controllato_da)} · ${quando(x.controllato)}</small>` : ''}
      </article>`; }).join('') || '<p class="intro-s">Nessuna recluta ha ancora salvato il libretto.</p>'}</div>`;
  }
  // ruoli del sito: accesso, grado, Area Comando e responsabili dei reparti
  const PROTETTI = ['670641594558316574', '633339352491229184'];
  const NOMI_REP = { hsu: 'H.S.U.', mary: 'MARY', asd: 'A.S.D.' };
  const ACCESSI = [['approvato', 'Membro LSPD'], ['in_verifica', 'In verifica'], ['esterno', 'Esterno'], ['rifiutato', 'Rifiutato']];
  function schedaRuoli() {
    const P = new Map(), add = (id, o) => { if (id) P.set(id, { id, ...(P.get(id) || {}), ...o }); };
    for (const m of C.membri) add(m.discord_id, { m });
    for (const c of C.cmd) add(c.discord_id, { cmd: c });
    for (const r of C.resp) add(r.discord_id, { resp: [...(P.get(r.discord_id)?.resp || []), r] });
    const nomeP = p => p.m?.nome || p.m?.discord_nome || (REP.membri || []).find(x => x.discord_id === p.id)?.nome || (AC.find(a => a.discordId === p.id) ? nomeAC(AC.find(a => a.discordId === p.id)) : '') || 'Non ancora entrato nel sito';
    const q = C.qR.toLowerCase().trim();
    const L = [...P.values()].filter(p => !q || `${p.id} ${nomeP(p)} ${p.m?.discord_nome || ''} ${p.cmd?.grado || ''} ${p.m?.grado || ''}`.toLowerCase().includes(q))
      .sort((a, b) => (!!b.cmd - !!a.cmd) || ((b.resp || []).length - (a.resp || []).length) || nomeP(a).localeCompare(nomeP(b)));
    return `<p class="intro-s">Qui decidi il ruolo di ognuno nel sito: accesso, grado LSPD, Area Comando e responsabile dei reparti. Le modifiche valgono dal prossimo caricamento del sito della persona. Il Capo della Polizia e l'amministratore del sito sono protetti 🔒.</p>
      <form class="riquadro rep-add" id="ruolo-nuovo" novalidate>
        <label class="campo"><span>ID Discord <em>*</em></span><input name="did" inputmode="numeric" maxlength="20" placeholder="es. 123456789012345678"></label>
        <label class="campo"><span>Ruolo</span><select name="ruolo"><option value="comando">Area Comando</option>${Object.entries(NOMI_REP).map(([k, n]) => `<option value="${k}">Responsabile ${n}</option>`).join('')}</select></label>
        <label class="campo"><span>Titolo</span><input name="titolo" maxlength="60" placeholder="es. Comandante · Responsabile HSU"></label>
        <button class="btn p" type="submit">＋ Assegna il ruolo</button>
      </form>
      <label class="cerca-ruoli"><input type="search" data-qr value="${esc(C.qR)}" placeholder="Cerca per nome, ID Discord o grado"></label>
      <div class="cmd-ver">${L.map(p => { const prot = PROTETTI.includes(p.id), mio = C.utente?.id === p.id; return `<article class="cmd-v ruolo" style="--sc:${p.cmd ? 'var(--oro)' : (p.resp || []).length ? 'var(--blu-chiaro)' : p.m?.stato === 'approvato' ? 'var(--verde)' : '#8a96b6'}">
        <div class="cmd-v-t"><img src="${esc(p.m?.avatar || avatarBase(p.id))}" alt="" data-base="${esc(avatarBase(p.id))}"><div><b>${esc(nomeP(p))}${mio ? ' <small>(tu)</small>' : ''}</b><small>${p.m?.discord_nome ? esc(p.m.discord_nome) + ' · ' : ''}<a href="https://discord.com/users/${esc(p.id)}" target="_blank" rel="noopener">${esc(p.id)}</a></small></div></div>
        <div class="ruolo-badge">${p.cmd ? `<span class="pill st" style="--sc:var(--oro)">★ ${esc(p.cmd.grado || 'Comando')}${prot ? ' 🔒' : ''}</span>` : ''}${(p.resp || []).map(r => `<span class="pill st" style="--sc:var(--blu-chiaro)">${esc(r.grado || 'Responsabile ' + NOMI_REP[r.reparto])}</span>`).join('')}${p.m ? `<span class="pill st" style="--sc:${p.m.stato === 'approvato' ? 'var(--verde)' : '#8a96b6'}">${esc((ACCESSI.find(a => a[0] === p.m.stato) || ['', p.m.stato])[1])}${p.m.grado ? ' · ' + esc(p.m.grado) : ''}</span>` : ''}</div>
        ${p.m ? `<div class="ruolo-r2"><label class="cmd-grado"><span>Accesso</span><select data-racc="${esc(p.m.user_id)}">${ACCESSI.map(([v, t]) => `<option value="${v}"${v === p.m.stato ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
          <label class="cmd-grado"><span>Grado</span><select data-mgrado="${esc(p.m.user_id)}"><option value="">—</option>${GRADI_LISTA.map(g => `<option${g === p.m.grado ? ' selected' : ''}>${esc(g)}</option>`).join('')}</select></label></div>` : '<small class="lib-ctrl">Non ha ancora fatto l\'accesso con Discord: il ruolo vale appena entra.</small>'}
        <div class="ruolo-r">
          <label class="app-chk"><input type="checkbox" data-rcmd="${esc(p.id)}"${p.cmd ? ' checked' : ''}${prot ? ' disabled' : ''}> Area Comando${prot ? ' 🔒' : ''}</label>
          ${p.cmd ? `<input class="ruolo-tit" data-rcmdtit="${esc(p.id)}" maxlength="60" value="${esc(p.cmd.grado || '')}" placeholder="Titolo"${prot ? ' disabled' : ''}>` : ''}
          ${Object.entries(NOMI_REP).map(([k, n]) => `<label class="app-chk"><input type="checkbox" data-rresp="${esc(p.id)}" data-rrep="${k}"${(p.resp || []).some(r => r.reparto === k) ? ' checked' : ''}> Responsabile ${n}</label>`).join('')}
        </div>
      </article>`; }).join('') || '<p class="intro-s">Nessuno trovato.</p>'}</div>`;
  }
  async function salvaRuolo(fn, ok) {
    const sb = await db(); const { error } = await fn(sb);
    if (error) { toast('Non riuscito: ' + error.message, 'ko'); await caricaCmd(sb); renderScheda(); return false; }
    await caricaCmd(sb); renderCmd(); toast(ok, 'ok'); return true;
  }
  function schedaAppuntamenti() {
    const COLA = { Ricevuto: 'var(--giallo)', Confermato: 'var(--verde)', Rifiutato: 'var(--rosso)', Completato: 'var(--blu-chiaro)', Annullato: '#8a96b6' };
    const aperti = x => ['Ricevuto', 'Confermato'].includes(x.stato);
    const L = C.app.filter(x => C.fA === 'tutti' || (C.fA === 'aperti' ? aperti(x) : x.stato === C.fA)).sort((a, b) => (b.urgente === true) - (a.urgente === true) || (a.stato === 'Ricevuto' ? -1 : 0) - (b.stato === 'Ricevuto' ? -1 : 0));
    const det = d => Object.entries(d || {}).filter(([, v]) => v !== '' && v != null && v !== false).map(([k, v]) => `<div><small>${esc(k)}</small><b>${esc(v === true ? 'Sì' : v)}</b></div>`).join('');
    const loc = s => { if (!s) return ''; const d = new Date(s), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; };
    return `<p class="intro-s">Le richieste dei cittadini dalla pagina Appuntamenti. Conferma giorno, ora e agente: il cittadino lo vede sul sito con il suo codice pratica.</p>
      <div class="cp-filtri" style="margin-bottom:12px">${[['aperti', 'Da gestire e confermati'], ['Ricevuto', 'Nuovi'], ['Confermato', 'Confermati'], ['Completato', 'Completati'], ['Rifiutato', 'Rifiutati'], ['tutti', 'Tutti']].map(([k, t]) => `<button type="button" class="cp-f${C.fA === k ? ' on' : ''}" data-fa="${k}">${t}</button>`).join('')}</div>
      <div class="cmd-ver">${L.map(x => `<article class="cmd-v cmd-app" style="--sc:${COLA[x.stato] || 'var(--blu)'}">
        <div class="cmd-v-t"><span class="app-tipo-ico">${esc((TIPI_APP.find(t => t[2] === x.tipo) || ['', '💬'])[1])}</span><div><b>${esc(x.tipo)}${x.urgente ? ' · <span style="color:var(--rosso)">URGENTE</span>' : ''}</b><small><code>${esc(x.protocollo)}</code> · ${quando(x.creato)}</small></div><span class="pill st" style="--sc:${COLA[x.stato]}">${esc(x.stato)}</span></div>
        <div class="app-dati">
          <div><small>Cittadino</small><b>${esc(x.nome)}</b></div><div><small>Nato il</small><b>${esc(x.nascita || '—')}</b></div><div><small>Telefono</small><b>${esc(x.telefono || '—')}</b></div>
          <div><small>Discord</small><b>${esc(x.discord || '—')}${x.discord_id ? ` · <a href="https://discord.com/users/${esc(x.discord_id)}" target="_blank" rel="noopener">profilo</a>` : ''}</b></div>
          <div><small>Con chi</small><b>${esc(x.con_chi || '—')}</b></div><div><small>Preferenza</small><b>${x.giorno ? dataIt(new Date(x.giorno)) : 'Qualsiasi giorno'} · ${esc(x.fascia || '')}</b></div>
          ${x.alternative ? `<div class="largo"><small>Altre disponibilità</small><b>${esc(x.alternative)}</b></div>` : ''}${det(x.dettagli)}
        </div>
        <p class="app-motivo">${esc(x.motivo)}</p>
        <form class="cmd-app-form" data-aid="${esc(x.id)}">
          <label class="campo"><span>Stato</span><select name="stato">${['Ricevuto', 'Confermato', 'Completato', 'Rifiutato', 'Annullato'].map(s => `<option${s === x.stato ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
          <label class="campo"><span>Giorno e ora</span><input type="datetime-local" name="confermato_per" value="${esc(loc(x.confermato_per))}"></label>
          <label class="campo"><span>Con chi</span><input name="assegnato" maxlength="80" value="${esc(x.assegnato || '')}" placeholder="es. Cpt. Rossi"></label>
          <label class="campo largo"><span>Messaggio per il cittadino</span><input name="messaggio" maxlength="600" value="${esc(x.messaggio || '')}" placeholder="es. Presentati al desk 10 minuti prima con un documento"></label>
          <label class="campo largo"><span>Nota interna (non la vede il cittadino)</span><input name="nota" maxlength="600" value="${esc(x.nota || '')}"></label>
          <div class="com-az">${x.gestito_da ? `<small class="lib-ctrl">Ultima modifica di ${esc(x.gestito_da)} · ${quando(x.aggiornato)}</small>` : ''}<button class="btn piccolo ghost" type="button" data-del-app="${esc(x.id)}">🗑</button><button class="btn p piccolo" type="submit">Salva</button></div>
        </form>
      </article>`).join('') || '<p class="intro-s">Nessun appuntamento in questo elenco.</p>'}</div>`;
  }
  function schedaBandi() {
    if (C.bando) return editorBando(C.bando === 'nuovo' ? null : BANDI.find(b => b.id === C.bando));
    return `<div class="cmd-filtri"><button class="btn p" type="button" data-cmd="nuovo-bando">+ Nuovo bando</button><span class="intro-s" style="margin:0">Un bando nuovo resta «In preparazione» finché non premi «Avvia»: solo il Comando può aprirlo o disattivarlo.</span></div>
      <div class="cmd-bandi">${BANDI.map(b => { const st = statoBando(b); return `<div class="cmd-b"><span class="stato-pill" style="--c:${st === 'aperto' ? 'var(--verde)' : st === 'spento' ? 'var(--giallo)' : '#5d6886'}"><i></i>${NOMI_STATO[st]}</span><div class="cmd-b-t"><b>${esc(b.titolo)}</b><small>${esc(b.numero)} · ${b.attivo && b.apertura ? dataB(b.apertura) : 'da avviare'} → ${dataB(b.chiusura)} · ${esc(b.posti)} posti</small></div><div class="cmd-b-az">${st === 'spento' ? `<button class="btn piccolo p" type="button" data-battiva="${esc(b.id)}" data-on="1">▶ Avvia</button>` : st === 'aperto' ? `<button class="btn piccolo rosso" type="button" data-battiva="${esc(b.id)}" data-on="0">⏹ Disattiva</button>` : ''}<button class="btn piccolo" type="button" data-bmod="${esc(b.id)}">Modifica</button><button class="btn piccolo ghost" type="button" data-annuncio="${esc(b.id)}">📋 Annuncio</button><button class="btn piccolo ghost" type="button" data-del-bando="${esc(b.id)}">🗑</button></div></div>`; }).join('') || '<p class="intro-s">Nessun bando. Creane uno nuovo.</p>'}</div>`;
  }
  function editorBando(b) {
    const v = b || { numero: '', titolo: '', sottotitolo: '', apertoA: 'Agenti LSPD in servizio', apertura: '', chiusura: '', posti: 1, esameRichiesto: true, interno: false, descrizione: '', requisiti: [], preferenziali: [], fasi: [], note: '', esito: '', ordine: BANDI.length };
    const t = (n, lab, val, extra = '') => `<label class="campo"><span>${lab}</span><input name="${n}" value="${esc(val ?? '')}" ${extra}></label>`;
    const a = (n, lab, val, aiuto = '') => `<label class="campo largo"><span>${lab}</span><textarea name="${n}" rows="4">${esc(val)}</textarea>${aiuto ? `<small>${aiuto}</small>` : ''}</label>`;
    const fotoBando = f => `<div class="campo largo bf-campo"><span>Foto di copertina</span><label class="bf-drop${f ? ' pieno' : ''}" id="bando-drop"><input type="file" id="bando-file" accept="image/png,image/jpeg,image/webp" hidden>${f ? `<img id="bando-anteprima" src="${esc(f)}" alt="Copertina del bando">` : '<img id="bando-anteprima" alt="" hidden>'}<span class="bf-testo"><b>${f ? 'Cambia la foto' : 'Trascina qui la foto di copertina'}</b><small>${f ? 'Tocca, trascina o incolla un’altra immagine · PNG, JPG o WEBP, max 6 MB' : 'Tocca per sceglierla · PNG, JPG o WEBP, max 6 MB · oppure incollala con Ctrl+V'}</small></span></label><input type="hidden" name="foto" id="bando-foto-val" value="${esc(f || '')}"><div class="bf-az"><small id="bando-foto-stato"></small><button type="button" class="btn piccolo ghost" data-foto-rimuovi>✕ Rimuovi</button></div></div>`;
    return `<form class="riquadro cmd-editor" id="cmd-bando" novalidate><h3 class="r-tit">${b ? 'Modifica bando' : 'Nuovo bando'}</h3><div class="form-griglia">
      ${t('titolo', 'Titolo <em>*</em>', v.titolo, 'maxlength="90" placeholder="es. Reclutamento Reclute LSPD"')}${t('numero', 'Numero del bando', v.numero, 'placeholder="es. Bando n. 02/2026"')}
      ${t('sottotitolo', 'Sottotitolo', v.sottotitolo)}${t('apertoA', 'Aperto a', v.apertoA)}
      ${t('chiusura', 'Chiusura delle candidature <em>*</em>', v.chiusura ? String(v.chiusura).slice(0, 16) : '', 'type="datetime-local"')}<p class="campo"><span>Apertura</span><small style="color:var(--tenue)">${b && b.attivo ? `Avviato il ${dataB(b.apertura)}` : 'Si apre quando premi «Avvia bando»'}</small></p>
      ${t('posti', 'Posti', v.posti, 'type="number" min="1" max="99"')}${t('ordine', 'Posizione in elenco', v.ordine ?? 0, 'type="number"')}
      <div class="campo largo dichiara"><label><input type="checkbox" name="esameRichiesto" ${v.esameRichiesto ? 'checked' : ''}>Per candidarsi serve il test quiz finale superato</label><label><input type="checkbox" name="interno" ${v.interno ? 'checked' : ''}>Bando interno (solo per chi è già nella LSPD)</label></div>
      ${a('descrizione', 'Descrizione', v.descrizione)}
      ${a('requisiti', 'Requisiti', (v.requisiti || []).join('\n'), 'Uno per riga.')}
      ${a('preferenziali', 'Titoli preferenziali', (v.preferenziali || []).join('\n'), 'Uno per riga (facoltativo).')}
      ${a('fasi', 'Fasi della selezione', (v.fasi || []).map(f => f.join(' | ')).join('\n'), 'Una per riga, così: Titolo | descrizione')}
      ${fotoBando(v.foto)}${a('galleria', 'Galleria di foto del bando', (v.galleria || []).join('\n'), 'Una foto per riga (facoltativo), es. immagini/foto/asd-pilota.jpg')}${t('note', 'Nota in fondo al bando', v.note)}${t('esito', 'Esito (per i bandi chiusi)', v.esito)}
      </div><div class="cand-invia"><small>${b ? `Codice del bando: <code>${esc(b.id)}</code>` : 'Il codice del bando viene creato dal titolo.'}</small><button class="btn ghost" type="button" data-cmd="annulla-bando">Annulla</button><button class="btn p" type="submit">Salva bando</button></div></form>`;
  }
  async function salvaBando(form) {
    const f = new FormData(form), g = k => String(f.get(k) || '').trim(), righe = k => g(k).split('\n').map(x => x.trim()).filter(Boolean);
    if (!g('titolo') || !g('chiusura')) { toast('Titolo e chiusura sono obbligatori', 'ko'); return; }
    const vecchio = C.bando !== 'nuovo' ? BANDI.find(b => b.id === C.bando) : null;
    const id = vecchio?.id || (g('titolo').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) + '-' + Date.now().toString(36).slice(-4));
    const dati = { numero: g('numero'), titolo: g('titolo'), sottotitolo: g('sottotitolo'), apertoA: g('apertoA'), apertura: vecchio?.apertura || '', attivo: !!vecchio?.attivo, chiusura: g('chiusura'), posti: +g('posti') || 1, esameRichiesto: !!f.get('esameRichiesto'), interno: !!f.get('interno'), descrizione: g('descrizione'), requisiti: righe('requisiti'), preferenziali: righe('preferenziali'), fasi: righe('fasi').map(r => { const [x, ...d] = r.split('|'); return [x.trim(), d.join('|').trim()]; }), note: g('note'), esito: g('esito'), foto: g('foto'), galleria: righe('galleria') };
    const sb = await db(); const { error } = await sb.from(T('bandi')).upsert({ id, dati, ordine: +g('ordine') || 0, aggiornato: new Date().toISOString() });
    if (error) { toast('Salvataggio non riuscito: ' + error.message, 'ko'); return; }
    toast(vecchio?.attivo ? 'Bando salvato ✓ Le modifiche sono già sul sito' : 'Bando salvato ✓ Premi «Avvia» quando vuoi aprirlo', 'ok'); C.bando = null; await caricaCmd(sb); nastro(); aggiornaBandiHome(); renderCmd();
  }
  /* ── Copertina del bando: trascina, scegli o incolla la foto ── */
  async function copertinaBando(f) {
    const drop = $('#bando-drop'); if (!f || !drop) return;
    if (!/^image\/(png|jpe?g|webp)$/.test(f.type)) { toast('Serve un\'immagine PNG, JPG o WEBP', 'ko'); return; }
    if (f.size > 6 * 1024 * 1024) { toast('La copertina supera i 6 MB', 'ko'); return; }
    const ant = $('#bando-anteprima'), stato = $('#bando-foto-stato');
    if (ant) { ant.src = URL.createObjectURL(f); ant.hidden = false; }
    drop.classList.add('pieno');
    const b = $('.bf-testo b', drop); if (b) b.textContent = 'Cambia la foto';
    if (stato) stato.textContent = 'Caricamento in corso…';
    const sb = await db();
    if (!sb) { if (stato) stato.textContent = ''; toast('Archivio non raggiungibile', 'ko'); return; }
    const ext = f.type === 'image/jpeg' ? 'jpg' : f.type.split('/')[1];
    const base = String(C.bando && C.bando !== 'nuovo' ? C.bando : 'nuovo').replace(/[^a-z0-9-]/gi, '').slice(0, 30) || 'bando';
    const path = `copertine/${base}-${Date.now().toString(36)}.${ext}`;
    const up = await sb.storage.from(BUCKET_COPERTINE).upload(path, f, { contentType: f.type, cacheControl: '31536000', upsert: false });
    if (up.error) { if (stato) stato.textContent = ''; toast('Caricamento non riuscito: ' + up.error.message, 'ko'); return; }
    const url = sb.storage.from(BUCKET_COPERTINE).getPublicUrl(path).data.publicUrl;
    const campo = $('#bando-foto-val'); if (campo) campo.value = url;
    if (stato) stato.textContent = 'Foto caricata ✓ — salva il bando per vederla sul sito';
    toast('Copertina caricata', 'ok');
  }
  document.addEventListener('dragover', e => { const d = e.target.closest?.('#bando-drop'); if (!d) return; e.preventDefault(); d.classList.add('sopra'); });
  document.addEventListener('dragleave', e => { const d = e.target.closest?.('#bando-drop'); if (d) d.classList.remove('sopra'); });
  document.addEventListener('drop', e => { const d = e.target.closest?.('#bando-drop'); if (!d) return; e.preventDefault(); d.classList.remove('sopra'); const f = [...(e.dataTransfer?.files || [])].find(x => x.type.startsWith('image/')); if (f) copertinaBando(f); });
  document.addEventListener('change', e => { if (e.target.id === 'bando-file') { copertinaBando(e.target.files && e.target.files[0]); e.target.value = ''; } });
  document.addEventListener('paste', e => { if (!document.getElementById('bando-drop') || document.getElementById('pt-drop')?.offsetParent) return; const f = [...(e.clipboardData?.files || [])].find(x => x.type.startsWith('image/')); if (f) { e.preventDefault(); copertinaBando(f); } });
  document.addEventListener('click', e => { if (!e.target.closest('[data-foto-rimuovi]')) return; const v = $('#bando-foto-val'); if (v) v.value = ''; const a = $('#bando-anteprima'); if (a) { a.hidden = true; a.removeAttribute('src'); } const d = $('#bando-drop'); d?.classList.remove('pieno'); const b = $('.bf-testo b', d); if (b) b.textContent = 'Trascina qui la foto di copertina'; const st = $('#bando-foto-stato'); if (st) st.textContent = 'Copertina rimossa: salva il bando per toglierla dal sito'; });
  /* ═════════════ SCHEDA MANUALE (Area Comando) ═════════════ */
  let MAN_TMP = null;
  function schedaManuale() {
    const m = C.manuale;
    return `<p class="intro-s">Da qui aggiorni il manuale operativo che vedono tutti sul sito. Carica il file <b>.docx</b> (oppure .html o .txt): il sito lo converte in capitoli e articoli mantenendo la grafica di adesso — board della Gerarchia con i profili Discord, tabella codici con i filtri, riquadri, tabelle e immagini — e te lo mostra in anteprima. <b>Niente va online finché non premi «Pubblica».</b></p>
      <div class="riquadro">
        <h3 class="r-tit">Versione online</h3>
        ${m ? `<div class="man-dati">
            <div><small>Titolo</small><b>${esc(m.titolo || 'Manuale operativo LSPD')}</b></div>
            <div><small>Aggiornato al</small><b>${esc(m.versione || '—')}</b></div>
            <div><small>Pubblicato da</small><b>${esc(m.aggiornato_da || '—')}</b></div>
            <div><small>Pubblicato il</small><b>${quando(m.aggiornato_il)}</b></div>
          </div><div class="man-az"><button class="btn piccolo ghost" type="button" data-man-ripristina>↺ Torna al manuale originale del sito</button></div>`
        : '<p class="intro-s">Nessuna versione caricata: i visitatori vedono il manuale scritto nel sito. Appena pubblichi il primo file, il manuale si aggiorna solo da qui.</p>'}
      </div>
      <div class="riquadro" style="margin-top:16px">
        <h3 class="r-tit">Pubblica una nuova versione</h3>
        <div class="bf-campo">
          <label class="bf-drop" id="man-drop"><input type="file" id="man-file" accept=".docx,.html,.htm,.txt" hidden><span class="bf-testo"><b>Trascina qui il file del manuale</b><small>Word .docx · oppure .html o .txt · un file per volta</small></span></label>
          <div class="bf-az"><small id="man-stato"></small></div>
        </div>
        <div id="man-esito"></div>
      </div>`;
  }
  async function preparaManuale(file) {
    if (!file) return;
    const nome = file.name || '', st = $('#man-stato'), out = $('#man-esito');
    if (!/\.(docx|html?|txt)$/i.test(nome)) { toast('Serve un file .docx (oppure .html o .txt)', 'ko'); return; }
    if (!window.GU_MANUALE) { toast('Convertitore non caricato: ricarica la pagina', 'ko'); return; }
    if (st) st.textContent = 'Conversione in corso…';
    try {
      let html = '';
      if (/\.docx$/i.test(nome)) {
        const m = await caricaMammoth();
        html = (await m.convertToHtml({ arrayBuffer: await file.arrayBuffer() })).value || '';
      } else { html = await file.text(); }
      const conv = window.GU_MANUALE.converti(html);
      if (!conv.articoli) throw new Error('nel file non ho trovato articoli numerati (1.1, 1.2…)');
      MAN_TMP = { nome, html: conv.html, capitoli: conv.capitoli, articoli: conv.articoli, immagini: conv.immagini, versione: conv.versione || dataIt(new Date()), titolo: conv.documento || 'Manuale operativo LSPD' };
      if (st) st.textContent = '';
      if (out) out.innerHTML = '';
      renderAnteprimaManuale();
      toast('File convertito: controlla l\'anteprima', 'ok');
    } catch (err) {
      MAN_TMP = null;
      if (st) st.textContent = '';
      if (out) out.innerHTML = '';
      toast('Conversione non riuscita: ' + (err.message || err), 'ko');
    }
  }
  function caricaMammoth() {
    if (window.mammoth) return Promise.resolve(window.mammoth);
    return new Promise((ok, ko) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js';
      s.onload = () => window.mammoth ? ok(window.mammoth) : ko(new Error('convertitore non disponibile'));
      s.onerror = () => ko(new Error('non riesco a scaricare il convertitore (controlla la connessione)'));
      document.head.appendChild(s);
    });
  }
  function proporzioniManuale(radice) {
    $$('[data-comp="gerarchia"]', radice).forEach(el => { el.innerHTML = '<div class="piramide"></div>'; disegnaPiramide(el.firstElementChild); });
    $$('[data-comp="codici"]', radice).forEach(el => { el.innerHTML = BLOCCO_CODICI.replace(/\sid="radio"/g, ''); disegnaRadio(el); });
  }
  function renderAnteprimaManuale() {
    const out = $('#man-esito'); if (!out || !MAN_TMP) return;
    out.innerHTML = `<div class="man-ok"><b>${esc(MAN_TMP.nome)}</b> · ${MAN_TMP.capitoli} capitoli · ${MAN_TMP.articoli} articoli · ${MAN_TMP.immagini} immagini</div>
      <div class="form-griglia" style="margin-top:12px">
        <label class="campo"><span>Titolo del manuale</span><input id="man-titolo" maxlength="90" value="${esc(MAN_TMP.titolo || 'Manuale operativo LSPD')}"></label>
        <label class="campo"><span>Aggiornato al</span><input id="man-versione" maxlength="30" value="${esc(MAN_TMP.versione || '')}"></label>
      </div>
      <div class="man-az"><button class="btn p" type="button" data-man-pubblica>⬆ Pubblica sul sito</button><button class="btn ghost" type="button" data-man-annulla>Annulla</button></div>
      <p class="intro-s" style="margin:16px 0 0">Anteprima: è quello che vedranno gli agenti. Se un articolo non ti convince, premi «Correggi» e ritocca il testo.</p>
      <div class="man-anteprima" id="man-anteprima"></div>`;
    const cont = $('#man-anteprima');
    cont.innerHTML = MAN_TMP.html;
    proporzioniManuale(cont);
    $$('.art', cont).forEach(art => {
      if (!art.id || $('.man-correggi', art)) return;
      const b = document.createElement('div'); b.className = 'man-correggi';
      b.innerHTML = `<button class="btn piccolo ghost" type="button" data-man-correggi="${esc(art.id)}">✎ Correggi</button>`;
      art.insertBefore(b, art.firstChild);
    });
    setTimeout(() => { try { inCarica(); } catch {} }, 0);
  }
  function correggiArticolo(id) {
    const cont = $('#man-anteprima'); if (!cont) return;
    const art = cont.querySelector('[id="' + id + '"]'); if (!art || $('.man-edit', art)) return;
    const h3 = art.querySelector('h3');
    const corpo = art.innerHTML;
    art.innerHTML = '';
    if (h3) art.appendChild(h3);
    const box = document.createElement('div');
    box.className = 'man-edit';
    box.innerHTML = `<small>Puoi usare &lt;b&gt;, &lt;i&gt;, &lt;ul&gt;&lt;li&gt;, &lt;p&gt;, &lt;figure class="foto-art"&gt;&lt;img src="…"&gt;&lt;/figure&gt;. Il titolo dell'articolo non si modifica qui.</small>
      <textarea spellcheck="false"></textarea>
      <div class="man-az"><button class="btn p piccolo" type="button" data-man-salva="${esc(id)}">Salva la correzione</button><button class="btn piccolo ghost" type="button" data-man-annulla-mod>Annulla</button></div>`;
    box.querySelector('textarea').value = corpo;
    art.appendChild(box);
  }
  function salvaCorrezione(id) {
    const cont = $('#man-anteprima'); if (!cont || !MAN_TMP) return;
    const art = cont.querySelector('[id="' + id + '"]'); if (!art) return;
    const area = art.querySelector('.man-edit textarea'); if (!area) return;
    const tmp = document.createElement('div'); tmp.innerHTML = MAN_TMP.html;
    const originale = tmp.querySelector('[id="' + id + '"]'); if (!originale) return;
    originale.innerHTML = area.value;
    MAN_TMP.html = tmp.innerHTML;
    const t = $('#man-titolo'), v = $('#man-versione');
    if (t) MAN_TMP.titolo = t.value; if (v) MAN_TMP.versione = v.value;
    renderAnteprimaManuale();
    toast('Correzione salvata: ricordati di pubblicare', 'ok');
  }
  async function pubblicaManuale() {
    if (!MAN_TMP) return;
    const sb = await db(); if (!sb) { toast('Archivio non raggiungibile', 'ko'); return; }
    const titolo = (($('#man-titolo') || {}).value || '').trim() || 'Manuale operativo LSPD';
    const versione = (($('#man-versione') || {}).value || '').trim() || dataIt(new Date());
    const st = $('#man-stato'); if (st) st.textContent = 'Pubblicazione in corso…';
    let html = MAN_TMP.html;
    const imgs = [...new Set([...html.matchAll(/src="(data:image\/[^"]+)"/g)].map(x => x[1]))];
    for (const d of imgs) {
      try {
        const blob = await (await fetch(d)).blob();
        const ext = (blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
        const percorso = `manuale/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const up = await sb.storage.from(BUCKET_MANUALE).upload(percorso, blob, { contentType: blob.type, cacheControl: '31536000', upsert: false });
        if (!up.error) { const url = sb.storage.from(BUCKET_MANUALE).getPublicUrl(percorso).data.publicUrl; html = html.split(d).join(url); }
      } catch {}
    }
    const { error } = await sb.from(T('manuale')).upsert({ id: 'principale', titolo, versione, contenuto: html, aggiornato_da: C.utente?.nome || 'Comando', aggiornato_il: new Date().toISOString() });
    if (error) { if (st) st.textContent = ''; toast('Pubblicazione non riuscita: ' + error.message, 'ko'); return; }
    MAN_TMP = null;
    applicaManuale(html, versione);
    toast('Manuale pubblicato ✓ è già online', 'ok');
    await caricaCmd(sb); renderCmd();
  }
  async function ripristinaManuale() {
    if (!(await chiedi('Tornare al manuale originale?', 'La versione caricata viene eliminata e i visitatori rivedono il manuale scritto nel sito. Il tuo file resta sul computer.', 'Ripristina', 'Annulla'))) return;
    const sb = await db(); const { error } = await sb.from(T('manuale')).delete().eq('id', 'principale');
    if (error) { toast('Non riuscito: ' + error.message, 'ko'); return; }
    toast('Manuale originale ripristinato: ricarico la pagina', 'ok');
    setTimeout(() => location.reload(), 900);
  }
  cmdEl.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-man-pubblica]')) return pubblicaManuale();
    if (t.closest('[data-man-ripristina]')) return ripristinaManuale();
    if (t.closest('[data-man-annulla]')) { MAN_TMP = null; return renderScheda(); }
    if (t.closest('[data-man-annulla-mod]')) return renderAnteprimaManuale();
    const corr = t.closest('[data-man-correggi]'); if (corr) return correggiArticolo(corr.dataset.manCorreggi);
    const salv = t.closest('[data-man-salva]'); if (salv) return salvaCorrezione(salv.dataset.manSalva);
  });
  cmdEl.addEventListener('dragover', e => { const d = e.target.closest('#man-drop'); if (!d) return; e.preventDefault(); d.classList.add('sopra'); });
  cmdEl.addEventListener('dragleave', e => { const d = e.target.closest('#man-drop'); if (d) d.classList.remove('sopra'); });
  cmdEl.addEventListener('drop', e => { const d = e.target.closest('#man-drop'); if (!d) return; e.preventDefault(); d.classList.remove('sopra'); const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) preparaManuale(f); });
  cmdEl.addEventListener('change', e => { if (e.target.id === 'man-file') { const f = e.target.files && e.target.files[0]; e.target.value = ''; preparaManuale(f); } });

  function esportaCSV() {
    const L = esitiFiltrati(), q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = ['Data;Nome;Matricola;Discord;Esame;Punti;Totale;Percentuale;Esito;Tempo;Uscite dalla pagina;Tentativo;Codice', ...L.map(e => [quando(e.creato), e.nome, e.matricola, e.discord, nomeEsame(e.esame), e.punti, e.totale, e.percentuale, e.superato ? 'Superato' : 'Non superato', e.tempo != null ? mmss(+e.tempo) : '', e.uscite, e.tentativo, e.codice].map(q).join(';'))].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })); a.download = `esiti-esami-${dataIt(new Date()).replace(/\//g, '-')}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }
  const testoCand = c => [`📨 **CANDIDATURA · ${(c.bando_titolo || '').toUpperCase()}**`, `Protocollo \`${c.protocollo || '—'}\` · Stato: **${c.stato || 'Nuova'}**`, '', `**Personaggio:** ${c.nome}`, `**Documento:** ${c.matricola || '—'}`, `**Lavoro attuale:** ${c.grado || '—'}`, `**Discord:** ${c.discord}${c.discord_id ? ` (<@${c.discord_id}>)` : ''}`, `**Età:** ${c.eta ?? '—'}`, `**Ore a settimana:** ${c.ore || '—'}`, `**Fasce orarie:** ${c.fasce || '—'}`, c.ufficiale ? `**Ufficiale proponente:** ${c.ufficiale}` : null, `**Test quiz finale:** ${c.esame || '—'}`, '', `**Motivazione:**\n${c.motivazione || '—'}`, '', `**Caso pratico:**\n${c.caso || '—'}`].filter(x => x !== null).join('\n');
  async function elimina(tab, id, cosa) {
    if (!(await chiedi(`Eliminare ${cosa}?`, 'L\'eliminazione è definitiva: non si può annullare.', 'Elimina', 'Annulla'))) return;
    const sb = await db(); const { error } = await sb.from(T(tab)).delete().eq('id', id);
    if (error) { toast('Eliminazione non riuscita: ' + error.message, 'ko'); return; }
    toast('Eliminato', 'ok'); await caricaCmd(sb); nastro(); aggiornaBandiHome(); renderCmd();
  }
  cmdEl.addEventListener('click', async e => {
    const t = e.target;
    const cs = t.closest('[data-cs]'); if (cs) { C.scheda = cs.dataset.cs; C.bando = null; renderCmd(); return; }
    const c = t.closest('[data-cmd]')?.dataset.cmd;
    if (c === 'entra') return entraDiscord('comando');
    if (c === 'esci') { const sb = await db(); try { await sb?.auth.signOut(); } catch {} C.utente = null; toast('Sei uscito dall\'Area Comando'); return areaComando(); }
    if (c === 'riprova') { _sb = null; return areaComando(); }
    if (c === 'aggiorna') { await caricaCmd(); renderCmd(); toast('Dati aggiornati', 'ok'); return; }
    if (c === 'csv') return esportaCSV();
    if (c === 'nuovo-bando') { C.bando = 'nuovo'; return renderScheda(); }
    if (c === 'annulla-bando') { C.bando = null; return renderScheda(); }
    const bm = t.closest('[data-bmod]'); if (bm) { C.bando = bm.dataset.bmod; return renderScheda(); }
    const an = t.closest('[data-annuncio]'); if (an) { const b = BANDI.find(x => x.id === an.dataset.annuncio); toast((await copia(annuncio(b))) ? 'Annuncio copiato: incollalo su Discord' : 'Copia non riuscita', 'ok'); return; }
    const cc = t.closest('[data-copia-cand]'); if (cc) { const x = C.cand.find(y => String(y.id) === cc.dataset.copiaCand); toast((await copia(testoCand(x))) ? 'Candidatura copiata' : 'Copia non riuscita', 'ok'); return; }
    const d1 = t.closest('[data-del-esito]'); if (d1) return elimina('esiti', d1.dataset.delEsito, 'questo esito');
    const fa2 = t.closest('[data-fa]'); if (fa2) { C.fA = fa2.dataset.fa; renderScheda(); return; }
    const da = t.closest('[data-del-app]'); if (da) return elimina('appuntamenti', da.dataset.delApp, 'questo appuntamento');
    const d2 = t.closest('[data-del-cand]'); if (d2) return elimina('candidature', d2.dataset.delCand, 'questa candidatura');
    const d3 = t.closest('[data-del-bando]'); if (d3) return elimina('bandi', d3.dataset.delBando, 'questo bando');
  });
  const filtroCmd = el => { C[el.dataset.cf] = el.value; const testo = el.tagName === 'INPUT', pos = testo ? el.selectionStart : 0; renderScheda(); if (testo) { const n = $(`[data-cf="${el.dataset.cf}"]`, cmdEl); n.focus(); n.setSelectionRange(pos, pos); } };
  cmdEl.addEventListener('input', e => { if (e.target.matches('input[data-cf]')) filtroCmd(e.target); });
  cmdEl.addEventListener('change', e => { if (e.target.matches('select[data-cf]')) filtroCmd(e.target); });
  cmdEl.addEventListener('change', async e => {
    const t = e.target;
    if (t.matches('[data-racc]')) return salvaRuolo(sb => sb.from(T('membri')).update({ stato: t.value }).eq('user_id', t.dataset.racc), `Accesso aggiornato: ${(ACCESSI.find(a => a[0] === t.value) || ['', t.value])[1]} ✓`);
    if (t.matches('[data-rcmdtit]')) return salvaRuolo(sb => sb.from(T('comandanti')).update({ grado: t.value.trim() || 'Comando' }).eq('discord_id', t.dataset.rcmdtit), 'Titolo aggiornato ✓');
    if (t.matches('[data-rcmd]')) {
      const id = t.dataset.rcmd;
      if (t.checked) return salvaRuolo(sb => sb.from(T('comandanti')).upsert({ discord_id: id, grado: 'Comando' }), '★ Area Comando assegnata: la vede dal prossimo accesso');
      if (!(await chiedi('Togliere l\'Area Comando?', C.utente?.id === id ? 'Stai togliendo l\'Area Comando a te stesso: non potrai più tornare qui.' : 'Non potrà più vedere esiti, candidature, bandi e ruoli.', 'Togli', 'Annulla'))) { t.checked = true; return; }
      return salvaRuolo(sb => sb.from(T('comandanti')).delete().eq('discord_id', id), 'Area Comando tolta');
    }
    if (t.matches('[data-rresp]')) {
      const id = t.dataset.rresp, r = t.dataset.rrep;
      return t.checked ? salvaRuolo(sb => sb.from(T('responsabili')).upsert({ discord_id: id, reparto: r, grado: 'Responsabile ' + NOMI_REP[r] }), `Responsabile ${NOMI_REP[r]} assegnato ✓`)
        : salvaRuolo(sb => sb.from(T('responsabili')).delete().eq('discord_id', id).eq('reparto', r), `Non è più responsabile ${NOMI_REP[r]}`);
    }
    const s = e.target.closest('[data-mgrado]'); if (!s) return;
    const sb = await db(); const { error } = await sb.from(T('membri')).update({ grado: s.value || null }).eq('user_id', s.dataset.mgrado);
    if (error) { toast('Grado non salvato: ' + error.message, 'ko'); return; }
    const x = C.membri.find(y => y.user_id === s.dataset.mgrado); if (x) x.grado = s.value || null;
    toast(`Grado aggiornato: ${s.value || 'nessuno'} ✓ ${/^recluta/i.test(s.value) || !s.value ? '' : '· ora vede l\'Area LSPD'}`, 'ok');
  });
  cmdEl.addEventListener('input', e => {
    const q = e.target.closest('[data-qr]'); if (!q) return;
    C.qR = q.value; renderScheda(); const n = $('[data-qr]'); n.focus(); n.setSelectionRange(n.value.length, n.value.length);
  });
  cmdEl.addEventListener('submit', async e => {
    e.preventDefault();
    if (e.target.id === 'ruolo-nuovo') {
      const f = e.target, id = f.did.value.trim(), r = f.ruolo.value, tit = f.titolo.value.trim();
      if (!/^\d{17,20}$/.test(id)) { toast('L\'ID Discord è un numero di 17-20 cifre', 'ko'); return; }
      return r === 'comando' ? salvaRuolo(sb => sb.from(T('comandanti')).upsert({ discord_id: id, grado: tit || 'Comando' }), '★ Area Comando assegnata')
        : salvaRuolo(sb => sb.from(T('responsabili')).upsert({ discord_id: id, reparto: r, grado: tit || 'Responsabile ' + NOMI_REP[r] }), `Responsabile ${NOMI_REP[r]} assegnato ✓`);
    }
    if (e.target.id === 'cmd-bando') return salvaBando(e.target);
    const fa = e.target.closest('.cmd-app-form');
    if (fa) {
      const f = new FormData(fa), sb = await db(), q = k => String(f.get(k) || '').trim();
      const quando = q('confermato_per');
      if (q('stato') === 'Confermato' && !quando) { toast('Per confermare scegli giorno e ora', 'ko'); return; }
      const { error } = await sb.from(T('appuntamenti')).update({ stato: q('stato'), confermato_per: quando ? new Date(quando).toISOString() : null, assegnato: q('assegnato') || null, messaggio: q('messaggio') || null, nota: q('nota') || null }).eq('id', fa.dataset.aid);
      if (error) { toast('Salvataggio non riuscito: ' + error.message, 'ko'); return; }
      await caricaCmd(sb); renderCmd(); toast(q('stato') === 'Confermato' ? 'Appuntamento confermato ✓ Il cittadino lo vede sul sito' : 'Appuntamento aggiornato ✓', 'ok'); return;
    }
    const fl = e.target.closest('.cmd-lib-az');
    if (fl) {
      const controllo = e.submitter?.value, nota = String(new FormData(fl).get('nota') || '').trim(), sb = await db();
      if (!['corretto', 'non_corrisponde'].includes(controllo)) return;
      const { error } = await sb.from(T('libretti')).update({ controllo, nota_comando: nota || null }).eq('user_id', fl.dataset.luid);
      if (error) { toast('Salvataggio non riuscito: ' + error.message, 'ko'); return; }
      const x = C.libretti.find(y => y.user_id === fl.dataset.luid); if (x) { x.controllo = controllo; x.nota_comando = nota; x.controllato_da = C.utente?.nome || ''; x.controllato = new Date().toISOString(); }
      toast(controllo === 'corretto' ? 'Libretto segnato come corretto ✓' : 'Libretto segnato come non corrispondente: l\'agente vede la tua nota', controllo === 'corretto' ? 'ok' : 'ko'); renderCmd(); return;
    }
    const fv = e.target.closest('.cmd-v-az');
    if (fv) {
      const stato = e.submitter?.value, nota = String(new FormData(fv).get('nota') || '').trim(), sb = await db();
      if (!['approvato', 'rifiutato'].includes(stato)) return;
      const { error } = await sb.from(T('membri')).update({ stato, nota: nota || null, verificato_da: C.utente?.nome || null }).eq('user_id', fv.dataset.uid);
      if (error) { toast('Salvataggio non riuscito: ' + error.message, 'ko'); return; }
      const x = C.membri.find(y => y.user_id === fv.dataset.uid); if (x) { x.stato = stato; x.nota = nota; }
      toast(stato === 'approvato' ? 'Membro approvato ✓ Ora vede tutto il sito' : 'Verifica rifiutata', stato === 'approvato' ? 'ok' : 'ko'); renderCmd(); return;
    }
    const fg = e.target.closest('.cmd-gestisci');
    if (fg) {
      const f = new FormData(fg), sb = await db();
      const { error } = await sb.from(T('candidature')).update({ stato: String(f.get('stato')), nota: String(f.get('nota') || '').trim() || null, messaggio: String(f.get('messaggio') || '').trim() || null }).eq('id', fg.dataset.cid);
      if (error) { toast('Salvataggio non riuscito: ' + error.message, 'ko'); return; }
      const x = C.cand.find(y => String(y.id) === fg.dataset.cid); if (x) { x.stato = String(f.get('stato')); x.nota = String(f.get('nota') || '').trim(); x.messaggio = String(f.get('messaggio') || '').trim(); }
      toast('Candidatura aggiornata ✓ Il candidato vede l\'esito sul sito', 'ok'); renderCmd();
    }
  });
  if (DB_ATTIVO) db().then(sb => {
    if (!sb) return;
    sb.auth.onAuthStateChange((ev, s) => {
      if (!s || (ev !== 'SIGNED_IN' && ev !== 'INITIAL_SESSION')) return;
      let dopo = null; try { dopo = sessionStorage.getItem('gu-dopo-login'); sessionStorage.removeItem('gu-dopo-login'); } catch {}
      if (dopo) setTimeout(() => { controllaAccesso(); if (dopo === 'comando') { if (location.hash !== '#comando') location.hash = 'comando'; else areaComando(); } }, 0);
    });
    caricaBandiDB(); controllaAccesso();
  });

  /* ═════════════ ACCESSO AL SITO (Discord + verifica con screen) ═════════════ */
  // Chi non è verificato come membro della LSPD vede solo queste sezioni:
  const VISTE_LIBERE = ['home', 'regolamento', 'bandi', 'appuntamenti', 'comando', 'bloccato'];
  const ACC = { stato: DB_ATTIVO ? (LS.get('gu-acc', null)?.stato || 'ospite') : 'aperto', utente: null, riga: null };
  const accessoPieno = () => ['aperto', 'membro', 'comandante'].includes(ACC.stato);
  const puoVedere = v => accessoPieno() || VISTE_LIBERE.includes(v);
  const ETICH = { ospite: ['Ospite', '#8a96b6'], esterno: ['Esterno', '#8a96b6'], in_verifica: ['In verifica', 'var(--giallo)'], rifiutato: ['Non verificato', 'var(--rosso)'], membro: ['Membro LSPD', 'var(--verde)'], comandante: ['Area Comando', 'var(--oro)'] };
  const GRADI_LISTA = FASCE.flatMap(([, , g]) => g.map(x => x[0])).reverse();
  const porta = $('#porta'), pbox = $('#porta-box'), chip = $('#account');
  let fileScreen = null;

  function renderChip() {
    if (ACC.stato === 'aperto') { chip.hidden = true; return; }
    chip.hidden = false;
    if (!ACC.utente) { chip.className = 'account dc'; chip.innerHTML = `${ICO_DC}<span>Accedi</span>`; chip.title = 'Accedi con Discord'; return; }
    const [t, c] = ETICH[ACC.stato] || ETICH.ospite;
    chip.className = 'account'; chip.style.setProperty('--sc', c); chip.title = 'Il tuo accesso';
    chip.innerHTML = `<img src="${esc(ACC.utente.avatar || avatarBase(ACC.utente.id || '0'))}" alt="" data-base="${esc(avatarBase(ACC.utente.id || '0'))}"><span>${esc(t)}</span><i></i>`;
  }
  function applicaAccesso() {
    document.body.dataset.accesso = ACC.stato;
    $$('.nav a[data-v]').forEach(a => a.classList.toggle('chiuso', !puoVedere(a.dataset.v)));
    $$('a.cat, a.cap-a.esa').forEach(c => c.classList.toggle('chiuso', !puoVedere(risolvi(c.getAttribute('href').slice(1)).v)));
    const nc = $('.nav-cmd'); if (nc) nc.hidden = !(ACC.stato === 'comandante' || ACC.stato === 'aperto');
    const na = $('.nav-area'); if (na) na.hidden = !(DB_ATTIVO && ['membro', 'comandante'].includes(ACC.stato));
    const al = $('#ag-link'); if (al) al.hidden = !(DB_ATTIVO && sonoAgente());
    if (vista === 'area') areaAgenti();
    renderChip(); mostraDefcon(); if (ACC.utente) { contaComunicazioni(); contaAppAgenti(); }
    if (DB_ATTIVO) LS.set('gu-acc', { stato: ACC.stato });
    if (vista === 'bandi' && $('#candidatura').hidden) renderBandi();
    if (vista && !puoVedere(vista)) vai();
    else if (vista === 'bloccato') vai();
  }
  function mostraBloccato(v) {
    mostraVista('bloccato');
    const nome = { strumenti: 'Strumenti', esami: 'Esami', accademia: 'Accademia', reparti: 'Reparti', area: 'Area LSPD' }[v] || 'Sezione riservata';
    const [t, c] = ETICH[ACC.stato] || ETICH.ospite;
    const testo = ACC.stato === 'in_verifica' ? 'Il tuo screen è in verifica: appena l\'Alto Comando lo approva, questa sezione si apre da sola.'
      : ACC.stato === 'rifiutato' ? `La verifica non è stata approvata${ACC.riga?.nota ? ` (${esc(ACC.riga.nota)})` : ''}. Puoi mandare un nuovo screen.`
      : ACC.stato === 'esterno' ? 'Hai indicato di non far parte della LSPD: puoi vedere Bandi e Manuale. Se invece ne fai parte, manda uno screen.'
      : ACC.utente ? 'Dicci se fai parte della LSPD: se sì, basta uno screen per la verifica.'
      : 'Questa sezione è solo per i membri della LSPD. Accedi con Discord e dimostra con uno screen che ne fai parte. Senza accesso puoi vedere Bandi e Manuale.';
    const az = !ACC.utente ? `<button class="btn dc" type="button" data-pt="entra">${ICO_DC} Accedi con Discord</button>`
      : ACC.stato === 'in_verifica' ? '' : ACC.stato === 'ospite' ? '<button class="btn p" type="button" data-pt="scelta">Rispondi ora</button>' : '<button class="btn p" type="button" data-pt="screen">📷 Invia lo screen</button>';
    $('#bloccato').innerHTML = `<div class="cmd-porta blocco"><div class="cmd-lucchetto">${LUCCHETTO}</div><small>Riservato ai membri della LSPD</small><h2>${nome}</h2><p>${testo}</p>
      <div class="esito-az" style="justify-content:center">${az}<a class="btn ghost" href="#bandi">Bandi</a><a class="btn ghost" href="#regolamento">Manuale</a></div>
      <div class="cmd-ammessi"><small>Il tuo accesso</small><span class="st-acc" style="--sc:${c}"><i class="pallino"></i>${esc(t)}</span></div></div>`;
  }

  /* ── la porta d'ingresso animata ── */
  function chiudiPorta() { porta.classList.remove('aperta'); document.documentElement.classList.remove('porta-su'); setTimeout(() => { if (!porta.classList.contains('aperta')) porta.hidden = true; }, 450); }
  function apriPorta(passo) {
    porta.hidden = false; document.documentElement.classList.add('porta-su');
    requestAnimationFrame(() => requestAnimationFrame(() => porta.classList.add('aperta')));
    const u = ACC.utente;
    const saluto = u ? `<div class="pt-utente"><img src="${esc(u.avatar || avatarBase(u.id || '0'))}" alt="" data-base="${esc(avatarBase(u.id || '0'))}"><span>Accesso come <b>${esc(u.nome)}</b></span></div>` : '';
    const logo = '<div class="pt-logo"><span class="pt-radar"></span><span class="pt-radar r2"></span><span class="pt-anello"></span><span class="emblema"><img src="immagini/logo.png" alt="" onerror="this.remove()"><svg viewBox="0 0 150 170"><use href="#stemma"/></svg></span></div>';
    let h = '';
    if (passo === 'benvenuto') h = `${logo}<small class="pt-cod"><span class="pt-scrivi">LSPD · CENTRALE · ACCESSO RISERVATO</span></small><h2>Identificati, agente</h2><p>Accedi con Discord: il sito si ricorda se fai parte della LSPD. Chi non ne fa parte può vedere solo <b>Bandi</b> e <b>Manuale</b>.</p><button class="btn dc grande" type="button" data-pt="entra">${ICO_DC} Accedi con Discord</button><button class="link pt-ospite" type="button" data-pt="ospite">Continua come ospite · solo bandi e manuale</button>`;
    else if (passo === 'scelta') h = `${logo}${saluto}<h2>Fai parte della LSPD?</h2><p>Rispondi una volta sola: il sito se lo ricorda.</p><div class="pt-scelte"><button type="button" data-pt="si"><b>Sì, sono nella LSPD</b><span>Lo dimostri con uno screen. Dopo la verifica dell'Alto Comando vedi tutto il sito.</span></button><button type="button" data-pt="no"><b>No, sono esterno</b><span>Vedi Bandi e Manuale e puoi candidarti ai bandi aperti.</span></button></div>`;
    else if (passo === 'screen') h = `${saluto}<h2>Verifica con uno screen</h2><p>Carica uno screen in cui si vede che fai parte della LSPD: il tuo ruolo LSPD su Discord oppure il tablet in gioco con il tuo grado.</p>
      <form id="pt-form" class="pt-form" novalidate><div class="form-griglia">
        <label class="campo"><span>Nome del personaggio <em>*</em></span><input name="nome" maxlength="60" value="${esc(ACC.riga?.nome || candidato().nome || '')}" placeholder="es. Marco Rossi"></label>
        <label class="campo"><span>Grado nella LSPD <em>*</em></span><select name="grado"><option value="">Scegli…</option>${GRADI_LISTA.map(g => `<option${ACC.riga?.grado === g ? ' selected' : ''}>${g}</option>`).join('')}</select></label></div>
        <label class="pt-drop" id="pt-drop"><input type="file" name="screen" accept="image/png,image/jpeg,image/webp" hidden><span class="pt-drop-t"><span class="pt-drop-i">📷</span><b>Tocca per scegliere lo screen</b><small>oppure trascinalo qui o incollalo con Ctrl+V · PNG o JPG, massimo 6 MB</small></span><img id="pt-anteprima" alt="Anteprima dello screen" hidden></label>
        <div class="pt-az"><button class="btn ghost" type="button" data-pt="${ACC.riga ? 'chiudi' : 'scelta'}">${ACC.riga ? 'Annulla' : '← Indietro'}</button><button class="btn p" type="submit">Invia per la verifica</button></div></form>`;
    else if (passo === 'attesa') h = `<div class="pt-attesa"><span class="pt-scan"></span><span class="pt-clessidra">⏳</span></div><h2>Verifica in corso</h2><p>L'Alto Comando controllerà il tuo screen. Quando lo approva, al prossimo accesso vedi tutto il sito. Nel frattempo puoi vedere <b>Bandi</b> e <b>Manuale</b>.</p><button class="btn p" type="button" data-pt="chiudi">Entra nel sito →</button>`;
    else if (passo === 'ok') h = `<div class="pt-ok">✓</div><h2>Accesso confermato</h2><p>Benvenuto nella LSPD${ACC.riga?.nome ? ', <b>' + esc(ACC.riga.nome) + '</b>' : ''}. La verifica è stata approvata: ora vedi tutto il sito.</p><button class="btn verde grande" type="button" data-pt="chiudi">Entra →</button>`;
    else if (passo === 'stato') {
      const [t, c] = ETICH[ACC.stato] || ETICH.ospite;
      const spieg = { ospite: 'Non hai ancora detto se fai parte della LSPD.', esterno: 'Hai indicato di non far parte della LSPD: vedi Bandi e Manuale.', in_verifica: 'Il tuo screen è in attesa di verifica da parte dell\'Alto Comando.', rifiutato: `La verifica non è stata approvata.${ACC.riga?.nota ? ' Nota: ' + esc(ACC.riga.nota) : ''}`, membro: 'Sei verificato come membro della LSPD: hai accesso a tutto.', comandante: 'Fai parte dell\'Alto Comando: hai accesso a tutto, compresa l\'Area Comando.' }[ACC.stato] || '';
      h = `${saluto}<h2>Il tuo accesso</h2><div class="pt-stato" style="--sc:${c}"><i></i><b>${esc(t)}</b></div><p>${spieg}</p><div class="pt-az">${['esterno', 'rifiutato'].includes(ACC.stato) ? '<button class="btn p" type="button" data-pt="screen">📷 Sono nella LSPD: invia lo screen</button>' : ''}${ACC.stato === 'ospite' ? '<button class="btn p" type="button" data-pt="scelta">Rispondi ora</button>' : ''}${ACC.stato === 'comandante' ? '<a class="btn p" href="#comando" data-pt="chiudi">Area Comando</a>' : ''}<button class="btn ghost" type="button" data-pt="esci">Esci da Discord</button><button class="btn ghost" type="button" data-pt="chiudi">Chiudi</button></div>`;
    }
    pbox.dataset.passo = passo;
    pbox.innerHTML = (['benvenuto', 'scelta'].includes(passo) ? '' : '<button class="pt-x" type="button" data-pt="chiudi" aria-label="Chiudi">✕</button>') + `<div class="pt-passo">${h}</div>`;
  }

  async function controllaAccesso() {
    if (!DB_ATTIVO) { ACC.stato = 'aperto'; applicaAccesso(); return; }
    const sb = await db(); if (!sb) { applicaAccesso(); return; }
    let s = null; try { s = (await sb.auth.getSession()).data.session; } catch {}
    if (!s) {
      ACC.utente = null; ACC.riga = null; ACC.stato = 'ospite'; applicaAccesso();
      if (!LS.get('gu-ospite', false) && porta.hidden) apriPorta('benvenuto');
      return;
    }
    const m = s.user.user_metadata || {};
    ACC.utente = { uid: s.user.id, id: String(m.provider_id || ''), nome: m.custom_claims?.global_name || m.full_name || m.name || 'Utente Discord', avatar: m.avatar_url || m.picture || '' };
    let com = false, riga = null;
    try { com = (await sb.rpc(T('e_comandante'))).data === true; } catch {}
    try { riga = (await sb.from(T('membri')).select('*').eq('user_id', s.user.id).maybeSingle()).data || null; } catch {}
    const prima = LS.get('gu-acc', null)?.stato;
    ACC.riga = riga;
    ACC.stato = com ? 'comandante' : !riga ? 'ospite' : riga.stato === 'approvato' ? 'membro' : riga.stato;
    applicaAccesso();
    if (!com && !riga) apriPorta('scelta');
    else if (ACC.stato === 'membro' && prima && !['membro', 'comandante'].includes(prima)) apriPorta('ok');
    else if (!porta.hidden && ['benvenuto', 'scelta'].includes(pbox.dataset.passo)) chiudiPorta();
  }
  async function sceltaEsterno() {
    const sb = await db(); if (!sb || !ACC.utente) return;
    const { error } = await sb.from(T('membri')).upsert({ user_id: ACC.utente.uid, discord_nome: ACC.utente.nome, avatar: ACC.utente.avatar, stato: 'esterno' });
    if (error) { toast('Non riesco a salvare la scelta: ' + error.message, 'ko'); return; }
    ACC.riga = { ...(ACC.riga || {}), stato: 'esterno' }; ACC.stato = 'esterno'; applicaAccesso(); chiudiPorta();
    toast('Fatto: puoi vedere Bandi e Manuale', 'ok');
  }
  function leggiScreen(f) {
    if (!f) return;
    if (!/^image\/(png|jpe?g|webp)$/.test(f.type)) { toast('Serve un\'immagine PNG, JPG o WEBP', 'ko'); return; }
    if (f.size > 6 * 1024 * 1024) { toast('Lo screen supera i 6 MB', 'ko'); return; }
    fileScreen = f;
    const img = $('#pt-anteprima'); if (!img) return;
    img.src = URL.createObjectURL(f); img.hidden = false; $('#pt-drop').classList.add('pieno');
  }
  async function inviaScreen(form) {
    const f = new FormData(form), nome = String(f.get('nome') || '').trim(), grado = String(f.get('grado') || '');
    if (!nome || !grado) { toast('Scrivi il nome del personaggio e scegli il grado', 'ko'); return; }
    if (!fileScreen) { toast('Carica lo screen per la verifica', 'ko'); $('#pt-drop').classList.add('errore'); return; }
    const btn = $('button[type="submit"]', form); btn.disabled = true; btn.textContent = 'Invio in corso…';
    const fine = msg => { toast(msg, 'ko'); btn.disabled = false; btn.textContent = 'Invia per la verifica'; };
    const sb = await db(); if (!sb || !ACC.utente) return fine('Archivio non raggiungibile');
    const ext = fileScreen.type === 'image/jpeg' ? 'jpg' : fileScreen.type.split('/')[1];
    const path = `${ACC.utente.uid}/${Date.now()}.${ext}`;
    const up = await sb.storage.from(BUCKET).upload(path, fileScreen, { contentType: fileScreen.type, upsert: false });
    if (up.error) return fine('Caricamento non riuscito: ' + up.error.message);
    const riga = { user_id: ACC.utente.uid, discord_nome: ACC.utente.nome, avatar: ACC.utente.avatar, nome, grado, stato: 'in_verifica', screen: path };
    const { error } = await sb.from(T('membri')).upsert(riga);
    if (error) return fine('Invio non riuscito: ' + error.message);
    if (CFG.webhookVerifiche) {
      const fd = new FormData();
      fd.append('payload_json', JSON.stringify({ username: 'LSPD · Verifiche', avatar_url: avatar(), ...menzione(CFG.menzioneCandidature), embeds: [{ title: '📷 Nuova richiesta di verifica', color: 0xffc94a, description: `${ACC.utente.id ? `<@${ACC.utente.id}> ` : ''}chiede l'accesso come membro della LSPD.\nApprova o rifiuta dall'Area Comando del sito.`, fields: [{ name: 'Personaggio', value: tronca(nome, 100), inline: true }, { name: 'Grado dichiarato', value: grado, inline: true }, { name: 'Discord', value: tronca(ACC.utente.nome, 100), inline: true }], image: { url: `attachment://screen.${ext}` }, timestamp: new Date().toISOString() }] }));
      fd.append('files[0]', fileScreen, `screen.${ext}`);
      fetch(CFG.webhookVerifiche, { method: 'POST', body: fd }).catch(() => {});
    }
    fileScreen = null;
    ACC.riga = { ...(ACC.riga || {}), ...riga }; ACC.stato = 'in_verifica'; applicaAccesso(); apriPorta('attesa');
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-pt]'); if (!b) return;
    const a = b.dataset.pt;
    if (a === 'entra') { LS.set('gu-ospite', false); return entraDiscord(); }
    if (a === 'ospite') { LS.set('gu-ospite', true); chiudiPorta(); toast('Sei entrato come ospite: puoi vedere Bandi e Manuale'); return; }
    if (a === 'chiudi') return chiudiPorta();
    if (a === 'scelta') return apriPorta('scelta');
    if (a === 'si' || a === 'screen') return apriPorta(ACC.utente ? 'screen' : 'benvenuto');
    if (a === 'no') return sceltaEsterno();
    if (a === 'esci') { const sb = await db(); try { await sb?.auth.signOut(); } catch {} ACC.utente = null; ACC.riga = null; ACC.stato = 'ospite'; LS.set('gu-ospite', true); applicaAccesso(); chiudiPorta(); toast('Sei uscito da Discord'); }
  });
  chip.addEventListener('click', () => apriPorta(ACC.utente ? 'stato' : 'benvenuto'));
  porta.addEventListener('change', e => { if (e.target.name === 'screen') leggiScreen(e.target.files[0]); });
  porta.addEventListener('dragover', e => { const d = e.target.closest('#pt-drop'); if (d) { e.preventDefault(); d.classList.add('sopra'); } });
  porta.addEventListener('dragleave', e => { e.target.closest('#pt-drop')?.classList.remove('sopra'); });
  porta.addEventListener('drop', e => { const d = e.target.closest('#pt-drop'); if (!d) return; e.preventDefault(); d.classList.remove('sopra'); leggiScreen(e.dataTransfer.files[0]); });
  porta.addEventListener('submit', e => { if (e.target.id === 'pt-form') { e.preventDefault(); inviaScreen(e.target); } });
  document.addEventListener('paste', e => { if (porta.hidden || pbox.dataset.passo !== 'screen') return; const f = [...(e.clipboardData?.files || [])].find(x => x.type.startsWith('image/')); if (f) { e.preventDefault(); leggiScreen(f); } });

  /* ═════════════ ESITO DELLA CANDIDATURA (lo vede il candidato sul sito) ═════════════ */
  const ICO_STATO = { 'Nuova': '📨', 'In valutazione': '🔎', 'Colloquio fissato': '📅', 'Accettata': '✅', 'Respinta': '✖' };
  const SPIEG_STATO = { 'Nuova': 'La candidatura è arrivata: l\'Alto Comando non l\'ha ancora aperta.', 'In valutazione': 'L\'Alto Comando sta valutando la tua candidatura.', 'Colloquio fissato': 'Sei stato chiamato per il colloquio: leggi il messaggio qui sotto.', 'Accettata': 'Complimenti! Sei stato preso nella LSPD.', 'Respinta': 'Questa volta la candidatura non è stata accettata. Potrai riprovare al prossimo bando.' };
  async function chiediEsito(protocollo, discordId) {
    const sb = await db(); if (!sb) return null;
    try { const { data, error } = await sb.rpc(T('esito_candidatura'), { p_protocollo: protocollo, p_discord: discordId }); if (error) return null; return Array.isArray(data) ? (data[0] || null) : data; } catch { return null; }
  }
  const cartaEsito = (e, prot) => { const st = e.stato || 'Nuova'; return `<div class="esito-cand" style="--sc:${COL_STATO[st] || 'var(--blu)'}"><span class="ec-i">${ICO_STATO[st] || '📨'}</span><div class="ec-t"><small>${esc(e.bando_titolo || 'Candidatura')} · Codice pratica ${esc(prot)}</small><b>${esc(st)}</b><p>${SPIEG_STATO[st] || ''}</p>${e.messaggio ? `<blockquote><small>Messaggio dall'Alto Comando</small>${esc(e.messaggio)}</blockquote>` : ''}</div></div>`; };
  async function controllaEsiti() {
    const mie = Object.entries(LS.get('gu-candidature', {})).filter(([, v]) => v && v.protocollo && v.discordId);
    const ris = await Promise.all(mie.map(async ([bid, v]) => ({ bid, v, e: await chiediEsito(v.protocollo, v.discordId) })));
    return ris.filter(x => x.e);
  }
  async function renderEsiti() {
    const box = $('#esiti-cand'); if (!box) return;
    if (!DB_ATTIVO) { box.hidden = true; return; }
    const ris = await controllaEsiti();
    const visti = LS.get('gu-esiti-visti', {}); let festa = false;
    for (const { v, e } of ris) { if (e.stato === 'Accettata' && visti[v.protocollo] !== 'Accettata') festa = true; visti[v.protocollo] = e.stato; }
    LS.set('gu-esiti-visti', visti);
    const c = candidato();
    box.hidden = false;
    box.innerHTML = `${ris.length ? `<div class="esiti-testa"><small>Le tue candidature</small><h3>Esito della candidatura</h3></div>${ris.map(({ v, e }) => cartaEsito(e, v.protocollo)).join('')}` : ''}
      <details class="controlla"${ris.length ? '' : ''}><summary>${ris.length ? 'Controlla un\'altra candidatura' : 'Hai già inviato una candidatura? Controlla l\'esito'}</summary>
        <form id="form-esito" class="form-griglia" novalidate><label class="campo"><span>Codice pratica</span><input name="prot" maxlength="12" placeholder="es. PD-C-8K2PQ" autocapitalize="characters"></label><label class="campo"><span>ID Discord</span><input name="did" inputmode="numeric" maxlength="20" value="${esc(c.discordId || '')}" placeholder="es. 633339352491229184"></label><div class="largo"><button class="btn p piccolo" type="submit">Controlla l'esito</button></div></form>
        <div id="esito-manuale"></div></details>`;
    if (festa && vista === 'bandi') coriandoli();
  }
  document.addEventListener('submit', async e => {
    if (e.target.id !== 'form-esito') return;
    e.preventDefault();
    const f = new FormData(e.target), prot = String(f.get('prot') || '').trim().toUpperCase(), did = String(f.get('did') || '').trim();
    if (!/^PD-C-[A-Z0-9]{3,8}$/.test(prot) || !/^\d{17,20}$/.test(did)) { toast('Controlla codice pratica e ID Discord', 'ko'); return; }
    const out = $('#esito-manuale'); out.innerHTML = '<p class="intro-s">Controllo…</p>';
    const ris = await chiediEsito(prot, did);
    if (!ris) { out.innerHTML = '<p class="intro-s">Nessuna candidatura con questi dati. Controlla che codice e ID siano scritti giusti.</p>'; return; }
    const tutte = LS.get('gu-candidature', {}); tutte[ris.bando_id || prot] = { ...(tutte[ris.bando_id || prot] || {}), protocollo: prot, discordId: did, data: Date.now() }; LS.set('gu-candidature', tutte);
    LS.set('gu-candidato', { ...candidato(), discordId: did });
    renderEsiti();
  });
  // al caricamento: se l'esito è cambiato dall'ultima volta, avviso
  if (DB_ATTIVO) setTimeout(async () => {
    const ris = await controllaEsiti(), visti = LS.get('gu-esiti-visti', {});
    const nuovi = ris.filter(({ v, e }) => visti[v.protocollo] && visti[v.protocollo] !== e.stato);
    if (nuovi.length && vista !== 'bandi') toast(`Novità sulla tua candidatura: ${nuovi[0].e.stato}. Apri la pagina Bandi`, 'ok');
  }, 2500);

  /* ═════════════ SCHERMATA INIZIALE (una volta per sessione) ═════════════ */
  function intro() {
    const el = $('#intro'); if (!el) return;
    let gia = false; try { gia = sessionStorage.getItem('lspd-intro') === '1'; } catch {}
    if (gia || RIDOTTO) return;
    try { sessionStorage.setItem('lspd-intro', '1'); } catch {}
    el.hidden = false; document.documentElement.classList.add('porta-su');
    const d = new Date(), hh = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    const RIGHE = [`<span>[${hh}]</span> <b>CENTRALE</b> → tutte le unità LSPD`, `<span>[${hh}]</span> Terminale MDT in linea · canale 1 libero`, `<span>[${hh}]</span> Unità in servizio: 10-8, buon turno`];
    const STATI = ['AVVIO DEL TERMINALE MDT…', 'COLLEGAMENTO ALLA CENTRALE…', 'VERIFICA DEL CANALE RADIO…'];
    const radio = $('#intro-radio'), barra = $('#intro-barra'), stato = $('#intro-stato');
    let p = 0, r = 0, chiuso = false;
    const chiudi = () => { if (chiuso) return; chiuso = true; clearInterval(t); el.classList.add('esce'); setTimeout(() => { el.hidden = true; el.classList.remove('esce'); if ($('#porta').hidden) document.documentElement.classList.remove('porta-su'); }, 600); };
    const t = setInterval(() => {
      p = Math.min(100, p + 1.6 + Math.random() * 3.2);
      barra.style.width = p + '%';
      if (r < RIGHE.length && p > r * 30 + 6) { const x = document.createElement('div'); x.innerHTML = RIGHE[r++]; radio.appendChild(x); }
      if (p >= 100) { clearInterval(t); stato.textContent = 'ACCESSO AUTORIZZATO ✓'; stato.classList.add('ok'); setTimeout(chiudi, 700); }
      else stato.textContent = `${STATI[Math.min(2, Math.floor(p / 34))]} ${Math.floor(p)}%`;
    }, 60);
    $('#intro-salta').addEventListener('click', e => { e.stopPropagation(); chiudi(); });
    el.addEventListener('click', chiudi);
  }

  /* ═════════════ CITTÀ DI NOTTE (sfondo animato della home) ═════════════ */
  function citta() {
    const svg = $('#skyline'); if (!svg) return;
    const r = (a, b) => a + Math.random() * (b - a);
    let h = '';
    for (const [col, hmin, hmax, fin] of [['#0b1838', 90, 210, 0], ['#060d22', 45, 255, .32]]) {
      let x = -20;
      while (x < 1460) {
        const w = r(34, 94), alt = r(hmin, hmax), y = 300 - alt;
        h += `<rect x="${x | 0}" y="${y | 0}" width="${w | 0}" height="${alt | 0}" fill="${col}"/>`;
        if (fin) {
          for (let fy = y + 10; fy < 292; fy += 12) for (let fx = x + 6; fx < x + w - 8; fx += 10) {
            if (Math.random() < fin) h += `<rect class="fin${Math.random() < .14 ? ' lamp' : ''}" x="${fx | 0}" y="${fy | 0}" width="4" height="6" fill="${Math.random() < .78 ? '#ffd27a' : '#8db8ff'}" style="animation-delay:${r(0, 9).toFixed(1)}s;opacity:${r(.25, .85).toFixed(2)}"/>`;
          }
          if (alt > 205) h += `<rect x="${(x + w / 2 - 1) | 0}" y="${(y - 14) | 0}" width="2" height="14" fill="${col}"/><circle class="antenna" cx="${(x + w / 2) | 0}" cy="${(y - 15) | 0}" r="2.6" fill="#ff3b3b" style="animation-delay:${r(0, 1.4).toFixed(2)}s"/>`;
        }
        x += w + r(0, 7);
      }
    }
    svg.innerHTML = h;
  }

  /* ═════════════ RADIO DELLA CENTRALE (simulazione dal vivo) ═════════════ */
  function radioLive() {
    const feed = $('#rl-feed'); if (!feed) return;
    const SIG = Object.fromEntries(CODICI.map(([c, s]) => [c, s]));
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const ADAM = ['1-ADAM-12', '1-ADAM-7', '2-ADAM-4', '3-ADAM-21', '2-ADAM-15'];
    const LUOGHI = ['Strawberry Ave', 'Vinewood Blvd', 'Del Perro Pier', 'Mission Row', 'Legion Square', 'Rockford Hills', 'Vespucci Beach', 'Grove Street', 'Sandy Shores', 'Paleto Bay', 'Alta Street', 'La Mesa', 'Davis Ave', 'Route 68', 'Great Ocean Hwy'];
    const BANCHE = ['Fleeca Bank di Burton', 'Fleeca Bank di Legion Square', 'Pacific Standard Bank', 'Gioielleria Vangelico', 'Blaine County Bank'];
    const c = k => `<abbr class="rl-cod" title="${esc(SIG[k] || k)}">${k}</abbr>`;
    const MODELLI = [
      () => `${pick(ADAM)}: ${c('10-8')}, status 1 · ${c('10-50')}`,
      () => `<b>CENTRALE</b> → ${pick(ADAM)}: ${c('10-55')} su ${pick(LUOGHI)}, codice 2`,
      () => `${pick(ADAM)}: ${c('10-80')} in corso su ${pick(LUOGHI)}, ${110 + Math.floor(Math.random() * 50)} km/h`,
      () => `${pick(ADAM)}: ${c('10-28')}, status 4 · rientro a Mission Row`,
      () => `<b>CENTRALE</b>: ${c('10-99')} alla ${pick(BANCHE)} · priorità <b>DAVID-2</b>`,
      () => `${pick(ADAM.concat(['LINCOLN-2', 'MARY-3', 'EAGLE-1']))}: ${c('10-4')}`,
      () => `${pick(ADAM)}: ${c('10-20')} ${pick(LUOGHI)}`,
      () => `EAGLE-1: supporto aereo su ${pick(LUOGHI)}, soggetto in vista`,
      () => `${pick(ADAM)}: ${c('10-75')} a ${pick(LUOGHI)} · ${c('10-25')}`,
      () => `C.O.M.M.A.-1: due ADAM convergere su ${pick(LUOGHI)}, codice 3`,
      () => `${pick(ADAM)}: ${c('10-30')} segnalato a ${pick(LUOGHI)}`,
      () => `${pick(ADAM)}: ${c('10-44')}`,
      () => `MARY-3: ${c('10-60')} in arrivo su ${pick(LUOGHI)}`,
      () => `LINCOLN-2: ${c('10-71')} alle 21:00 in sala riunioni`,
    ];
    const aggiungi = forza => {
      if (!forza && (document.hidden || vista !== 'home')) return;
      const d = new Date(), riga = document.createElement('div');
      riga.className = 'rl-riga'; riga.innerHTML = `<span>[${pad(d.getHours())}:${pad(d.getMinutes())}]</span> ${pick(MODELLI)()}`;
      feed.prepend(riga); while (feed.children.length > 6) feed.lastElementChild.remove();
    };
    for (let i = 0; i < 4; i++) aggiungi(true);
    setInterval(() => aggiungi(false), 3400);
  }

  /* ═════════════ DEFCON: lo decide il Comando, lo vedono tutti ═════════════ */
  const DEFCON = {
    5: { nome: 'Situazione giornaliera', allarme: 'Allarme blu', col: '#3b82f6', min: 'numero regolare', punti: ['Normale operatività quotidiana, nessuna minaccia attiva', 'Pattugliamento di routine', 'Equipaggiamento di base e veicoli standard'] },
    4: { nome: 'Aumento della vigilanza', allarme: 'Allarme verde', col: '#2fd38a', min: 'più del normale', punti: ['Possibili minacce o attività sospette', 'Più controlli e pattugliamenti intensificati nelle zone sensibili', 'Equipaggiamento e veicoli di base'] },
    3: { nome: 'Minaccia identificata', allarme: 'Allarme giallo', col: '#ffc94a', min: 'più operatori', punti: ['Equipaggiamento più corazzato', 'Pattugliamenti potenziati: aziende, campi droga, piazze di spaccio', 'Più controlli stradali e fermi mirati', 'Perquisizioni consentite durante i fermi o in qualsiasi momento'] },
    2: { nome: 'Attacco alle istituzioni', allarme: 'Allarme rosso', col: '#ff3b3b', min: 'almeno 4/5', punti: ['Tutte le unità mobilitate, attivi S.W.A.T. e US Army', 'Armi leggere automatiche', 'Elicotteri (massimo 2, atterraggio ogni 10 minuti) e blindati', 'Perquisizioni sempre consentite'] },
    1: { nome: 'Stato di guerra', allarme: 'Allarme bianco', col: '#f4f6fa', min: 'almeno 6', punti: ['Blocco totale della città e coprifuoco immediato', 'Armi automatiche da combattimento', 'Blindati e fino a 3 elicotteri (atterraggio ogni 10 minuti)', 'Neutralizzare la minaccia con ogni mezzo · perquisizioni in qualsiasi momento'] },
  };
  const DC = { livello: 5, aggiornato: null, da: '', scelto: null, caricato: false };
  const quandoBreve = v => { const d = new Date(v); return isNaN(d) ? '' : `il ${dataIt(d)} alle ${oraIt(d)}`; };
  function mostraDefcon() {
    const l = DC.livello, d = DEFCON[l];
    document.body.dataset.defcon = l;
    const chip = $('#defcon-chip'); if (chip) { chip.style.setProperty('--dc', d.col); $('b', chip).textContent = `DEFCON ${l}`; chip.title = `${d.nome} · ${d.allarme}`; }
    const box = $('#defcon-box');
    if (box) box.innerHTML = `<div class="dc-testa"><small>Stato della città</small><span class="dc-agg">${DC.aggiornato ? `aggiornato ${quandoBreve(DC.aggiornato)}${DC.da ? ' da ' + esc(DC.da) : ''}` : 'livello ordinario'}</span></div>
      <div class="dc-corpo" style="--dc:${d.col}"><div class="dc-num"><span class="dc-anello"></span><b>${l}</b><small>DEFCON</small></div><div class="dc-info"><b class="dc-nome">${esc(d.nome)}</b><span class="dc-all">${esc(d.allarme)} · operatori per pattuglia: ${esc(d.min)}</span><ul>${d.punti.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
      ${ACC.stato === 'comandante' ? `<div class="dc-comando"><small>Cambia il livello · solo Comando</small><div>${[5, 4, 3, 2, 1].map(n => `<button type="button" data-dcset="${n}" style="--dc:${DEFCON[n].col}" aria-pressed="${n === l}" title="${esc(DEFCON[n].nome)}">${n}</button>`).join('')}</div></div>` : '<a class="dc-link" href="#art-10-1">Cosa cambia con ogni livello →</a>'}`;
    const liv = $('#defcon-livelli');
    if (liv) {
      const sel = DC.scelto || l, dd = DEFCON[sel];
      liv.innerHTML = [5, 4, 3, 2, 1].map(n => `<button type="button" class="dl" data-dcvedi="${n}" style="--dc:${DEFCON[n].col}" aria-pressed="${n === sel}"><b>${n}</b><span>${esc(DEFCON[n].nome)}</span>${n === l ? '<em>In vigore</em>' : `<em class="no">${esc(DEFCON[n].allarme)}</em>`}</button>`).join('');
      $('#defcon-dettaglio').innerHTML = `<div class="dd" style="--dc:${dd.col}"><b>DEFCON ${sel} · ${esc(dd.nome)}</b><span>${esc(dd.allarme)} · operatori minimi per pattuglia: ${esc(dd.min)}</span><ul>${dd.punti.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    }
  }
  async function caricaDefcon() {
    const sb = await db();
    if (sb) {
      try {
        const { data } = await sb.from(T('stato')).select('*').eq('id', 1).maybeSingle();
        if (data && DEFCON[data.defcon]) {
          const cambiato = DC.caricato && data.defcon !== DC.livello;
          DC.livello = data.defcon; DC.aggiornato = data.aggiornato; DC.da = data.da || '';
          if (cambiato) toast(`Allerta aggiornata: DEFCON ${DC.livello} · ${DEFCON[DC.livello].nome}`, DC.livello <= 2 ? 'ko' : 'ok');
        }
      } catch {}
      DC.caricato = true;
    }
    mostraDefcon();
  }
  document.addEventListener('click', async e => {
    const v = e.target.closest('[data-dcvedi]'); if (v) { DC.scelto = +v.dataset.dcvedi; mostraDefcon(); return; }
    const b = e.target.closest('[data-dcset]'); if (!b) return;
    const n = +b.dataset.dcset; if (n === DC.livello) return;
    if (!(await chiedi(`Portare la città a DEFCON ${n}?`, `${DEFCON[n].nome} · ${DEFCON[n].allarme}. Tutti gli utenti del sito vedranno subito il nuovo livello.`, 'Cambia livello', 'Annulla'))) return;
    const sb = await db(); if (!sb) return;
    const chi = ACC.utente?.nome || '';
    const { error } = await sb.from(T('stato')).upsert({ id: 1, defcon: n, aggiornato: new Date().toISOString(), da: chi });
    if (error) { toast('Non riesco a cambiare il livello: ' + error.message, 'ko'); return; }
    DC.livello = n; DC.aggiornato = new Date().toISOString(); DC.da = chi; mostraDefcon();
    toast(`DEFCON ${n} in vigore · ${DEFCON[n].nome}`, n <= 2 ? 'ko' : 'ok');
  });
  setInterval(() => { if (!document.hidden) caricaDefcon(); }, 60000);
  // tempo reale: appena il Comando cambia livello, arriva a tutti i siti aperti
  (async () => {
    const sb = await db(); if (!sb || typeof sb.channel !== 'function') return;
    try {
      sb.channel('lspd-defcon').on('postgres_changes', { event: '*', schema: 'public', table: T('stato') }, () => caricaDefcon()).subscribe();
    } catch {}
  })();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) caricaDefcon(); });

  /* ═════════════ FOTO: sfondo della home, galleria e foto a tutto schermo ═════════════ */
  const FOTO = [
    ['squadra-schiena', 'La squadra S.W.A.T. in addestramento'], ['volanti', 'Volanti LSPD in servizio'], ['swat-gilet', 'Operatori S.W.A.T. in tenuta tattica'],
    ['pattuglia-a-piedi', 'Pattuglia a piedi a Vinewood'], ['squadra-muretto', 'Squadra in pausa operativa'], ['agente-schiena', 'Los Santos Police · S.W.A.T. Team'],
    ['pattuglia-coppia', 'Pattuglia in coppia'], ['sorveglianza', 'Attività di osservazione'], ['agente-figura', 'Agente in centrale'],
    ['swat-orologio', 'Pronti all\'intervento'], ['squadra-pausa', 'Briefing informale'], ['agente-garage', 'Nel garage della centrale'],
    ['centrale-lspd', 'La centrale LSPD di Mission Row'], ['hsu-fronte', 'H.S.U. · supercar di servizio'], ['mary-corsa', 'MARY · unità motociclistica in azione'],
    ['asd-eliporto', 'A.S.D. · elicottero sull\'eliporto'], ['hsu-centrale', 'H.S.U. davanti alla centrale'], ['asd-pilota', 'A.S.D. · pilota pronto al decollo'],
    ['hsu-profilo', 'H.S.U. · pattuglia ad alta velocità'], ['mary-centrale', 'MARY · motociclista davanti alla centrale'], ['asd-retro', 'A.S.D. · controlli prima del volo'],
    ['hsu-alberi', 'H.S.U. in pattuglia'], ['asd-pilota-fianco', 'A.S.D. · equipaggio di volo'], ['asd-911', 'A.S.D. · Dial 911'],
    ['elicottero-fianco', 'Elicottero A.S.D. in servizio'], ['elicottero-tramonto', 'A.S.D. · volo al tramonto'], ['elicottero-palazzi', 'A.S.D. · sorvolo della città'],
    ['swat-team-schiena', 'S.W.A.T. Team'], ['agente-ritratto', 'Ritratto di servizio'], ['agente-murales', 'Agente a Los Santos'], ['agente-colori', 'Servizio fotografico LSPD'],
  ];
  function fotoHero() {
    const box = $('#hero-foto'); if (!box) return;
    const imgs = $$('img', box); let i = 0;
    if (imgs.length < 2 || RIDOTTO) return;
    setInterval(() => { if (document.hidden || vista !== 'home') return; imgs[i].classList.remove('on'); i = (i + 1) % imgs.length; imgs[i].classList.add('on'); }, 6500);
  }
  function galleria() {
    const g = $('#galleria'); if (!g) return;
    g.innerHTML = FOTO.map(([n, t], k) => `<button type="button" class="gal rivela${n === 'sorveglianza' ? ' alta' : ''}" data-foto="${k}" aria-label="${esc(t)}"><img src="immagini/foto/mini/${n}.jpg" alt="" loading="lazy"><span>${esc(t)}</span></button>`).join('');
  }
  const lb = $('#lightbox'); let lbLista = [], lbI = 0;
  function apriFoto(lista, i) {
    if (!lb) return;
    lbLista = lista; lbI = (i + lista.length) % lista.length;
    const [src, cap] = lbLista[lbI];
    const img = $('#lb-img'); img.classList.remove('vis'); img.src = src; img.onload = () => img.classList.add('vis'); $('#lb-cap').textContent = cap || '';
    lb.hidden = false; document.documentElement.classList.add('porta-su');
    $$('.lb-nav', lb).forEach(b => { b.hidden = lbLista.length < 2; });
  }
  function chiudiFoto() { if (!lb) return; lb.hidden = true; if ($('#porta').hidden && $('#intro').hidden) document.documentElement.classList.remove('porta-su'); }
  document.addEventListener('click', e => {
    const gb = e.target.closest('[data-foto]');
    if (gb) { apriFoto(FOTO.map(([n, t]) => [`immagini/foto/${n}.jpg`, t]), +gb.dataset.foto); return; }
    const bg = e.target.closest('[data-bgal]');
    if (bg) { const b = BANDI.find(x => x.id === bg.dataset.bgal); if (b) apriFoto(b.galleria.map((f, i) => [f, `${b.titolo} · foto ${i + 1}`]), +bg.dataset.i); return; }
    const lv = e.target.closest('.lav.grande');
    if (lv) { e.preventDefault(); apriFoto([[$('img', lv).dataset.hd, 'La centrale LSPD di Mission Row']], 0); return; }
    const rf = e.target.closest('[data-rfoto]');
    if (rf) { const L = REP_FOTO[REP.id] || []; apriFoto(L.map(([n, t]) => [`immagini/foto/${n}.jpg`, t]), +rf.dataset.rfoto); return; }
    const fa = e.target.closest('.foto-art img');
    if (fa) { const tutte = $$('.foto-art img').filter(x => x.offsetParent); apriFoto(tutte.map(x => [x.dataset.grande || x.src, x.alt]), tutte.indexOf(fa)); return; }
    const b = e.target.closest('[data-lb]'); if (b) { const a = b.dataset.lb; if (a === 'chiudi') chiudiFoto(); else apriFoto(lbLista, lbI + (a === 'succ' ? 1 : -1)); return; }
    if (lb && !lb.hidden && e.target === lb) chiudiFoto();
  });
  document.addEventListener('keydown', e => {
    if (!lb || lb.hidden) return;
    if (e.key === 'Escape') chiudiFoto();
    if (e.key === 'ArrowRight') apriFoto(lbLista, lbI + 1);
    if (e.key === 'ArrowLeft') apriFoto(lbLista, lbI - 1);
  });
  let tx = null;
  lb?.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  lb?.addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) apriFoto(lbLista, lbI + (dx < 0 ? 1 : -1)); tx = null; });

  /* ═════════════ AVVIO ═════════════ */
  nastro(); filtraRadio($('#art-5-1')); filtraRadio($('#s-radio .riquadro')); aggiornaLetti(); minaccia(livello, false); aggiornaBandiHome(); aggiornaCTAEsami();
  intro(); citta(); radioLive(); fotoHero(); galleria(); mostraDefcon();
  applicaAccesso(); renderAC();
  vai();
  caricaDefcon();
})();

/* ════════════════════════════════════════════════════════════════
   MANUALE OPERATIVO · convertitore
   ────────────────────────────────────────────────────────────────
   Prende il testo del file Word (o l'HTML prodotto da mammoth da un
   .docx) e lo trasforma nel markup del sito:
   capitoli (1.0, 2.0, 3.0…) e articoli (1.1, 1.2, 1.3…).
   Così il manuale caricato dall'Area Comando mantiene lo stesso
   aspetto, lo stesso indice, il «segna come letto» e la ricerca.
   ════════════════════════════════════════════════════════════════ */
window.GU_MANUALE = (() => {
  'use strict';

  const ROMANI = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
  const ORDINALI = ['', 'primo', 'secondo', 'terzo', 'quarto', 'quinto', 'sesto', 'settimo', 'ottavo', 'nono', 'decimo', 'undicesimo', 'dodicesimo', 'tredicesimo', 'quattordicesimo', 'quindicesimo', 'sedicesimo', 'diciassettesimo', 'diciottesimo', 'diciannovesimo', 'ventesimo'];
  const MINUSCOLE = new Set(['di', 'a', 'da', 'in', 'con', 'su', 'per', 'tra', 'fra', 'il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'uno', 'una', 'e', 'ed', 'o', 'od', 'del', 'dello', 'della', 'dei', 'degli', 'delle', 'al', 'allo', 'alla', 'ai', 'agli', 'alle', 'dal', 'dallo', 'dalla', 'dai', 'dagli', 'dalle', 'nel', 'nello', 'nella', 'nei', 'negli', 'nelle', 'sul', 'sullo', 'sulla', 'sui', 'sugli', 'sulle', 'che', 'come']);
  const SIGLE = /\b(lspd|swat|cid|hr|hsu|asd|mary|mdt|gap|dna|fdo|rp|now)\b/gi;
  const RX_CAP = /^(\d{1,2})\s*\.\s*0\b\s*[°º]?(?:\s*[-–—:.]\s*|\s+)(.+)$/;
  const RX_ART = /^(\d{1,2})\s*\.\s*(\d{1,2})\b\s*[°º]?(?:\s*[-–—:.]\s*|\s+|$)(.*)$/;
  const RX_DATA = /ultimo aggiornamento[:\s]*([0-9]{1,2}[\/.\-][0-9]{1,2}[\/.\-][0-9]{4})/i;
  const RX_RIGA = /^[_\-\s=*]{5,}$/;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const romano = n => ROMANI[n] || String(n);
  const testoDi = n => String(n.textContent || '').replace(/\s+/g, ' ').trim();
  const quasiTuttoMaiuscolo = t => {
    const lettere = t.replace(/[^A-Za-zÀ-ÿ]/g, '');
    if (!lettere.length) return false;
    return (t.match(/[A-ZÀ-Ý]/g) || []).length / lettere.length >= 0.6;
  };

  /* «MISSIONE E VALORI DEL DIPARTIMENTO LSPD» → «Missione e valori del dipartimento LSPD» */
  function titolo(s) {
    let t = String(s || '').replace(/\s+/g, ' ').replace(/\*+/g, '').replace(/[\s.;:,–—-]+$/, '').trim();
    if (!t) return '';
    if (quasiTuttoMaiuscolo(t)) {
      t = t.toLowerCase().split(' ').map((w, i) => {
        if (/^[a-z](\.[a-z])+\.?$/.test(w)) return w.toUpperCase();
        if (i && MINUSCOLE.has(w)) return w;
        return w.charAt(0).toUpperCase() + w.slice(1);
      }).join(' ');
    }
    t = t.replace(SIGLE, m => m.toUpperCase());
    if (t.length > 110) t = t.slice(0, 107).replace(/[\s,;:.\-–—]+$/, '') + '…';
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  /* Nel file Word il titolo dell'articolo è spesso attaccato al testo:
     «2.2 - USO CORRETTO COMUNICAZIONI RADIOLe comunicazioni radio…» → separa i due pezzi. */
  function separaTitolo(t) {
    const m = t.match(/[A-ZÀ-Ý][a-zà-ÿ]/);
    if (!m) return { titolo: t, corpo: '' };
    const tit = t.slice(0, m.index).trim(), corpo = t.slice(m.index).trim();
    if (tit.length < 4 || corpo.length < 8) return { titolo: t, corpo: '' };
    return { titolo: tit, corpo };
  }

  /* ═════ testi semplici: **grassetto**, *corsivo*, [link](url) ═════ */
  function inline(t) {
    let s = esc(t);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*\*/g, '');
    s = s.replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/\[\s*image\s*\]/gi, '');
    return s;
  }

  /* ═════ da file Word: HTML di mammoth → nodi puliti ═════ */
  const CONSENTITI = /^(P|BR|STRONG|B|EM|I|U|S|UL|OL|LI|A|IMG|TABLE|THEAD|TBODY|TR|TH|TD|BLOCKQUOTE|H1|H2|H3|H4|SPAN|HR)$/;
  const IN_PARAGRAFO = { H1: 1, H2: 1, H3: 1, H4: 1 };

  function copiaNodo(n, dentro) {
    if (n.nodeType === 3) { dentro.appendChild(document.createTextNode(n.nodeValue)); return; }
    if (n.nodeType !== 1) return;
    const tag = n.tagName.toUpperCase();
    if (!CONSENTITI.test(tag)) { copia(n, dentro); return; }
    if (tag === 'BR' || tag === 'HR') { dentro.appendChild(document.createElement(tag.toLowerCase())); return; }
    if (tag === 'IMG') {
      const src = n.getAttribute('src') || '';
      if (!/^(data:image\/|https?:|immagini\/)/i.test(src)) return;
      /* filigrane e spaziatori del Word (pochi KB, ripetuti in ogni pagina): via */
      if (/^data:image\//i.test(src) && src.length < 8000) return;
      const i = document.createElement('img');
      i.setAttribute('src', src);
      i.setAttribute('alt', (n.getAttribute('alt') || '').slice(0, 160));
      i.setAttribute('loading', 'lazy');
      dentro.appendChild(i); return;
    }
    if (tag === 'A') {
      const href = (n.getAttribute('href') || '').trim();
      if (!/^(https?:|mailto:|#)/i.test(href)) { copia(n, dentro); return; }
      const a = document.createElement('a');
      a.setAttribute('href', href); a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener');
      copia(n, a); dentro.appendChild(a); return;
    }
    const el = document.createElement(IN_PARAGRAFO[tag] ? 'p' : tag.toLowerCase());
    copia(n, el);
    dentro.appendChild(el);
  }
  function copia(nodo, dentro) { for (const n of [...nodo.childNodes]) copiaNodo(n, dentro); }
  function pulisci(n) { const d = document.createElement('div'); copiaNodo(n, d); return d.innerHTML.trim(); }

  /* ═════ blocchi di partenza ═════ */
  function blocchi(html) {
    const box = document.createElement('div');
    if (/<\/?[a-z][a-z0-9]*(\s[^>]*)?>/i.test(html)) { box.innerHTML = html; return [...box.childNodes]; }
    const fuori = []; let lista = false;
    for (const grezza of String(html).split(/\r?\n/)) {
      const riga = grezza.trim();
      if (!riga || RX_RIGA.test(riga) || /^#{1,6}$/.test(riga) || /^\[+\s*image\s*\]+$/i.test(riga.replace(/\s+/g, ''))) continue;
      const punto = riga.match(/^[-•*·]\s+(.*)$/);
      if (punto) { if (!lista) { fuori.push('<ul>'); lista = true; } fuori.push(`<li>${inline(punto[1])}</li>`); continue; }
      if (lista) { fuori.push('</ul>'); lista = false; }
      const tit = riga.match(/^#{1,4}\s+(.*)$/);
      fuori.push(`<p>${inline(tit ? tit[1] : riga)}</p>`);
    }
    if (lista) fuori.push('</ul>');
    box.innerHTML = fuori.join('');
    return [...box.childNodes];
  }

  /* Nel file Word gli «a capo» sono <br>, non paragrafi: senza spezzarli
     titolo del capitolo, articolo, elenchi e immagini finiscono tutti fusi
     dentro lo stesso blocco. Qui ogni riga visiva diventa un blocco a sé. */
  function righe(nodo) {
    const out = [];
    let cur = document.createElement('div');
    const spingi = () => { if (cur.innerHTML.replace(/&nbsp;/g, ' ').trim()) out.push(cur); cur = document.createElement('div'); };
    (function cammina(n) {
      for (const c of [...n.childNodes]) {
        if (c.nodeType === 3) { cur.appendChild(document.createTextNode(c.nodeValue)); continue; }
        if (c.nodeType !== 1) continue;
        const tag = c.tagName.toUpperCase();
        if (tag === 'BR') { spingi(); continue; }
        if (tag === 'IMG') { spingi(); const d = document.createElement('div'); d.appendChild(c.cloneNode(true)); out.push(d); continue; }
        if (/<br/i.test(c.innerHTML)) { cammina(c); continue; }
        cur.appendChild(c.cloneNode(true));
      }
    })(nodo);
    spingi();
    return out.map(d => { const p = document.createElement('p'); p.innerHTML = d.innerHTML; return p; });
  }

  /* ═════ conversione ═════ */
  function converti(sorgente) {
    const grezzi = blocchi(String(sorgente || ''));
    const nodi = [];
    for (const n of grezzi) {
      const tag = (n.tagName || '').toUpperCase();
      if (/^(P|H1|H2|H3|H4|DIV)$/.test(tag) && /<br/i.test(n.innerHTML)) nodi.push(...righe(n));
      else nodi.push(n);
    }
    const fuori = [];
    let cap = null, art = null, corpo = [];
    let capitoli = 0, articoli = 0, immagini = 0, versione = '', documento = '';
    const usati = new Set();

    /* ═════ componenti del sito riconosciuti nel testo ═════ */
    const FASCE_NOMI = /^(alto comando|ufficiali|sottufficiali|truppa|accademia|comando)\s*[:.]?$/i;
    const GRADO = /^(capo della polizia|vice capo|comandante|capitano|tenente|sergente|agente|recluta|coordinatore)/i;
    const soloGradi = h => {
      if (!/^<ul>/i.test(h)) return false;
      const voci = [...h.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => m[1].replace(/<[^>]+>/g, '').trim());
      return voci.length > 0 && voci.every(t => GRADO.test(t));
    };
    const nudo = h => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    function scatola(h) {
      const t = nudo(h);
      const m = t.match(/^(n\.?\s*b\.?|nota|nota bene|obbligo|attenzione|divieto|importante|ricorda)\s*[:.\-–—]\s*(.+)$/i);
      if (!m || m[2].length < 20) return null;
      const parola = m[1].replace(/\s+/g, ' ').toUpperCase();
      const tipo = /^(obbligo)$/i.test(parola) ? 'obbligo' : /^(attenzione|divieto)$/i.test(parola) ? 'vietato' : 'nota';
      return `<div class="box ${tipo}"><b class="e">${esc(parola)}</b><p>${inline(m[2])}</p></div>`;
    }
    /* righe «- voce» consecutive → un vero elenco; righe corte tutte in
       maiuscolo → sottotitolo; righe di servizio del Word → via */
    const SCAFFALE = /^(manuale operativo lspd|los santos police department|ultimo aggiornamento[:\s]|pagina \d+|\d+\s*\/\s*\d+)$/i;
    function impagina(lista) {
      const out = []; let punti = null;
      const chiudi = () => { if (punti) { out.push('<ul>' + punti.join('') + '</ul>'); punti = null; } };
      for (const h of lista) {
        const m = h.match(/^<p>[\s\u00a0]*[-•·–—][\s\u00a0]*([\s\S]*?)<\/p>$/i);
        if (m) { if (!punti) punti = []; punti.push('<li>' + m[1] + '</li>'); continue; }
        chiudi();
        const t = nudo(h);
        const haImmagine = /<img[\s>]/i.test(h);
        if (haImmagine) { out.push(h); continue; }
        if (!t || RX_RIGA.test(t) || SCAFFALE.test(t)) continue;
        const lettere = t.replace(/[^A-Za-zÀ-ÿ]/g, '');
        if (lettere.length >= 5 && lettere.length <= 90 && t === t.toUpperCase()
            && !RX_CAP.test(t) && !RX_ART.test(t) && !/^<table/i.test(h)) {
          out.push('<h4>' + esc(titolo(t)) + '</h4>');
          continue;
        }
        out.push(h);
      }
      chiudi();
      return out;
    }
    /* il piramidale dell'organico va una volta sola (cap. 1), non anche
       nelle gerarchie interne dei reparti; lo stesso per la tabella codici */
    let usatoGerarchia = false, usatoCodici = false;
    function rifinisci(blocchi) {
      blocchi = impagina(blocchi);
      const out = [];
      let gerarchia = 0, codici = 0;
      for (const h of blocchi) {
        const t = nudo(h);
        if (/^<p>\s*<strong>\s*10\s*-\s*\d{1,3}/i.test(h) || /^<p>\s*<strong>\s*653\s*m/i.test(h)) { codici++; continue; }
        if (/^ten codes\s*:?$/i.test(t)) continue;
        if (FASCE_NOMI.test(t) || soloGradi(h)) { gerarchia++; continue; }
        const box = /^<p>/i.test(h) ? scatola(h) : null;
        if (box) { out.push(box); continue; }
        out.push(h);
      }
      let html = out.join('');
      html = html.replace(/<table[\s\S]*?<\/table>/gi, m => /^<div/i.test(m) ? m : `<div class="tab">${m}</div>`);
      /* le immagini restano: cornice come le foto degli articoli attuali */
      html = html.replace(/<p>\s*((?:<img[^>]*>\s*)+)<\/p>/gi, '<figure class="foto-art">$1</figure>');
      if (gerarchia && usatoGerarchia) gerarchia = 0;
      if (codici && usatoCodici) codici = 0;
      if (gerarchia) usatoGerarchia = true;
      if (codici) usatoCodici = true;
      const comp = (gerarchia ? '<div class="man-comp" data-comp="gerarchia"></div>' : '') + (codici ? '<div class="man-comp" data-comp="codici"></div>' : '');
      if (!comp) return html;
      /* i componenti vanno dove stavano i blocchi riconosciuti: in cima al testo dell'articolo */
      return comp + html;
    }
    const chiudiArt = () => { if (!art) return; fuori.push(rifinisci(corpo)); fuori.push('</article>'); art = null; corpo = []; };
    const chiudiCap = () => { chiudiArt(); if (cap) { fuori.push('</section>'); cap = null; } };
    const apriCap = (n, t) => {
      chiudiCap(); capitoli++;
      cap = { n };
      fuori.push(`<section class="capitolo" id="cap-${n}" data-r="${romano(n)}" data-t="${esc(t)}"><div class="cap-testa"><span class="num">${romano(n)}</span><div><small>Capitolo ${ORDINALI[n] || n}</small><h2>${esc(t)}</h2></div></div>`);
    };
    const apriArt = (n1, n2, t) => {
      if (!cap) apriCap(n1, `Capitolo ${n1}`);
      chiudiArt(); articoli++;
      let id = `art-${n1}-${n2}`, k = 1;
      while (usati.has(id)) id = `art-${n1}-${n2}-${++k}`;
      usati.add(id);
      const tit = t || 'Disposizione';
      art = { id };
      fuori.push(`<article class="art" id="${id}" data-t="${esc(tit)}"><h3><span class="ref">ART. ${n2 ? n1 + '.' + n2 : n1}</span>${esc(tit)}</h3>`);
    };
    const aggiungi = nodo => {
      if (!art) { if (!cap) return; apriArt(cap.n, 0, 'Introduzione'); }
      const h = pulisci(nodo);
      if (!h || /^(<p>\s*(<br\s*\/?>)?\s*<\/p>)+$/i.test(h)) return;
      immagini += (h.match(/<img[\s>]/g) || []).length;
      corpo.push(h);
    };

    const conCapitoli = nodi.some(n => { const t = testoDi(n); return t.length <= 110 && RX_CAP.test(t); });
    if (!conCapitoli) {
      apriCap(1, documento || 'Manuale operativo LSPD');
      for (const n of nodi) aggiungi(n);
      chiudiCap();
      return { html: fuori.join(''), capitoli, articoli, immagini, versione, documento };
    }

    for (const nodo of nodi) {
      const t = testoDi(nodo);
      if (!t && !/<img[\s>]/i.test(nodo.innerHTML || '')) continue;
      const md = t.match(RX_DATA);
      if (md && !cap) { versione = md[1]; continue; }
      if (!cap && !art && /manuale/i.test(t) && t.length < 80) documento = titolo(t);

      const mc = t.length <= 110 ? t.match(RX_CAP) : null;
      if (mc) { apriCap(+mc[1], titolo(mc[2])); continue; }

      const ma = t.match(RX_ART);
      if (ma && +ma[2] > 0) {
        const sp = separaTitolo(ma[3] || '');
        if (sp.titolo.length <= 110) {
          apriArt(+ma[1], +ma[2], titolo(sp.titolo));
          if (sp.corpo) corpo.push(`<p>${inline(quasiTuttoMaiuscolo(sp.corpo) ? titolo(sp.corpo) : sp.corpo)}</p>`);
          continue;
        }
      }
      if (!cap && !art) continue;            // intestazione del documento: logo, data, titolo
      if (quasiTuttoMaiuscolo(t) && t.length > 70) { const p = document.createElement('p'); p.textContent = titolo(t); aggiungi(p); continue; }
      aggiungi(nodo);
    }
    chiudiCap();
    return { html: fuori.join(''), capitoli, articoli, immagini, versione };
  }

  return { converti, titolo };
})();

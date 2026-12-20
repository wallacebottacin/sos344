/* SOS344 · versão web
 * Copyright (C) 2022-2026 Wallace Entringer Bottacin e colaboradores. GPL-3.0-or-later.
 * Tudo roda no navegador; nada é enviado a servidores.
 */
(function () {
  'use strict';
  var LS = window.SOS_LISTAS, PR = window.SOS_PRODUTOS, RG = window.SOS_REGRAS;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function norm(s) { return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }

  $('fonteNorma').textContent = LS.fonte.norma + ' (atualização nº ' + LS.fonte.atualizacao + ')';
  $('fonteProd').textContent = 'extração de ' + PR.data.split('-').reverse().join('/');
  $('revRegras').textContent = RG.revisao;

  /* Índice de busca */
  var idx = [];
  LS.subs.forEach(function (s, i) { idx.push({ tipo: 's', i: i, txt: s.n, k: s.k.join(' | '), lista: s.l }); });
  PR.p.forEach(function (p, i) { idx.push({ tipo: 'p', i: i, txt: p.p, k: norm(p.p), lista: LS.subs[p.i[0]].l, det: p.s }); });

  function buscar(q) {
    var n = norm(q); if (n.length < 3) return [];
    var res = [];
    idx.forEach(function (x) {
      var pos = (' ' + x.k).indexOf(' ' + n);
      if (pos < 0) pos = x.k.indexOf(n) >= 0 ? 50 : -1;
      if (pos < 0) return;
      var exato = x.k.split(' | ').indexOf(n) >= 0 || norm(x.txt) === n;
      var lt = x.lista.charAt(0) === 'F' || x.lista === 'E' || x.lista === 'D2';
      res.push({ x: x, sc: (exato ? 0 : 10) + (x.tipo === 's' ? 0 : 5) + (lt ? 20 : 0) + Math.min(pos, 50) / 10 + x.txt.length / 100 });
    });
    res.sort(function (a, b) { return a.sc - b.sc; });
    return res.slice(0, 12).map(function (r) { return r.x; });
  }

  /* Sugestões com teclado */
  var sug = $('sug'), q = $('q'), atualSug = [], sel = -1;
  function mostrarSug() {
    atualSug = buscar(q.value); sel = -1; sug.textContent = '';
    if (!atualSug.length) { sug.hidden = true; q.setAttribute('aria-expanded', 'false'); return; }
    atualSug.forEach(function (x, j) {
      var li = el('li'); li.setAttribute('role', 'option'); li.id = 'op' + j;
      li.appendChild(el('span', 'chip l-' + x.lista.charAt(0), x.lista));
      li.appendChild(el('strong', null, x.txt));
      li.appendChild(el('span', 'muted', x.tipo === 'p' ? ' · medicamento · ' + x.det : ' · substância'));
      li.addEventListener('mousedown', function (e) { e.preventDefault(); escolher(x); });
      sug.appendChild(li);
    });
    sug.hidden = false; q.setAttribute('aria-expanded', 'true');
  }
  function marcar() { Array.prototype.forEach.call(sug.children, function (li, j) { li.classList.toggle('on', j === sel); }); q.setAttribute('aria-activedescendant', sel >= 0 ? 'op' + sel : ''); }
  q.addEventListener('input', mostrarSug);
  q.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, atualSug.length - 1); marcar(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); marcar(); e.preventDefault(); }
    else if (e.key === 'Enter') { var x = atualSug[sel >= 0 ? sel : 0]; if (x) escolher(x); else if (norm(q.value).length >= 3) semResultado(); e.preventDefault(); }
    else if (e.key === 'Escape') { sug.hidden = true; }
  });
  q.addEventListener('blur', function () { setTimeout(function () { sug.hidden = true; }, 150); });

  function escolher(x) {
    sug.hidden = true; q.value = x.txt;
    history.replaceState(null, '', '#' + (x.tipo === 's' ? 's=' : 'p=') + encodeURIComponent(x.txt));
    if (x.tipo === 's') mostrarSubst([x.i], null); else mostrarSubst(PR.p[x.i].i, PR.p[x.i]);
  }
  function semResultado() {
    var r = $('res'); r.textContent = ''; r.hidden = false;
    r.appendChild(el('h2', null, 'Nada encontrado'));
    r.appendChild(el('p', null, 'A substância não aparece nas listas da Portaria 344/98 e nenhum medicamento registrado com esse nome contém substância controlada. Confira a grafia. Se o medicamento não for controlado, a dispensação segue a regra geral (receita simples ou venda livre, conforme o registro). Antimicrobianos seguem norma própria (RDC nº 471/2021), com retenção da receita.'));
  }

  function adendosDa(lista, s) {
    var A = (LS.listas[lista] || {}).adendos || [];
    var chaves = s.k.filter(function (k) { return k.length >= 4; });
    return A.map(function (a) { var t = norm(a.t); var irrelevante = /padr(o|õ)es anal(i|í)ticos|importa(c|ç)(a|ã)o e a exporta/i.test(a.t);
      return { a: a, hit: !irrelevante && chaves.some(function (k) { return (' ' + t + ' ').indexOf(' ' + k + ' ') >= 0; }) }; });
  }

  function linha(dl, rot, val) { if (!val) return; dl.appendChild(el('dt', null, rot)); dl.appendChild(el('dd', null, val)); }

  function mostrarSubst(ids, prod) {
    var r = $('res'); r.textContent = ''; r.hidden = false;
    if (prod) {
      var ph = el('header', 'prod');
      ph.appendChild(el('p', 'kicker', 'Medicamento registrado na Anvisa'));
      ph.appendChild(el('h2', null, prod.p));
      ph.appendChild(el('p', null, prod.s + (prod.c ? ' · ' + prod.c : '') + (prod.e ? ' · ' + prod.e : '') + (prod.r ? ' · registro ' + prod.r : '')));
      r.appendChild(ph);
    }
    ids.forEach(function (i) {
      var s = LS.subs[i], reg = RG.regra(s.l), bloco = el('section', 'subst');
      var h = el('header', 'subst-hd');
      h.appendChild(el('span', 'chip grande l-' + s.l.charAt(0), 'Lista ' + s.l));
      var tt = el('div'); tt.appendChild(el('h2', null, s.n)); tt.appendChild(el('p', 'muted', RG.nomes[s.l] + (s.a.length ? ' · também: ' + s.a.slice(0, 3).join('; ') : '')));
      h.appendChild(tt); bloco.appendChild(h);
      if (reg.proibido) {
        var pb = el('div', 'proibido'); pb.appendChild(el('strong', null, reg.tipo)); pb.appendChild(el('p', null, reg.proibido)); bloco.appendChild(pb);
      } else {
        var rc = el('div', 'receita');
        var sw = el('span', 'swatch'); sw.style.background = reg.cor; rc.appendChild(sw);
        var rt = el('div'); rt.appendChild(el('p', 'kicker', reg.retem ? 'Receituário exigido (retido na farmácia)' : 'Receituário exigido'));
        rt.appendChild(el('h3', null, reg.tipo)); rt.appendChild(el('p', 'muted', 'Cor: ' + reg.corNome));
        rc.appendChild(rt); bloco.appendChild(rc);
        var dl = el('dl', 'regras');
        linha(dl, 'Validade', reg.validade); linha(dl, 'Onde vale', reg.abrangencia); linha(dl, 'Quantidade máxima', reg.quantidade); linha(dl, 'Substâncias por receita', reg.substancias);
        bloco.appendChild(dl);
        (reg.extras || []).forEach(function (t) { bloco.appendChild(el('p', 'extra', t)); });
      }
      var ads = adendosDa(s.l, s), rel = ads.filter(function (x) { return x.hit; });
      if (rel.length) {
        var av = el('div', 'alerta');
        av.appendChild(el('strong', null, 'Atenção: ' + (rel.length === 1 ? 'há um adendo' : 'há adendos') + ' da Lista ' + s.l + ' que cita' + (rel.length === 1 ? '' : 'm') + ' esta substância e pode' + (rel.length === 1 ? '' : 'm') + ' mudar o receituário conforme a concentração ou a forma farmacêutica.'));
        rel.forEach(function (x) { av.appendChild(el('p', null, 'Adendo ' + x.a.n + ') ' + x.a.t)); });
        bloco.appendChild(av);
      }
      if (reg.check) {
        var ck = el('details', 'check'); ck.open = true;
        ck.appendChild(el('summary', null, 'Checklist de dispensação'));
        reg.check.forEach(function (t, j) {
          var lab = el('label'); var cb = el('input'); cb.type = 'checkbox'; cb.id = 'ck' + i + '_' + j;
          lab.appendChild(cb); lab.appendChild(document.createTextNode(' ' + t)); ck.appendChild(lab);
        });
        bloco.appendChild(ck);
      }
      if (ads.length) {
        var dt = el('details', 'ads'); dt.appendChild(el('summary', null, 'Todos os adendos da Lista ' + s.l + ' (' + ads.length + ')'));
        ads.forEach(function (x) { dt.appendChild(el('p', x.hit ? 'hit' : null, x.a.n + ') ' + x.a.t)); });
        bloco.appendChild(dt);
      }
      if (!prod) {
        var ps = PR.p.filter(function (p) { return p.i.indexOf(i) >= 0; });
        if (ps.length) {
          var dp = el('details', 'prods'); dp.appendChild(el('summary', null, 'Medicamentos registrados com esta substância (' + ps.length + ')'));
          var ul = el('ul'); ps.slice(0, 200).forEach(function (p) { var li = el('li'); li.appendChild(el('strong', null, p.p)); li.appendChild(document.createTextNode(' · ' + p.s + (p.c ? ' · ' + p.c : ''))); ul.appendChild(li); });
          dp.appendChild(ul); bloco.appendChild(dp);
        }
      }
      bloco.appendChild(el('p', 'base', 'Base legal: ' + reg.base + '. Listas: ' + LS.fonte.norma + '.'));
      r.appendChild(bloco);
    });
    r.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  /* Tabela das listas */
  (function () {
    var t = el('table', 'tab'); var th = el('thead'); var tr = el('tr');
    ['Lista', 'Conteúdo', 'Receituário', 'Substâncias'].forEach(function (c) { tr.appendChild(el('th', null, c)); }); th.appendChild(tr); t.appendChild(th);
    var tb = el('tbody'), cont = {};
    LS.subs.forEach(function (s) { cont[s.l] = (cont[s.l] || 0) + 1; });
    Object.keys(LS.listas).forEach(function (l) {
      var rg = RG.regra(l), row = el('tr');
      var c = el('td'); c.appendChild(el('span', 'chip l-' + l.charAt(0), l)); row.appendChild(c);
      row.appendChild(el('td', null, RG.nomes[l] || '')); row.appendChild(el('td', null, rg.tipo)); row.appendChild(el('td', 'num', String(cont[l] || 0)));
      tb.appendChild(row);
    });
    t.appendChild(tb); $('tabListas').appendChild(t);
  })();

  /* Copiar referência */
  $('btCitar').addEventListener('click', function () {
    var M = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'], d = new Date();
    var txt = $('citacao').textContent.trim() + ' Acesso em: ' + d.getDate() + ' ' + M[d.getMonth()] + ' ' + d.getFullYear() + '.';
    var ok = function () { $('citado').textContent = 'Copiado ✓'; setTimeout(function () { $('citado').textContent = ''; }, 2200); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function () { });
  });

  /* Link direto: #s=Clonazepam ou #p=Rivotril */
  var m = /^#([sp])=(.+)$/.exec(location.hash);
  if (m) {
    var alvo = norm(decodeURIComponent(m[2]));
    var x = idx.filter(function (y) { return y.tipo === m[1] && norm(y.txt) === alvo; })[0];
    if (x) { q.value = x.txt; if (x.tipo === 's') mostrarSubst([x.i], null); else mostrarSubst(PR.p[x.i].i, PR.p[x.i]); }
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
  }
})();

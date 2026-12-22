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
  $('fonteEan').textContent = 'dezembro de 2026';

  /* Índice de busca */
  var idx = [];
  LS.subs.forEach(function (s, i) { idx.push({ tipo: 's', i: i, txt: s.n, k: s.k.join(' | '), lista: s.l }); });
  PR.p.forEach(function (p, i) { idx.push({ tipo: 'p', i: i, txt: p.p, k: norm(p.p), lista: LS.subs[p.i[0]].l, det: p.s }); });

  /* Fora da Portaria 344/98, mas com retenção da receita: agonistas de GLP-1 e antimicrobianos (IN nº 360/2025) */
  var RT = window.SOS_RETENCAO;
  RT.glp.forEach(function (g) {
    idx.push({ tipo: 'r', g: 'glp', txt: g.n.charAt(0).toUpperCase() + g.n.slice(1), k: norm(g.n), lista: 'GLP-1', subst: g.n });
    g.m.forEach(function (m) { idx.push({ tipo: 'r', g: 'glp', txt: m, k: norm(m), lista: 'GLP-1', subst: g.n, marca: true }); });
  });
  var GRAFIAS = { 'ceftadizima': ['ceftazidima'], 'acido clavulanico': ['clavulanato'], 'penicilina g': ['benzilpenicilina'], 'penicilina v': ['fenoximetilpenicilina'] };
  RT.atb.forEach(function (n) {
    var c = norm(n), k = [c].concat(GRAFIAS[c] || []);
    if (/floxacin[ao]$/.test(c)) k.push(c.slice(0, -1) + (c.slice(-1) === 'a' ? 'o' : 'a'));
    idx.push({ tipo: 'r', g: 'atb', txt: c === 'ceftadizima' ? 'Ceftazidima' : n.charAt(0).toUpperCase() + n.slice(1), k: k.join(' | '), lista: 'ATB', subst: n });
  });

  /* Palavras da busca: dose, unidade e forma farmacêutica não contam */
  function conj(t) { var o = {}; t.split(' ').forEach(function (w) { o[w] = 1; }); return o; }
  var UNID = 'mg|mcg|ug|g|kg|ml|l|ui|u|meq|mmol|h|hr|hrs|horas|cp|cpr|cps|comp|caps|amp|un|und|gts';
  var DOSE = new RegExp('^\\d+(' + UNID + ')?$'), SO_UNID = new RegExp('^(' + UNID + ')$');
  var FORMA = conj('comprimido comprimidos comprimid compr drag dragea drageas capsula capsulas cap ampola ampolas gota gotas solucao sol oral xarope xpe suspensao susp adesivo adesivos transdermico transdermica injetavel injetaveis inj injecao caneta canetas seringa seringas frasco frascos fr creme gel pomada spray nasal supositorio supositorios revestido revestidos rev sublingual sl orodispersivel liberacao prolongada controlada modificada retardada caixa cx com sem de da do das dos e ou para por generico similar referencia medicamento remedio unidade unidades po mastigavel dispersivel dose doses semanal x');
  var SAL = conj('cloridrato dicloridrato bromidrato hidrobrometo sulfato hemissulfato fosfato maleato mesilato dimesilato citrato tartarato hemitartarato hidrogenotartarato succinato oxalato fumarato hemifumarato decanoato undecilato cipionato propionato fempropionato isocaproato enantato palmitato valerato acetato lactato besilato carbonato bicarbonato cloreto isetionato monoidratado monoidratada hidratado hemi hidratada anidra anidro pentaidratado sodio sodico sodica potassio potassico potassica calcio calcica magnesio zinco acido oleo di');
  function palavras(q) { return norm(q).split(' ').filter(function (w) { return w && !DOSE.test(w) && !SO_UNID.test(w) && !FORMA[w]; }); }
  function semSal(ws) { var r = ws.filter(function (w) { return !SAL[w]; }); return r.length ? r : ws; }
  function bate(w, txt) { return (' ' + txt).indexOf(' ' + w) >= 0 && (w.length >= 3 || (' ' + txt + ' ').indexOf(' ' + w + ' ') >= 0); }
  idx.forEach(function (x) {
    x.nome = x.k.replace(/ \| /g, ' ');
    if (x.tipo === 'p') { var p = PR.p[x.i]; x.comp = norm(p.s); x.empresa = norm(p.e); x.ctl = p.i.map(function (i) { return LS.subs[i].k.join(' '); }).join(' '); }
  });
  function bateTodas(x, ws) {
    var ns = semSal(ws); if (SAL[ns[0]]) return false;
    if (x.tipo !== 'p') return ns.every(function (w) { return bate(w, x.nome); });
    return ws.every(function (w) { return SAL[w] || bate(w, x.nome) || bate(w, x.comp) || bate(w, x.empresa); }) && ns.some(function (w) { return bate(w, x.nome) || bate(w, x.comp); });
  }
  /* Em associação, "paracetamol" sozinho não identifica o produto: nunca escolher por ele */
  function soCompanheiro(x, ws) {
    if (x.tipo !== 'p') return false;
    var outros = x.comp.split(' ').filter(function (w) { return !SAL[w] && !FORMA[w] && !bate(w, x.ctl); }).join(' ');
    return !!outros && semSal(ws).every(function (w) { return bate(w, outros); });
  }

  function buscar(q) {
    var n = norm(q); if (n.length < 3) return [];
    var ws = palavras(q), lim = ws.join(' '), res = [];
    idx.forEach(function (x) {
      var pos = (' ' + x.k).indexOf(' ' + n), meio = false;
      if (pos < 0 && lim.length >= 3 && bateTodas(x, ws)) pos = bate(semSal(ws)[0], x.nome) ? 20 : 40;
      if (pos < 0 && x.k.indexOf(n) >= 0) { pos = 50; meio = true; }
      if (pos < 0) return;
      var ks = x.k.split(' | '), exato = ks.indexOf(n) >= 0 || norm(x.txt) === n || (lim && (ks.indexOf(lim) >= 0 || ks.indexOf(semSal(ws).join(' ')) >= 0));
      var lt = x.lista.charAt(0) === 'F' || x.lista === 'E' || x.lista === 'D2', so = soCompanheiro(x, ws);
      res.push({ x: x, sc: (exato && !so ? 0 : 10) + (x.tipo === 'p' ? 5 : 0) + (lt ? 20 : 0) + (so ? 30 : 0) + (meio ? 45 : 0) + Math.min(pos, 50) / 10 + x.txt.length / 100, so: so && !meio, meio: meio });
    });
    res.sort(function (a, b) { return a.sc - b.sc; });
    var out = res.slice(0, 12).map(function (r) { return r.x; });
    out.soAssociacao = !!res.length && res[0].so;
    out.meio = !!res.length && res[0].meio; /* "loratadina" dentro de "desloratadina": sugerir, não escolher */
    return out;
  }

  /* Erro de grafia: só sugere, nunca escolhe. Distância de edição com troca de letras vizinhas. */
  function distancia(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var p2, p1 = [], c, i, j; for (j = 0; j <= b.length; j++) p1[j] = j;
    for (i = 1; i <= a.length; i++) {
      c = [i]; var men = i;
      for (j = 1; j <= b.length; j++) {
        c[j] = Math.min(p1[j] + 1, c[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
        if (c[j] < men) men = c[j];
      }
      if (men > max) return max + 1;
      p2 = p1; p1 = c;
    }
    return p1[b.length];
  }
  function parecidos(q) {
    var ws = semSal(palavras(q)).filter(function (w) { return w.length >= 5 && !SAL[w] && !/\d/.test(w); }); if (!ws.length) return [];
    var res = [], vistos = {};
    idx.forEach(function (x) {
      var alvo = x.nome.split(' ').filter(function (w) { return w.length >= 4 && !SAL[w] && !FORMA[w]; }), tot = 0, achou = 0;
      ws.forEach(function (w) {
        var max = w.length >= 8 ? 2 : 1, d = max + 1;
        alvo.forEach(function (t) { var e = t.indexOf(w) === 0 ? 0 : distancia(w, t, max); if (e === 2 && w[0] !== t[0]) return; d = Math.min(d, e); });
        if (d <= max) { achou++; tot += d; } else tot += 3;
      });
      if (!achou || soCompanheiro(x, ws)) return;
      if (x.lista.charAt(0) === 'F') tot += 1;
      res.push({ x: x, d: tot + (x.tipo === 'p' ? 0.2 : 0) + x.txt.length / 1000 });
    });
    res.sort(function (a, b) { return a.d - b.d; });
    var nomes = [];
    return res.filter(function (r) {
      var c = norm(r.x.txt); if (vistos[c] || r.d > res[0].d + 1.3) return false;
      if (r.x.tipo === 'p' && nomes.some(function (k) { return (' ' + c + ' ').indexOf(' ' + k + ' ') >= 0; })) return false;
      if (r.x.tipo !== 'p') nomes = nomes.concat(r.x.k.split(' | '));
      return (vistos[c] = true);
    }).slice(0, 5).map(function (r) { return r.x; });
  }

  /* Sugestões com teclado */
  var sug = $('sug'), q = $('q'), atualSug = [], sel = -1, soSugestao = false;
  function chipDe(x) { return el('span', 'chip l-' + (x.tipo === 'r' ? 'R' : x.lista.charAt(0)), x.lista); }
  function descr(x) { return x.tipo === 'p' ? ' · medicamento · ' + x.det : x.tipo === 'r' ? (x.marca ? ' · medicamento · ' + x.subst : (x.g === 'glp' ? ' · agonista de GLP-1' : ' · antimicrobiano')) : ' · substância'; }
  function mostrarSug() {
    atualSug = buscar(q.value); sel = -1; sug.textContent = '';
    soSugestao = !atualSug.length || atualSug.soAssociacao || atualSug.meio;
    var dica = !atualSug.length;
    if (dica) atualSug = parecidos(q.value);
    if (!atualSug.length) { sug.hidden = true; q.setAttribute('aria-expanded', 'false'); return; }
    atualSug.forEach(function (x, j) {
      var li = el('li'); li.setAttribute('role', 'option'); li.id = 'op' + j;
      li.appendChild(chipDe(x));
      if (dica) li.appendChild(el('span', 'muted', 'Você quis dizer '));
      li.appendChild(el('strong', null, x.txt + (dica ? '?' : '')));
      li.appendChild(el('span', 'muted', descr(x)));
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
    else if (e.key === 'Enter') { if (/^\s*\d{8,14}\s*$/.test(q.value)) { sug.hidden = true; buscarEan(q.value.trim()); e.preventDefault(); return; } var x = sel >= 0 ? atualSug[sel] : (soSugestao ? null : atualSug[0]); if (x) escolher(x); else if (norm(q.value).length >= 3) { sug.hidden = true; semResultado(null, atualSug, q.value.trim()); } e.preventDefault(); }
    else if (e.key === 'Escape') { sug.hidden = true; }
  });
  q.addEventListener('blur', function () { setTimeout(function () { sug.hidden = true; }, 150); });

  function escolher(x) {
    sug.hidden = true; q.value = x.txt;
    history.replaceState(null, '', '#' + x.tipo + '=' + encodeURIComponent(x.txt));
    abrir(x);
  }
  function abrir(x) { if (x.tipo === 'r') mostrarRetencao(x); else if (x.tipo === 's') mostrarSubst([x.i], null); else mostrarSubst(PR.p[x.i].i, PR.p[x.i]); }

  /* Não encontrado não quer dizer não controlado: a mensagem nunca afirma isso. */
  function semResultado(msg, ops, termo) {
    var r = $('res'); r.textContent = ''; r.hidden = false;
    var v = el('div', 'vazio'), assoc = ops && ops.soAssociacao;
    v.appendChild(el('h2', null, assoc ? '"' + termo + '" aparece em associações controladas' : (termo ? 'Não encontramos "' + termo + '"' : 'Não encontrado')));
    if (assoc) v.appendChild(el('p', null, 'Não encontramos esse nome sozinho nas listas, mas há medicamentos que o combinam com substância controlada. Compare a composição na embalagem:'));
    else if (ops && ops.length) { v.appendChild(el('p', null, ops.length === 1 ? 'Você quis dizer ' + ops[0].txt + '?' : 'Você quis dizer um destes?')); }
    if (ops && ops.length) {
      var ul = el('ul', 'quis');
      var ja = {};
      Array.prototype.filter.call(ops, function (x) { var c = norm(x.txt) + '|' + (x.det || ''); if (ja[c]) return false; return (ja[c] = true); }).slice(0, 8).forEach(function (x) {
        var li = el('li'), b = el('button', 'btn small'); b.type = 'button';
        b.appendChild(chipDe(x)); b.appendChild(el('strong', null, x.txt)); b.appendChild(el('span', 'muted', descr(x)));
        b.addEventListener('click', function () { escolher(x); }); li.appendChild(b); ul.appendChild(li);
      });
      v.appendChild(ul);
      if (!assoc) v.appendChild(el('p', 'extra aviso', 'Nomes parecidos podem ser medicamentos diferentes. Compare letra por letra com a receita e a embalagem antes de escolher.'));
    }
    v.appendChild(el('p', null, msg || 'Isso não significa que o medicamento não seja controlado: o nome pode estar com outra grafia ou não constar nesta base.'));
    v.appendChild(el('p', null, 'Antes de dispensar, confira:'));
    var c = el('ul');
    ['A grafia do nome e o princípio ativo escrito na embalagem (busque também por ele).',
      'A tarja da embalagem: preta, ou vermelha com aviso de retenção da receita.',
      'Os dizeres da rotulagem, como "só pode ser vendido com retenção da receita" ou "venda sob prescrição - com retenção da receita".'].forEach(function (t) { c.appendChild(el('li', null, t)); });
    v.appendChild(c);
    v.appendChild(el('p', 'muted', 'Na dúvida, consulte as listas da Portaria 344/98 e a bula no site da Anvisa.'));
    r.appendChild(v); r.scrollIntoView({ block: 'start' });
  }

  /* Agonistas de GLP-1 e antimicrobianos: RDC nº 471/2021 (redação da RDC nº 973/2025) e IN nº 360/2025 */
  function mostrarRetencao(x) {
    var r = $('res'), glp = x.g === 'glp', k = card('#00a3c4', 'receituario_obrigatorio'), b = k.b; r.textContent = ''; r.hidden = false;
    k.c.dataset.sigla = 'RET'; k.c.dataset.estado = 'base';
    var h = el('header', 'subst-hd'), t = el('div'); h.appendChild(el('span', 'chip grande l-R', glp ? 'GLP-1' : 'Antimicrobiano'));
    t.appendChild(el('h2', null, x.txt)); t.appendChild(el('p', 'muted', (x.marca ? x.subst + ' · ' : '') + (glp ? 'agonista de GLP-1' : 'antimicrobiano') + ' · fora das listas da Portaria 344/98, mas com retenção da receita')); h.appendChild(t); b.appendChild(h);
    blocoReceita(b, { cor: '#ffffff', tipo: 'Receita em 2 vias, com retenção', corNome: 'sem cor definida', retem: true,
      validade: glp ? '90 dias a partir da emissão' : '10 dias a partir da emissão', abrangencia: 'Todo o território nacional',
      quantidade: 'Sem limite de itens por receita; a quantidade segue o tratamento prescrito', substancias: 'Pode trazer outros medicamentos, desde que não sejam sujeitos a controle especial' }, 'Receituário exigido · 2ª via retida na farmácia');
    ['Receituário do próprio prescritor ou do estabelecimento de saúde, sem modelo específico. Não é Notificação de Receita nem Receita de Controle Especial.',
      'A receita traz nome completo, idade e sexo do paciente; medicamento, dose ou concentração, forma farmacêutica, posologia e quantidade em algarismos arábicos; identificação do prescritor e data de emissão.',
      'Tratamento prolongado (mais de 30 dias): com a indicação de uso contínuo e a quantidade para cada 30 dias, a receita serve para novas compras em até 90 dias da emissão.',
      'Receita eletrônica: segue a RDC nº 1.000/2025, com assinatura eletrônica avançada ou qualificada.'].forEach(function (s) { b.appendChild(el('p', 'extra', s)); });
    if (!glp) b.appendChild(el('p', 'extra aviso', 'A regra não vale para antimicrobianos de uso exclusivo em hospitais, e programas do Ministério da Saúde podem ter prazos próprios.'));
    var ck = el('details', 'check'); ck.open = true; ck.appendChild(el('summary', null, 'Checklist de dispensação'));
    ['A receita está legível, sem rasura e dentro de ' + (glp ? '90' : '10') + ' dias da emissão.', 'As duas vias foram apresentadas: a 2ª fica na farmácia e a 1ª volta para o paciente.',
      'Data, quantidade dispensada e lote foram anotados nas duas vias, com a rubrica do farmacêutico no verso.', 'A venda foi registrada no SNGPC ou no meio previsto pela vigilância sanitária local.'].forEach(function (s, j) {
      var l = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.id = 'ckr' + j; l.appendChild(cb); l.appendChild(el('span', null, s)); ck.appendChild(l); });
    b.appendChild(ck);
    var p = el('p', 'base', 'Base legal: '), A = 'https://anvisalegis.datalegis.net/action/ActionDatalegis.php?acao=abrirTextoAto';
    [['RDC nº 471/2021, com a redação da RDC nº 973/2025', A + '&tipo=RDC&numeroAto=00000471&seqAto=000&valorAno=2021&orgao=RDC%2FDC%2FANVISA%2FMS&cod_menu=1696&cod_modulo=134&pesquisa=true'],
      [glp ? 'IN nº 360/2025, art. 2º' : 'IN nº 360/2025, art. 1º', A + '&link=S&tipo=INM&numeroAto=00000360&seqAto=000&valorAno=2025&orgao=DC%2FANVISA%2FMS&cod_modulo=310&cod_menu=9431']].forEach(function (n, j) {
      if (j) p.appendChild(document.createTextNode(' e ')); var a = el('a', null, n[0]); a.href = n[1]; a.target = '_blank'; a.rel = 'noopener'; p.appendChild(a); });
    p.appendChild(document.createTextNode('. Conferidas em dezembro de 2026.')); b.appendChild(p);
    r.appendChild(k.c);
    if (window.lcEvento) lcEvento('sos344-consulta-produto', 'SOS344: consulta de produto');
    r.scrollIntoView({ block: 'start' });
  }

  function adendosDa(lista, s) {
    var A = (LS.listas[lista] || {}).adendos || [];
    var chaves = s.k.filter(function (k) { return k.length >= 4; });
    return A.map(function (a) { var t = norm(a.t); var irrelevante = /padr(o|õ)es anal(i|í)ticos|importa(c|ç)(a|ã)o e a exporta/i.test(a.t);
      return { a: a, hit: !irrelevante && chaves.some(function (k) { return (' ' + t + ' ').indexOf(' ' + k + ' ') >= 0; }) }; });
  }

  /* Enquadramento pelos adendos: a apresentação (dose e forma) pode mudar o receituário. */
  var COMPANHEIROS = /paracetamol|acido acetilsalicilico|diclofenaco|ibuprofeno|dipirona|cafeina|carisoprodol|naproxeno|cetoprofeno/;
  function dosesMg(apres) {
    var a = (apres || '').toUpperCase().replace(/,/g, '.');
    /* "(37.5 + 325) MG" vira "37.5 MG + 325 MG" */
    a = a.replace(/\(([\d.\s+]+)\)\s*(MG|MCG|G)\b/g, function (_, ns, u) { return ns.split('+').map(function (n) { return n.trim() + ' ' + u; }).join(' + '); });
    var v = [], m, re = /(\d+(?:\.\d+)?)\s*(MG|MCG|G)\b(\s*\/\s*(ML|G|H|DOSE|GOTA)\b)?/g, porVol = false;
    while ((m = re.exec(a))) { var x = parseFloat(m[1]); if (m[2] === 'MCG') x /= 1000; if (m[2] === 'G') x *= 1000; if (m[3]) porVol = true; v.push(x); }
    var vol = /\/\s*ML\b/.test(a) && /\b(AMP|FA|SER|SERINGA)\b/.test(a) && !/\b(OR|ORAL|GOT|SER DOS)\b/.test(a) && /X\s*(\d+(?:\.\d+)?)\s*ML\b/.exec(a);
    if (vol && !/%/.test(a)) { var ml = parseFloat(vol[1]); return { v: v.map(function (x) { return x * ml; }), porVol: false, ampola: true }; }
    return { v: v, porVol: porVol || /%/.test(a) };
  }
  function enquadrar(s, prod, apres) {
    var base = RG.regra(s.l, s.k), out = { reg: base, ad: null, estado: 'base', motivo: '' };
    var cands = RG.adendos.filter(function (a) { return a.l === s.l && !(a.exceto || []).some(function (k) { return s.k.indexOf(k) >= 0; }) && (a.s[0] === '*' || a.s.some(function (k) { return s.k.indexOf(k) >= 0; })); });
    var temThc = prod && LS.subs.some(function (x, ix) { return prod.i.indexOf(ix) >= 0 && x.k.indexOf('thc') >= 0; });
    if (temThc && (s.k.indexOf('thc') >= 0 || s.k.indexOf('canabidiol') >= 0)) return { reg: RG.regra('A3'), ad: { l: 'A3', ad: '2' }, estado: 'aplica', motivo: 'Medicamento registrado na Anvisa com derivados de Cannabis (até 30 mg/mL de THC e 30 mg/mL de CBD): segue os controles da Lista A3, com Notificação de Receita "A" (Lista A3, adendo 2; Lista F2, adendo 6).' };
    for (var j = 0; j < cands.length; j++) {
      var a = cands[j], alvo = RG.porChave(a.vira), txt = 'Lista ' + a.l + ', adendo ' + a.ad + ': ' + a.cond + '.';
      if (a.sempre) return { reg: alvo, ad: a, estado: 'aplica', motivo: txt };
      if (a.manual || !apres) { out = { reg: base, alt: alvo, ad: a, estado: 'depende', motivo: txt }; continue; }
      /* 'CAP GEL' é cápsula gelatinosa (uso oral), não gel */
      var forma = apres.replace(/\bC[AÁ]PS?(ULA)?S?\b[\sA-ZÀ-Ú]*/gi, 'CAP ');
      if (a.formas && !a.formas.test(forma)) continue;
      if (!a.mg) return { reg: alvo, ad: a, estado: 'aplica', motivo: txt + ' Apresentação lida: ' + apres + '.' };
      var d = dosesMg(apres);
      var pc = a.pct && /(\d+(?:[.,]\d+)?)\s*MG\s*\/\s*ML/i.exec(apres);
      if (pc && d.porVol && parseFloat(pc[1].replace(',', '.')) / 10 <= a.pct) return { reg: alvo, ad: a, estado: 'aplica', motivo: txt + ' Apresentação lida: ' + apres + '. Em solução, vale o limite de concentração de 2,5%.' };
      if (!d.v.length || d.porVol) { out = { reg: base, alt: alvo, ad: a, estado: 'depende', motivo: txt + ' A apresentação lida (' + apres + ') é em concentração: confira a quantidade por unidade posológica.' }; continue; }
      var max = Math.max.apply(null, d.v), min = Math.min.apply(null, d.v);
      var companheiro = prod && COMPANHEIROS.test(norm(prod.s));
      if (max <= a.mg || (d.v.length > 1 && min <= a.mg && companheiro)) return { reg: alvo, ad: a, estado: 'aplica', motivo: txt + ' Apresentação lida: ' + apres + (d.v.length > 1 ? '. Na associação, confira na embalagem a dose da substância controlada.' : '.') };
      if (min > a.mg) { out = { reg: base, ad: a, estado: 'acima', motivo: 'A dose da apresentação lida (' + apres + ') passa do limite do adendo ' + a.ad + ' da Lista ' + a.l + ' (' + a.cond + '). Vale o receituário da lista.' }; continue; }
      out = { reg: base, alt: alvo, ad: a, estado: 'depende', motivo: txt + ' Confira a dose da substância controlada na apresentação lida (' + apres + ').' };
    }
    return out;
  }
  window.SOS_ENQ = { enquadrar: enquadrar, dosesMg: dosesMg };
  var PESO = { proibido: 9, NRA: 8, NRT: 7, NRC3: 7, NRB2: 6, NRB: 5, NRE: 5, RCE: 3, RS: 1, FORA: 0 };
  function peso(reg) { return reg.proibido ? 9 : (PESO[reg.sigla] || 0); }
  function linha(dl, rot, val) { if (!val) return; dl.appendChild(el('dt', null, rot)); dl.appendChild(el('dd', null, val)); }
  var ICONE_CAT = { 'Genérico': 'generico_icon', 'Novo': 'new_icon', 'Similar': 'similar_icon', 'Biológico': 'bio_icon', 'Específico': 'espe_icon' };
  function iconeCat(c) { var f = ICONE_CAT[c]; if (!f) return null; var i = el('img'); i.src = 'assets/img/' + f + '.png'; i.alt = c; i.title = c; return i; }
  function card(cor, icone) {
    var c = el('section', 'card'), st = el('div', 'stripe'); st.style.background = cor;
    if (icone) { var im = el('img'); im.src = 'assets/img/' + icone + '.png'; im.alt = ''; st.appendChild(im); }
    var b = el('div', 'card-body'); c.appendChild(st); c.appendChild(b); return { c: c, b: b };
  }

  function blocoReceita(bloco, reg, rot) {
    var rc = el('div', 'receita'), sw = el('span', 'swatch'); sw.style.background = reg.cor; rc.appendChild(sw);
    var rt = el('div'); rt.appendChild(el('p', 'kicker', rot));
    rt.appendChild(el('h3', null, reg.tipo)); rt.appendChild(el('p', 'muted', (reg.sigla === 'FORA' ? '' : 'Cor: ') + reg.corNome + (reg.retem ? ' · retida na farmácia' : ''))); rc.appendChild(rt); bloco.appendChild(rc);
    var dl = el('dl', 'regras');
    linha(dl, 'Validade', reg.validade); linha(dl, 'Onde vale', reg.abrangencia); linha(dl, 'Quantidade máxima', reg.quantidade); linha(dl, 'Substâncias por receita', reg.substancias);
    bloco.appendChild(dl);
  }

  function mostrarSubst(ids, prod, apres) {
    var r = $('res'); r.textContent = ''; r.hidden = false;
    if (prod) {
      var pc = card('#c9ccd1', null), ph = el('div', 'prod-hd'), ic = iconeCat(prod.c); if (ic) ph.appendChild(ic);
      var pt = el('div'); pt.appendChild(el('p', 'kicker', 'Medicamento registrado na Anvisa' + (prod.c ? ' · ' + prod.c : '')));
      pt.appendChild(el('h2', null, prod.p)); if (apres) pt.appendChild(el('p', null, 'Apresentação: ' + apres));
      pt.appendChild(el('p', 'muted', prod.s + (prod.e ? ' · ' + prod.e : '') + (prod.r ? ' · registro ' + prod.r : '')));
      ph.appendChild(pt); pc.b.appendChild(ph); r.appendChild(pc.c);
    }
    ids.forEach(function (i) {
      var s = LS.subs[i], enq = enquadrar(s, prod, apres), reg = enq.reg;
      var ads = adendosDa(s.l, s), tratados = RG.adendos.filter(function (a) { return a.l === s.l; }).map(function (a) { return a.ad; });
      var rel = ads.filter(function (x) { return x.hit && tratados.indexOf(x.a.n) < 0 && !RG.avisos.some(function (v) { return v.l === s.l && v.ad === x.a.n; }); });
      var avisos = RG.avisos.filter(function (v) { return v.l === s.l && v.s.some(function (k) { return s.k.indexOf(k) >= 0; }); });
      var k = card(reg.proibido ? '#303030' : (reg.retem ? reg.cor : '#f1f2f4'), reg.proibido ? 'receituario_alerta' : ((rel.length || enq.estado === 'depende') ? 'receituario_alerta' : (reg.retem ? 'receituario_obrigatorio' : 'receituario_outros')));
      k.c.dataset.sigla = reg.sigla || 'X'; k.c.dataset.estado = enq.estado;
      if (reg.cor === '#ffffff') k.c.querySelector('.stripe').style.background = '#e9ebee';
      var bloco = k.b, h = el('header', 'subst-hd');
      h.appendChild(el('span', 'chip grande l-' + s.l.charAt(0), 'Lista ' + s.l));
      var tt = el('div'); tt.appendChild(el('h2', null, s.n)); tt.appendChild(el('p', 'muted', RG.nomes[s.l] + (s.a.length ? ' · também: ' + s.a.slice(0, 3).join('; ') : '')));
      h.appendChild(tt); bloco.appendChild(h);
      if (reg.proibido) {
        var pb = el('div', 'proibido'); pb.appendChild(el('strong', null, reg.tipo)); pb.appendChild(el('p', null, reg.proibido)); bloco.appendChild(pb);
      } else {
        var dep = enq.estado === 'depende' && enq.alt;
        if (dep) blocoReceita(bloco, enq.alt, 'Quando se enquadra: ' + (enq.ad.cond || ''));
        blocoReceita(bloco, reg, dep ? 'Fora dessa condição' : (reg.retem ? 'Receituário exigido · retido na farmácia' : 'Receituário exigido') + (enq.estado === 'aplica' ? ' · por adendo' : ''));
        (reg.extras || []).forEach(function (t) { bloco.appendChild(el('p', 'extra', t)); });
      }
      if (enq.estado === 'aplica' || enq.estado === 'acima') { var ea = el('div', 'enq ' + enq.estado); ea.appendChild(el('strong', null, enq.estado === 'aplica' ? 'Enquadramento pela apresentação' : 'Fora do adendo')); ea.appendChild(el('p', null, enq.motivo)); bloco.insertBefore(ea, bloco.querySelector('.receita')); }
      if (enq.estado === 'depende') {
        var ed = el('div', 'alerta'); ed.appendChild(el('strong', null, 'O receituário depende da apresentação'));
        ed.appendChild(el('p', null, enq.motivo));
ed.appendChild(el('p', null, 'Confira a dose e a forma na embalagem ou leia o código de barras. ' + (enq.alt.retem ? 'O medicamento enquadrado no adendo traz na rotulagem "venda sob prescrição médica - só pode ser vendido com retenção da receita".' : '')));
        bloco.insertBefore(ed, bloco.querySelector('.receita'));
      }
      avisos.forEach(function (v) { bloco.appendChild(el('p', 'extra aviso', v.t)); });
      if (rel.length) {
        var av = el('div', 'alerta');
        av.appendChild(el('strong', null, 'Atenção: ' + (rel.length === 1 ? 'há um adendo' : 'há adendos') + ' da Lista ' + s.l + ' que cita' + (rel.length === 1 ? '' : 'm') + ' esta substância e pode' + (rel.length === 1 ? '' : 'm') + ' mudar o receituário conforme a concentração ou a forma farmacêutica.' + (apres ? ' Compare com a apresentação lida: ' + apres + '.' : '')));
        rel.forEach(function (x) { av.appendChild(el('p', null, 'Adendo ' + x.a.n + ') ' + x.a.t)); });
        bloco.appendChild(av);
      }
      if (reg.check) {
        var ck = el('details', 'check'); ck.open = true; ck.appendChild(el('summary', null, 'Checklist de dispensação'));
        reg.check.forEach(function (t, j) { var lab = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.id = 'ck' + i + '_' + j; lab.appendChild(cb); lab.appendChild(el('span', null, t)); ck.appendChild(lab); });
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
          var ul = el('ul'); ps.slice(0, 250).forEach(function (p) { var li = el('li'), ic2 = iconeCat(p.c); if (ic2) li.appendChild(ic2); var sp = el('span'); sp.appendChild(el('strong', null, p.p)); sp.appendChild(document.createTextNode(' · ' + p.s)); li.appendChild(sp); ul.appendChild(li); });
          dp.appendChild(ul); bloco.appendChild(dp);
        }
      }
      bloco.appendChild(el('p', 'base', 'Base legal: ' + reg.base + '. Listas: ' + LS.fonte.norma + '.'));
      r.appendChild(k.c);
    });
    if (prod && ids.length > 1) {
      var piores = ids.map(function (i) { return enquadrar(LS.subs[i], prod, apres).reg; }).sort(function (a, b) { return peso(b) - peso(a); });
      var resumo = el('p', 'resumo'); resumo.appendChild(el('strong', null, 'Para este medicamento: ')); resumo.appendChild(document.createTextNode(piores[0].tipo + ' (vale a exigência mais restritiva entre as substâncias).'));
      r.firstChild.querySelector('.card-body').appendChild(resumo);
    }
    if (window.lcEvento) lcEvento('sos344-consulta-produto', 'SOS344: consulta de produto');
    if (window.SOS_MISSAO) window.SOS_MISSAO.iniciar(r);
    r.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  /* Código de barras (EAN) */
  function carregarScript(src) { return new Promise(function (ok, erro) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s); }); }
  var eanPronto = null;
  function carregarEan() { if (!eanPronto) eanPronto = window.SOS_EAN ? Promise.resolve() : carregarScript('assets/js/ean.js?v=__BUILD__'); return eanPronto; }
  function buscarEan(cod) {
    cod = String(cod).replace(/\D/g, '');
    return carregarEan().then(function () {
      $('fonteEan').textContent = 'tabela de ' + window.SOS_EAN.data.split('-').reverse().join('/');
      var x = window.SOS_EAN.e[cod] || window.SOS_EAN.e[cod.replace(/^0+/, '')];
      history.replaceState(null, '', '#ean=' + cod);
      if (!x) { semResultado('O código ' + cod + ' não está entre os medicamentos controlados da lista de preços da CMED. Isso não significa que o medicamento não seja controlado: o código pode ser novo ou não constar na tabela. Tente também buscar pelo nome ou pelo princípio ativo.'); return false; }
      var prod = x[0] >= 0 ? PR.p[x[0]] : { p: x[1], s: x[4], i: x[3], c: '', e: '', r: '' };
      q.value = prod.p; mostrarSubst(prod.i, prod, x[2]); return true;
    });
  }

  var dlg = $('scanner'), video = $('scVideo'), fluxo = null, lendo = false;
  function pararCamera() { lendo = false; if (fluxo) { fluxo.getTracks().forEach(function (t) { t.stop(); }); fluxo = null; } video.srcObject = null; }
  function fecharScanner() { pararCamera(); if (dlg.open) dlg.close(); }
  function detectorPronto() {
    if ('BarcodeDetector' in window) {
      return window.BarcodeDetector.getSupportedFormats().then(function (f) { if (f.indexOf('ean_13') >= 0) return new window.BarcodeDetector({ formats: ['ean_13', 'ean_8'] }); throw 0; });
    }
    return carregarScript('assets/vendor/barcode-detector/barcode-detector.js').then(function () {
      var api = window.BarcodeDetectionAPI;
      api.setZXingModuleOverrides({ locateFile: function (p) { return new URL('assets/vendor/barcode-detector/' + p, location.href).href; } });
      return new api.BarcodeDetector({ formats: ['ean_13', 'ean_8'] });
    });
  }
  $('btCam').addEventListener('click', function () {
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    $('scStatus').textContent = 'Abrindo a câmera…'; carregarEan();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $('scStatus').textContent = 'Este navegador não dá acesso à câmera. Digite os números do código abaixo.'; return; }
    Promise.all([navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }), detectorPronto()]).then(function (res) {
      fluxo = res[0]; var det = res[1]; video.srcObject = fluxo; return video.play().then(function () {
        lendo = true; $('scStatus').textContent = 'Aponte a câmera para o código de barras da embalagem.';
        (function loop() {
          if (!lendo) return;
          det.detect(video).then(function (cods) {
            var c = (cods || []).map(function (x) { return x.rawValue; }).filter(function (v) { return /^\d{8,14}$/.test(v); })[0];
            if (c) { if (navigator.vibrate) navigator.vibrate(60); fecharScanner(); buscarEan(c); } else setTimeout(loop, 180);
          }).catch(function () { setTimeout(loop, 400); });
        })();
      });
    }).catch(function (e) {
      $('scStatus').textContent = (e && e.name === 'NotAllowedError') ? 'Sem permissão para usar a câmera. Libere o acesso no navegador ou digite os números do código abaixo.' : 'Não foi possível ler pela câmera neste aparelho. Digite os números do código abaixo.';
    });
  });
  $('scFechar').addEventListener('click', fecharScanner);
  dlg.addEventListener('close', pararCamera);
  $('scForm').addEventListener('submit', function (e) { e.preventDefault(); var v = $('scEan').value.replace(/\D/g, ''); if (v.length < 8) { $('scStatus').textContent = 'O código tem 8 ou 13 números.'; return; } fecharScanner(); buscarEan(v); });

  /* A tabela das listas já vem pronta no HTML (tools/conteudo.py), para ser lida também sem JavaScript. */

  /* Copiar referência */
  $('btCitar').addEventListener('click', function () {
    var M = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'], d = new Date();
    var txt = $('citacao').textContent.trim() + ' Acesso em: ' + d.getDate() + ' ' + M[d.getMonth()] + ' ' + d.getFullYear() + '.';
    var ok = function () { $('citado').textContent = 'Copiado ✓'; setTimeout(function () { $('citado').textContent = ''; }, 2200); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function () { });
  });

  /* Link direto: #s=Clonazepam ou #p=Rivotril */
  var me = /^#ean=(\d{8,14})$/.exec(location.hash); if (me) buscarEan(me[1]);
  var m = /^#([spr])=(.+)$/.exec(location.hash);
  if (m) {
    var alvo = norm(decodeURIComponent(m[2]));
    var x = idx.filter(function (y) { return y.tipo === m[1] && norm(y.txt) === alvo; })[0] || idx.filter(function (y) { return y.tipo === m[1] && y.k.split(' | ').indexOf(alvo) >= 0; })[0];
    if (x) { q.value = x.txt; abrir(x); }
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
  }
})();

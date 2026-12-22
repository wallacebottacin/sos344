/* SOS344 · gamificação: missão de dispensação e modo treino.
 * Copyright (C) 2022-2026 Wallace Entringer Bottacin e colaboradores. GPL-3.0-or-later.
 * Os casos do treino são fictícios. O progresso fica só neste aparelho (localStorage).
 */
(function () {
  'use strict';
  var LS = window.SOS_LISTAS, RG = window.SOS_REGRAS, ENQ = window.SOS_ENQ;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function norm(s) { return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function sorteia(a) { return a[Math.floor(Math.random() * a.length)]; }
  function embaralha(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Estado salvo no aparelho */
  var CHAVE = 'sos344_jogo_v1';
  var E = { pts: 0, casos: 0, acertos: 0, seq: 0, melhor: 0, missoes: 0, adendos: 0, conq: [], som: true };
  try { var salvo = JSON.parse(localStorage.getItem(CHAVE) || 'null'); if (salvo) for (var k in salvo) E[k] = salvo[k]; } catch (e) { }
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch (e) { } }

  var NIVEIS = [[0, 'Estagiário'], [100, 'Farmacêutico júnior'], [250, 'Farmacêutico pleno'], [500, 'Farmacêutico sênior'], [900, 'Responsável técnico'], [1500, 'Referência em controlados']];
  function nivel(p) { var n = 0; NIVEIS.forEach(function (x, i) { if (p >= x[0]) n = i; }); return n; }
  var CONQ = {
    primeira: ['🎯', 'Primeiro acerto', 'Acertou o primeiro caso do treino.'],
    seq5: ['🔥', 'Cinco seguidas', 'Acertou 5 casos em sequência.'],
    seq10: ['🏆', 'Dez seguidas', 'Acertou 10 casos em sequência.'],
    adendos: ['🔎', 'Olho nos adendos', 'Acertou 3 casos em que um adendo muda o receituário.'],
    prazo: ['⏳', 'Olho no prazo', 'Barrou uma receita vencida.'],
    uf: ['🗺️', 'Sem fronteiras', 'Liberou corretamente uma receita de outra unidade da federação.'],
    termo: ['📝', 'Termo em dia', 'Percebeu a falta de um termo obrigatório.'],
    missao: ['✅', 'Primeira missão', 'Concluiu a primeira missão de dispensação.'],
    missao10: ['🥇', 'Dez missões', 'Concluiu 10 missões de dispensação.'],
    nivel3: ['⭐', 'Farmacêutico pleno', 'Chegou ao nível Farmacêutico pleno.']
  };

  /* Som e vibração */
  var ac = null;
  function tom(freqs, dur) {
    if (!E.som) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * dur;
        o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
      });
    } catch (e) { }
  }
  function vibra(p) { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) { } }
  var SOM = { passo: function () { tom([880], 0.07); vibra(12); }, certo: function () { tom([660, 880], 0.1); vibra(30); }, errado: function () { tom([300, 220], 0.14); vibra([60, 40, 60]); }, vitoria: function () { tom([523, 659, 784, 1047], 0.11); vibra([40, 30, 40, 30, 120]); } };

  /* Placar no cabeçalho */
  var hud = el('button', 'hud'); hud.type = 'button'; hud.id = 'hud'; hud.title = 'Abrir o modo treino';
  var hudPts = el('strong'), hudNv = el('span'); hud.appendChild(el('span', 'hud-i', '⭐')); hud.appendChild(hudPts); hud.appendChild(hudNv);
  var nav = document.querySelector('.hd nav'); nav.parentNode.insertBefore(hud, nav);
  hud.addEventListener('click', function () { abrirTreino(); });
  function atualizaHud() { hudPts.textContent = String(E.pts); hudNv.textContent = NIVEIS[nivel(E.pts)][1]; }
  atualizaHud();

  var toasts = el('div', 'toasts'); toasts.setAttribute('role', 'status'); toasts.setAttribute('aria-live', 'polite'); document.body.appendChild(toasts);
  function toast(icone, tit, txt) {
    var t = el('div', 'toast'); t.appendChild(el('span', 'toast-i', icone)); var d = el('div'); d.appendChild(el('strong', null, tit)); if (txt) d.appendChild(el('p', null, txt)); t.appendChild(d);
    toasts.appendChild(t); setTimeout(function () { t.classList.add('sai'); setTimeout(function () { t.remove(); }, 400); }, 3600);
  }
  function ganha(p, onde) {
    var antes = nivel(E.pts); E.pts += p; salvar(); atualizaHud();
    hud.classList.remove('pulse'); void hud.offsetWidth; hud.classList.add('pulse');
    if (onde && !calmo) { var f = el('span', 'flutua', '+' + p); onde.appendChild(f); setTimeout(function () { f.remove(); }, 900); }
    var depois = nivel(E.pts);
    if (depois > antes) { SOM.vitoria(); toast('🎉', 'Novo nível: ' + NIVEIS[depois][1], 'Você chegou a ' + NIVEIS[depois][0] + ' pontos.'); if (depois >= 2) conquista('nivel3'); }
  }
  function conquista(id) {
    if (E.conq.indexOf(id) >= 0) return; E.conq.push(id); salvar();
    var c = CONQ[id]; toast(c[0], 'Conquista: ' + c[1], c[2]); desenhaConquistas();
  }

  /* Missão de dispensação: o checklist vira uma missão com pontos */
  function iniciarMissao(raiz) {
    Array.prototype.forEach.call(raiz.querySelectorAll('details.check'), function (ck) {
      var cbs = ck.querySelectorAll('input[type=checkbox]'); if (!cbs.length || ck.dataset.missao) return; ck.dataset.missao = '1';
      var box = el('div', 'missao'), topo = el('div', 'missao-topo');
      topo.appendChild(el('strong', null, '🎯 Missão de dispensação'));
      var cont = el('span', 'missao-pts', '0 de ' + cbs.length + ' etapas'); topo.appendChild(cont); box.appendChild(topo);
      var barra = el('div', 'barra'), enche = el('span'); barra.appendChild(enche); barra.setAttribute('role', 'progressbar'); barra.setAttribute('aria-label', 'Itens conferidos na missão'); barra.setAttribute('aria-valuemin', '0'); barra.setAttribute('aria-valuemax', String(cbs.length)); barra.setAttribute('aria-valuenow', '0'); box.appendChild(barra);
      box.appendChild(el('p', 'muted', 'Confira cada item na prescrição real e marque. Cada etapa vale 5 pontos; a missão completa vale mais 25.'));
      var fim = el('div', 'missao-fim'); fim.hidden = true;
      var acoes = el('div', 'missao-acoes'), bloq = el('button', 'btn small perigo', 'Algo não confere'); bloq.type = 'button'; acoes.appendChild(bloq);
      ck.insertBefore(box, ck.children[1]); ck.appendChild(acoes); ck.appendChild(fim);
      var ganhos = {}, encerrada = false;
      function feito() { var n = 0; Array.prototype.forEach.call(cbs, function (c) { if (c.checked) n++; }); return n; }
      Array.prototype.forEach.call(cbs, function (c, j) {
        c.addEventListener('change', function () {
          if (encerrada) return;
          var n = feito(); enche.style.width = (100 * n / cbs.length) + '%'; barra.setAttribute('aria-valuenow', String(n)); cont.textContent = n + ' de ' + cbs.length + ' etapas';
          if (c.checked) { SOM.passo(); if (!ganhos[j]) { ganhos[j] = 1; ganha(5, c.parentNode); } }
          if (n === cbs.length) {
            encerrada = true; E.missoes++; salvar(); SOM.vitoria(); ganha(25, box);
            fim.className = 'missao-fim ok'; fim.textContent = ''; fim.appendChild(el('strong', null, '✅ Dispensação liberada'));
            fim.appendChild(el('p', null, 'Todos os requisitos conferidos. Registre a dispensação e oriente o paciente sobre o uso.')); fim.hidden = false; acoes.hidden = true;
            if (!calmo) { ck.classList.add('festa'); setTimeout(function () { ck.classList.remove('festa'); }, 1200); }
            if (window.lcEvento) lcEvento('sos344-missao-concluida', 'SOS344: missão de dispensação concluída');
            conquista('missao'); if (E.missoes >= 10) conquista('missao10');
          }
        });
      });
      bloq.addEventListener('click', function () {
        encerrada = true; SOM.errado(); acoes.hidden = true;
        fim.className = 'missao-fim bloq'; fim.textContent = ''; fim.appendChild(el('strong', null, '⛔ Dispensação bloqueada'));
        fim.appendChild(el('p', null, 'Não dispense. Explique ao paciente qual requisito falta e oriente-o a voltar ao prescritor para corrigir ou emitir nova prescrição. Se houver suspeita de falsificação, retenha o documento e comunique a autoridade sanitária.'));
        fim.hidden = false;
      });
    });
  }
  window.SOS_MISSAO = { iniciar: iniciarMissao };
  iniciarMissao(document.getElementById('res'));

  /* Modo treino */
  var POOL = [
    { s: 'clonazepam', m: 'Clonazepam 2 mg', f: 'comprimido', ap: '2 MG COM', un: 'comprimidos' },
    { s: 'alprazolam', m: 'Alprazolam 1 mg', f: 'comprimido', ap: '1 MG COM', un: 'comprimidos' },
    { s: 'diazepam', m: 'Diazepam 10 mg', f: 'comprimido', ap: '10 MG COM', un: 'comprimidos' },
    { s: 'zolpidem', m: 'Hemitartarato de zolpidem 10 mg', f: 'comprimido revestido', ap: '10 MG COM REV', un: 'comprimidos' },
    { s: 'metilfenidato', m: 'Cloridrato de metilfenidato 10 mg', f: 'comprimido', ap: '10 MG COM', un: 'comprimidos' },
    { s: 'lisdexanfetamina', m: 'Dimesilato de lisdexanfetamina 50 mg', f: 'cápsula', ap: '50 MG CAP', un: 'cápsulas' },
    { s: 'morfina', m: 'Sulfato de morfina 10 mg', f: 'comprimido', ap: '10 MG COM', un: 'comprimidos' },
    { s: 'metadona', m: 'Cloridrato de metadona 10 mg', f: 'comprimido', ap: '10 MG COM', un: 'comprimidos' },
    { s: 'oxicodona', m: 'Cloridrato de oxicodona 20 mg', f: 'comprimido de liberação prolongada', ap: '20 MG COM REV LIB PROL', un: 'comprimidos' },
    { s: 'oxicodona', m: 'Cloridrato de oxicodona 80 mg', f: 'comprimido de liberação prolongada', ap: '80 MG COM REV LIB PROL', un: 'comprimidos' },
    { s: 'tramadol', m: 'Cloridrato de tramadol 50 mg', f: 'cápsula', ap: '50 MG CAP', un: 'cápsulas' },
    { s: 'codeina', m: 'Paracetamol 500 mg + fosfato de codeína 30 mg', f: 'comprimido', ap: '500 MG + 30 MG COM', comp: 'paracetamol', un: 'comprimidos' },
    { s: 'buprenorfina', m: 'Buprenorfina 10 mcg/h', f: 'adesivo transdérmico', ap: '10 MCG/H ADES TRANSD', un: 'adesivos', dur: 7 },
    { s: 'fentanila', m: 'Fentanila 25 mcg/h', f: 'adesivo transdérmico', ap: '25 MCG/H ADES TRANSD', un: 'adesivos', dur: 3 },
    { s: 'fenobarbital', m: 'Fenobarbital 100 mg', f: 'comprimido', ap: '100 MG COM', un: 'comprimidos', anticonv: true },
    { s: 'perampanel', m: 'Perampanel 4 mg', f: 'comprimido revestido', ap: '4 MG COM REV', un: 'comprimidos', anticonv: true },
    { s: 'sertralina', m: 'Cloridrato de sertralina 50 mg', f: 'comprimido', ap: '50 MG COM', un: 'comprimidos' },
    { s: 'fluoxetina', m: 'Cloridrato de fluoxetina 20 mg', f: 'cápsula', ap: '20 MG CAP', un: 'cápsulas' },
    { s: 'quetiapina', m: 'Fumarato de quetiapina 25 mg', f: 'comprimido', ap: '25 MG COM', un: 'comprimidos' },
    { s: 'carbamazepina', m: 'Carbamazepina 200 mg', f: 'comprimido', ap: '200 MG COM', un: 'comprimidos', anticonv: true },
    { s: 'isotretinoina', m: 'Isotretinoína 20 mg', f: 'cápsula mole', ap: '20 MG CAP MOLE', un: 'cápsulas', termo: 'Termo de Consentimento Pós-Informação' },
    { s: 'talidomida', m: 'Talidomida 100 mg', f: 'comprimido', ap: '100 MG COM', un: 'comprimidos', termo: 'Termo de Responsabilidade/Esclarecimento' },
    { s: 'lenalidomida', m: 'Lenalidomida 10 mg', f: 'cápsula', ap: '10 MG CAP', un: 'cápsulas', termo: 'Termo de Responsabilidade e Esclarecimento' },
    { s: 'sibutramina', m: 'Cloridrato de sibutramina 15 mg', f: 'cápsula', ap: '15 MG CAP', un: 'cápsulas', termo: 'Termo de Responsabilidade do Prescritor', ddr: 15 },
    { s: 'anfepramona', m: 'Cloridrato de anfepramona 75 mg', f: 'comprimido de liberação prolongada', ap: '75 MG COM LIB PROL', un: 'comprimidos', termo: 'Termo de Responsabilidade do Prescritor', ddr: 120 },
    { s: 'testosterona', m: 'Cipionato de testosterona 200 mg/2 mL', f: 'solução injetável', ap: '100 MG/ML SOL INJ X 2 ML', un: 'ampolas', dur: 14 },
    { s: 'loperamida', m: 'Cloridrato de loperamida 2 mg', f: 'comprimido', ap: '2 MG COM', un: 'comprimidos' },
    { s: 'carisoprodol', m: 'Carisoprodol 125 mg + diclofenaco 50 mg + paracetamol 300 mg + cafeína 30 mg', f: 'comprimido', ap: '125 MG + 50 MG + 300 MG + 30 MG COM', comp: 'diclofenaco paracetamol cafeina', un: 'comprimidos' }
  ];
  var ROT = { NRA: 'Notificação de Receita "A" (amarela)', NRB: 'Notificação de Receita "B" (azul)', NRB2: 'Notificação de Receita "B2" (azul)', NRE: 'Notificação de Receita Especial de retinoides (branca)', NRT: 'Notificação de Receita de Talidomida (branca)', NRC3: 'Notificação de Receita da Lista C3 (branca)', RCE: 'Receita de Controle Especial (2 vias)', RS: 'Receita sem retenção' };
  var COR = { NRA: '#fffe7c', NRB: '#c2e8f9', NRB2: '#c2e8f9', NRE: '#ffffff', NRT: '#ffffff', NRC3: '#ffffff', RCE: '#ffffff', RS: '#ffffff' };
  var PRAZO = { NRA: 30, NRB: 30, NRB2: 30, NRE: 30, NRT: 20, NRC3: 20, RCE: 30 };
  var UFS = ['PE', 'PB', 'RN', 'AL', 'BA', 'CE', 'SP', 'RJ', 'MG', 'PR', 'RS', 'DF', 'AM', 'PA'];
  var PAC = ['Maria das Dores Silva', 'José Carlos Pereira', 'Ana Beatriz Lima', 'Francisco Alves', 'Luíza Fernandes', 'Antônio Ribeiro', 'Joana Matos', 'Pedro Henrique Souza', 'Raimunda Costa', 'Severino Araújo'];
  var PAC_M = ['José Carlos Pereira', 'Francisco Alves', 'Antônio Ribeiro', 'Pedro Henrique Souza', 'Severino Araújo'];
  var MED = ['Dra. Helena Duarte', 'Dr. Ricardo Moura', 'Dra. Camila Rocha', 'Dr. Paulo Nogueira', 'Dra. Fernanda Lins'];

  function subPor(chave) { for (var i = 0; i < LS.subs.length; i++) if (LS.subs[i].k.indexOf(chave) >= 0 && 'ABC'.indexOf(LS.subs[i].l.charAt(0)) >= 0) return i; return -1; }
  function limiteDias(reg, item) {
    if (reg.sigla === 'NRB2') return item.s === 'sibutramina' ? 60 : 30;
    if (reg.sigla === 'NRB' || (reg.sigla === 'RCE' && LS.subs[item.idx].l !== 'A1' && LS.subs[item.idx].l !== 'A2')) return item.anticonv && reg.sigla === 'RCE' ? 180 : 60;
    if (reg.sigla === 'RCE') return 60;
    return 30;
  }
  function gerarCaso() {
    var item = sorteia(POOL); item.idx = subPor(item.s);
    var s = LS.subs[item.idx], prod = { p: item.m, s: (item.comp ? item.comp + ' ' : '') + s.n.toLowerCase(), i: [item.idx] };
    var enq = ENQ.enquadrar(s, prod, item.ap), reg = enq.reg, sig = reg.sigla;
    var caso = { item: item, s: s, reg: reg, enq: enq, sig: sig, uf: 'PE', ufEmit: 'PE', dias: 1 + Math.floor(Math.random() * 6), cpf: true, termo: !!item.termo, doc: sig, defeito: null };
    var dur = item.dur || 1, porDia = (item.ddr || item.dur) ? 1 : (Math.random() < 0.5 ? 1 : 2), lim = limiteDias(reg, item);
    caso.porDia = porDia; caso.duracao = Math.min(lim, sorteia([20, 30, 30, 60].filter(function (d) { return d <= lim; })));
    var defeitos = sig === 'RS' ? [] : ['vencida', 'cpf', 'quantidade'];
    if (sig !== 'RCE') defeitos.push('documento');
    if (item.termo) defeitos.push('termo');
    if (item.ddr) defeitos.push('dose');
    if (item.anticonv && sig === 'RCE') defeitos = defeitos.filter(function (d) { return d !== 'quantidade'; });
    var r = Math.random();
    if (defeitos.length && r < 0.55) caso.defeito = sorteia(defeitos);
    else if (sig !== 'RS' && r < 0.8) { caso.ufEmit = sorteia(UFS.filter(function (u) { return u !== 'PE'; })); caso.outraUf = true; }
    var prazo = PRAZO[sig] || 30;
    if (caso.defeito === 'vencida') caso.dias = prazo + 1 + Math.floor(Math.random() * 8);
    else caso.dias = Math.min(caso.dias, prazo - 1);
    if (caso.defeito === 'cpf') caso.cpf = false;
    if (caso.defeito === 'termo') caso.termo = false;
    if (caso.defeito === 'quantidade') caso.duracao = lim + sorteia([30, 60]);
    if (caso.defeito === 'documento') caso.doc = sig === 'NRA' ? sorteia(['RCE', 'NRB']) : 'RCE';
    if (caso.defeito === 'dose') caso.porDia = 2;
    caso.qtd = Math.ceil(caso.duracao * caso.porDia / dur);
    caso.pac = sorteia(item.termo && /talidomida|lenalidomida/.test(item.s) ? PAC_M : PAC); caso.med = sorteia(MED); caso.crm = 'CRM-' + caso.ufEmit + ' ' + (10000 + Math.floor(Math.random() * 89999));
    return caso;
  }
  function explicar(c) {
    var t = [], reg = c.reg;
    t.push('Receituário exigido: ' + reg.tipo + '. ' + (c.enq.estado === 'aplica' ? c.enq.motivo : 'Lista ' + c.s.l + ' da Portaria 344/98.'));
    if (c.sig === 'RS') { t.push('Não há retenção da receita nem prazo especial da Portaria 344: basta uma receita válida.'); return t; }
    t.push('Validade: ' + reg.validade + '. Esta foi emitida há ' + c.dias + ' dia' + (c.dias > 1 ? 's' : '') + (c.defeito === 'vencida' ? ': está vencida.' : ': está no prazo.'));
    if (c.outraUf) t.push('Emitida em ' + c.ufEmit + ' e apresentada em PE: vale, porque este receituário tem validade em todo o território nacional.');
    if (c.defeito === 'documento') t.push('O documento apresentado (' + ROT[c.doc] + ') não serve: a dispensação exige ' + reg.tipo + '.');
    if (c.defeito === 'cpf') t.push('Falta o CPF do paciente (ou passaporte, se estrangeiro), exigido desde a RDC nº 1.000/2025.');
    if (c.defeito === 'quantidade') t.push('A quantidade cobre ' + c.duracao + ' dias, acima do limite (' + reg.quantidade + ') e sem justificativa do prescritor.');
    if (c.defeito === 'termo') t.push('Falta o ' + c.item.termo + ', obrigatório para este medicamento.');
    if (c.defeito === 'dose') t.push('A posologia dá ' + (c.porDia * parseInt(c.item.m.replace(/\D+/g, ' ').trim().split(' ')[0], 10)) + ' mg/dia, acima da dose diária recomendada de ' + c.item.ddr + ' mg/dia (RDC nº 50/2014, art. 3º).');
    if (!c.defeito) t.push('Os demais requisitos estão presentes: a dispensação pode ser feita.');
    t.push('Base: ' + reg.base + '.');
    return t;
  }

  var sec = el('section', 'treino'); sec.id = 'treino'; sec.hidden = true; sec.setAttribute('aria-labelledby', 'trTit');
  document.getElementById('main').appendChild(sec);
  var placar, area, conqBox;
  function montar() {
    sec.textContent = '';
    var cab = el('div', 'tr-cab'); var h = el('h1', 'tr-h1', 'Modo treino'); h.id = 'trTit'; cab.appendChild(h);
    var sair = el('button', 'btn small', '← Voltar à busca'); sair.type = 'button'; sair.addEventListener('click', fecharTreino); cab.appendChild(sair); sec.appendChild(cab);
    sec.appendChild(el('p', 'muted', 'Prescrições fictícias. Diga qual receituário o medicamento exige e se a dispensação pode ser feita. Acertos em sequência valem bônus. O progresso fica só neste aparelho.'));
    placar = el('div', 'placar'); sec.appendChild(placar);
    area = el('div', 'tr-area'); sec.appendChild(area);
    var dc = el('details', 'conq'); dc.appendChild(el('summary', null, 'Conquistas')); conqBox = el('div', 'conq-grade'); dc.appendChild(conqBox); sec.appendChild(dc);
    var cfg = el('div', 'tr-cfg'), som = el('button', 'btn small'); som.type = 'button';
    function rotSom() { som.textContent = E.som ? '🔊 Som ligado' : '🔇 Som desligado'; som.setAttribute('aria-pressed', String(E.som)); }
    rotSom(); som.addEventListener('click', function () { E.som = !E.som; salvar(); rotSom(); });
    var zera = el('button', 'btn small', 'Zerar progresso'); zera.type = 'button';
    zera.addEventListener('click', function () { if (zera.dataset.conf) { E = { pts: 0, casos: 0, acertos: 0, seq: 0, melhor: 0, missoes: 0, adendos: 0, conq: [], som: E.som }; salvar(); atualizaHud(); desenhaPlacar(); desenhaConquistas(); zera.textContent = 'Zerar progresso'; delete zera.dataset.conf; } else { zera.dataset.conf = '1'; zera.textContent = 'Toque de novo para zerar'; } });
    cfg.appendChild(som); cfg.appendChild(zera); sec.appendChild(cfg);
    desenhaPlacar(); desenhaConquistas(); novoCaso();
  }
  function desenhaPlacar() {
    if (!placar) return; placar.textContent = '';
    var n = nivel(E.pts), prox = NIVEIS[n + 1];
    [['Pontos', E.pts], ['Nível', NIVEIS[n][1]], ['Sequência', E.seq + (E.seq >= 3 ? ' 🔥' : '')], ['Acertos', E.acertos + '/' + E.casos]].forEach(function (x) { var d = el('div'); d.appendChild(el('span', null, x[0])); d.appendChild(el('strong', null, String(x[1]))); placar.appendChild(d); });
    var b = el('div', 'barra nivel'), f = el('span'); b.appendChild(f); f.style.width = prox ? (100 * (E.pts - NIVEIS[n][0]) / (prox[0] - NIVEIS[n][0])) + '%' : '100%';
    b.title = prox ? 'Faltam ' + (prox[0] - E.pts) + ' pontos para ' + prox[1] : 'Nível máximo'; placar.appendChild(b);
  }
  function desenhaConquistas() {
    if (!conqBox) return; conqBox.textContent = '';
    Object.keys(CONQ).forEach(function (id) { var c = CONQ[id], tem = E.conq.indexOf(id) >= 0, d = el('div', 'conq-item' + (tem ? ' tem' : '')); d.appendChild(el('span', 'conq-i', tem ? c[0] : '🔒')); var t = el('div'); t.appendChild(el('strong', null, c[1])); t.appendChild(el('p', null, c[2])); d.appendChild(t); conqBox.appendChild(d); });
  }
  function dataBR(diasAtras) { var d = new Date(Date.now() - diasAtras * 864e5); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(); }
  function linhaP(dl, a, b, falta) { dl.appendChild(el('dt', null, a)); var dd = el('dd', falta ? 'falta' : null, b); dl.appendChild(dd); }
  function novoCaso() {
    var c = gerarCaso(); area.textContent = '';
    var papel = el('article', 'papel'); papel.style.setProperty('--cor', COR[c.doc] || '#fff'); papel.dataset.doc = c.doc;
    var faixa = el('div', 'papel-faixa', c.doc === 'RS' ? 'Receituário' : ROT[c.doc]); papel.appendChild(faixa);
    var dl = el('dl', 'papel-campos');
    linhaP(dl, 'Emitente', c.med + ' · ' + c.crm);
    linhaP(dl, 'Paciente', c.pac);
    linhaP(dl, 'CPF', c.cpf ? 'informado' : 'não informado', !c.cpf);
    linhaP(dl, 'Prescrição', c.item.m + ', ' + c.item.f);
    linhaP(dl, 'Quantidade', c.qtd + ' ' + c.item.un + ' (' + c.duracao + ' dias)');
    linhaP(dl, 'Posologia', c.item.dur ? 'trocar 1 a cada ' + c.item.dur + ' dias' : (c.porDia === 1 ? '1 ao dia' : '1 de 12 em 12 horas'));
    linhaP(dl, 'Emissão', dataBR(c.dias) + ' (há ' + c.dias + ' dia' + (c.dias > 1 ? 's' : '') + ') · ' + c.ufEmit);
    if (c.item.termo) linhaP(dl, 'Anexo', c.termo ? c.item.termo + ' assinado' : 'nenhum termo anexado', !c.termo);
    linhaP(dl, 'Dispensação', c.item.s === 'talidomida' ? 'unidade pública dispensadora credenciada, Recife, PE' : 'farmácia em Recife, PE');
    papel.appendChild(dl); area.appendChild(papel);

    var etapa1 = el('div', 'pergunta'); etapa1.appendChild(el('h3', null, '1. Qual receituário este medicamento exige?'));
    var corretas = c.sig, opcoes = embaralha([corretas].concat(embaralha(Object.keys(ROT).filter(function (x) { return x !== corretas; })).slice(0, 3)));
    var grade = el('div', 'opcoes'); etapa1.appendChild(grade); area.appendChild(etapa1);
    var r1 = null;
    opcoes.forEach(function (o, j) {
      var b = el('button', 'opcao'); b.type = 'button'; b.dataset.sigla = o; b.appendChild(el('span', 'tecla', String(j + 1))); b.appendChild(el('span', null, ROT[o]));
      b.addEventListener('click', function () {
        if (r1 !== null) return; r1 = o === corretas;
        Array.prototype.forEach.call(grade.children, function (x) { x.disabled = true; if (x.dataset.sigla === corretas) x.classList.add('certa'); else if (x === b) x.classList.add('errada'); });
        (r1 ? SOM.certo : SOM.errado)(); etapa2();
      });
      grade.appendChild(b);
    });
    function etapa2() {
      var p2 = el('div', 'pergunta'); p2.appendChild(el('h3', null, '2. Com o documento apresentado, a dispensação pode ser feita?'));
      var g2 = el('div', 'opcoes duas'); p2.appendChild(g2); area.appendChild(p2);
      [['sim', '✅ Liberar a dispensação'], ['nao', '⛔ Bloquear a dispensação']].forEach(function (o, j) {
        var b = el('button', 'opcao'); b.type = 'button'; b.dataset.v = o[0]; b.appendChild(el('span', 'tecla', String(j + 1))); b.appendChild(el('span', null, o[1]));
        b.addEventListener('click', function () {
          var certo2 = (o[0] === 'sim') === !c.defeito;
          Array.prototype.forEach.call(g2.children, function (x) { x.disabled = true; if ((x.dataset.v === 'sim') === !c.defeito) x.classList.add('certa'); else if (x === b) x.classList.add('errada'); });
          fechar(r1, certo2);
        });
        g2.appendChild(b);
      });
      if (!calmo) p2.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      var f = g2.querySelector('button'); if (f) f.focus({ preventScroll: true });
    }
    function fechar(a1, a2) {
      var ok = a1 && a2, pts = (a1 ? 10 : 0) + (a2 ? 10 : 0);
      E.casos++;
      if (ok) { E.acertos++; E.seq++; E.melhor = Math.max(E.melhor, E.seq); pts += 5 * Math.min(E.seq - 1, 5); SOM.vitoria(); } else { E.seq = 0; SOM.errado(); }
      salvar();
      var res = el('div', 'veredito ' + (ok ? 'ok' : 'erro'));
      res.appendChild(el('strong', null, ok ? (E.seq >= 3 ? 'Perfeito! ' + E.seq + ' seguidas 🔥' : 'Perfeito!') : (a1 || a2 ? 'Quase lá' : 'Não foi desta vez')));
      if (pts) ganha(pts, res);
      explicar(c).forEach(function (t) { res.appendChild(el('p', null, t)); });
      var prox = el('button', 'btn', 'Próximo caso →'); prox.type = 'button'; prox.addEventListener('click', novoCaso); res.appendChild(prox);
      if (window.lcEvento) lcEvento('sos344-treino-questao', 'SOS344: questão de treino respondida');
      area.appendChild(res); prox.focus({ preventScroll: true }); if (!calmo) res.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      if (ok) {
        conquista('primeira'); if (E.seq >= 5) conquista('seq5'); if (E.seq >= 10) conquista('seq10');
        if (c.enq.estado === 'aplica') { E.adendos++; salvar(); if (E.adendos >= 3) conquista('adendos'); }
        if (c.defeito === 'vencida') conquista('prazo');
        if (c.outraUf && !c.defeito) conquista('uf');
        if (c.defeito === 'termo') conquista('termo');
      }
      desenhaPlacar();
    }
    var t = area.querySelector('.opcao'); if (t && !sec.hidden) t.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', function (e) {
    if (sec.hidden || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test((e.target || {}).tagName)) return;
    var n = parseInt(e.key, 10); if (!(n >= 1 && n <= 4)) return;
    var grupos = area.querySelectorAll('.opcoes'), g = grupos[grupos.length - 1]; if (!g) return;
    var b = g.children[n - 1]; if (b && !b.disabled) { b.click(); e.preventDefault(); }
  });
  function abrirTreino() {
    document.body.classList.add('modo-treino'); sec.hidden = false;
    if (!sec.firstChild) montar(); else { desenhaPlacar(); desenhaConquistas(); }
    if (location.hash !== '#treino') history.pushState(null, '', '#treino');
    window.scrollTo(0, 0); var h = $('trTit'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  function fecharTreino() {
    document.body.classList.remove('modo-treino'); sec.hidden = true;
    if (location.hash === '#treino') history.pushState(null, '', location.pathname + location.search);
    $('q').focus();
  }
  window.addEventListener('popstate', function () { if (location.hash === '#treino') abrirTreino(); else if (!sec.hidden) { document.body.classList.remove('modo-treino'); sec.hidden = true; } });
  var bt = $('btTreino'); if (bt) bt.addEventListener('click', abrirTreino);
  if (location.hash === '#treino') abrirTreino();
  window.SOS_JOGO = { gerarCaso: gerarCaso, explicar: explicar, POOL: POOL, subPor: subPor, estado: function () { return E; } };
})();

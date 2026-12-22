"""Testes automatizados do SOS344 (navegador real, via Playwright).

Uso:  python tests/run_tests.py            (usa o Chromium do Playwright)
      CHROME=/caminho/chrome python tests/run_tests.py
Sai com código 1 se algum teste falhar.
"""
import functools, http.server, json, os, pathlib, re, socketserver, subprocess, sys, threading
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import comum

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(os.environ.get('PORT', '8796'))
results = []


def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(('127.0.0.1', PORT), functools.partial(Q, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def check(name, cond, info=''):
    results.append((name, bool(cond)))
    print(('  OK  ' if cond else 'FALHOU') + f'  {name}' + (f'  [{info}]' if info and not cond else ''))


# Páginas de leitura: existem, estão no sitemap, são legíveis sem JavaScript e seguem os dados do aplicativo
def _paginas_de_leitura():
    import pathlib, re as _re
    raiz = pathlib.Path(__file__).resolve().parent.parent; mapa = (raiz / 'sitemap.xml').read_text(encoding='utf-8')
    fluxo = next((raiz / '.github/workflows').glob('*.yml')).read_text(encoding='utf-8')
    for slug in ['receituarios', 'medicamentos', 'receita-eletronica-sncr']:
        h = (raiz / slug / 'index.html').read_text(encoding='utf-8')
        texto = _re.sub(r'<[^>]+>', ' ', h[h.index('<main'):h.index('</main>')])
        check('página ' + slug + ': no sitemap, publicada e com texto no HTML', f'/{slug}/</loc>' in mapa and slug.split('/')[0] in fluxo and len(texto.split()) > 300 and h.count('<h1') == 1)
    ini = (raiz / 'index.html').read_text(encoding='utf-8')
    check('resumo do produto na página inicial', 'id="em-resumo"' in ini and 'Quanto custa' in ini)

_paginas_de_leitura()

def ler(p):
    return open(os.path.join(ROOT, p), encoding='utf-8').read()


def js_json(p):
    s = ler(p)
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


def main():
    srv = serve()
    errors = []
    a1, a2, a3 = ler('assets/js/listas.js'), ler('assets/js/produtos.js'), ler('assets/js/ean.js')
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools/gen_listas.py')], check=True, capture_output=True)
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools/gen_produtos.py')], check=True, capture_output=True)
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools/gen_ean.py')], check=True, capture_output=True)
    check('listas.js, produtos.js e ean.js em dia com dados/ (rode os scripts de tools/)', ler('assets/js/listas.js') == a1 and ler('assets/js/produtos.js') == a2 and ler('assets/js/ean.js') == a3)
    L = js_json('assets/js/listas.js')
    lista = {s['n'].lower(): s['l'] for s in L['subs']}
    # Conferência de classificações conhecidas (Anexo I vigente)
    esperado = {'clonazepam': 'B1', 'zolpidem': 'B1', 'morfina': 'A1', 'tramadol': 'A2', 'codeína': 'A2', 'metilfenidato': 'A3',
                'sibutramina': 'B2', 'isotretinoína': 'C2', 'lenalidomida': 'C3', 'fluoxetina': 'C1', 'pregabalina': 'C1',
                'canabidiol': 'C1', 'carisoprodol': 'B1', 'cenobamato': 'C1', 'fenfluramina': 'A3', 'atomoxetina': 'C1',
                'cetamina': 'B1', 'oxandrolona': 'C5', 'efedrina': 'D1', 'dimetocaína': 'F1'}
    for s, l in esperado.items():
        check(f'{s} na lista {l}', lista.get(s) == l, str(lista.get(s)))
    check('Lista C4 não existe mais (excluída em 2016)', 'C4' not in L['listas'])
    check('todas as listas têm adendos', all(L['listas'][k]['adendos'] for k in L['listas']))
    P = js_json('assets/js/produtos.js')
    check('medicamentos registrados carregados', len(P['p']) > 500)
    E = js_json('assets/js/ean.js')
    check('códigos de barras carregados', len(E['e']) > 3000)
    textos = ler('index.html') + ler('assets/js/app.js') + ler('assets/js/regras.js') + ler('assets/js/jogo.js') + ler('README.md') + ler('NOTICE.md')
    check('nenhum travessão (em dash)', '\u2014' not in textos)
    regras = ler('assets/js/regras.js')
    check('regras sem quantidades da pandemia (18 ampolas, 3 ou 6 meses para A e B)', '18 ampolas' not in regras)
    html = ler('index.html')
    json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', html, re.S).group(1))
    check('JSON-LD válido', True)
    check('meta description entre 70 e 170 caracteres', 70 <= len(re.search(r'name="description" content="([^"]+)"', html).group(1)) <= 170)

    with sync_playwright() as p:
        kw = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
        b = p.chromium.launch(**kw)
        ctx = b.new_context(viewport={'width': 1200, 'height': 900})
        ctx.route(re.compile(r'gc\.zgo\.at|goatcounter\.com'), lambda r: r.fulfill(status=200, content_type='text/javascript', body=''))
        ctx.grant_permissions(['clipboard-read', 'clipboard-write'], origin=f'http://127.0.0.1:{PORT}')
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        base = f'http://127.0.0.1:{PORT}/'
        pg.goto(base)
        check('tabela das listas', pg.locator('#tabListas tbody tr').count() == len(L['listas']))
        pg.fill('#q', 'clonaz'); pg.wait_for_timeout(100)
        check('sugere substância ao digitar', 'Clonazepam' in pg.locator('#sug').inner_text())
        pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        r = pg.locator('#res').inner_text()
        check('clonazepam: Notificação B, 60 dias, todo o território nacional', 'Notificação de Receita "B"' in r and '60 dias' in r and 'Todo o território nacional' in r)
        check('mostra medicamentos registrados da substância', 'Medicamentos registrados com esta substância' in r)
        check('URL com link direto', pg.url.endswith('#s=Clonazepam'))
        pg.fill('#q', 'tramadol'); pg.wait_for_timeout(100); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        r = pg.locator('#res').inner_text()
        check('tramadol sem apresentação: depende da apresentação (RCE até 100 mg; senão Notificação A)', 'depende da apresentação' in r and 'Receita de Controle Especial' in r and 'Notificação de Receita "A"' in r)
        check('adendo de padrões analíticos não entra no alerta', 'padrões analíticos' not in pg.locator('#res .alerta').first.inner_text())
        check('missão de dispensação aparece no checklist', pg.locator('#res .missao').count() >= 1)
        pg.goto(base + '#p=Rivotril'); pg.reload(); pg.wait_for_timeout(200)
        check('busca por nome comercial (Rivotril) leva ao clonazepam', 'RIVOTRIL' in pg.locator('#res').inner_text().upper() and 'Lista B1' in pg.locator('#res').inner_text())
        pg.fill('#q', 'isotretinoina'); pg.wait_for_timeout(100); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        r = pg.locator('#res').inner_text()
        check('isotretinoína: notificação especial e termo de consentimento', 'retinoides' in r and 'Termo de Consentimento' in r)
        pg.fill('#q', 'dimetocaina'); pg.wait_for_timeout(100); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        check('substância da Lista F aparece como proscrita', 'proscrito' in pg.locator('#res').inner_text().lower())
        pg.fill('#q', 'dipirona'); pg.wait_for_timeout(100); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        check('substância não controlada: mensagem clara', 'Não encontramos' in pg.locator('#res').inner_text())
        # Busca com dose, unidade e forma: tem de chegar à substância certa (relato de 21/12/2026)
        def busca(termo):
            pg.fill('#q', termo); pg.keyboard.press('Enter'); pg.wait_for_timeout(60)
            return pg.locator('#res h2').first.inner_text(), pg.locator('#res').inner_text(), pg.locator('#res .quis strong').all_inner_texts()
        for termo, esperado_t in [('clonazepam 2 mg', 'Lista B1'), ('clonazepam 2mg', 'Lista B1'), ('rivotril 2,5 mg/ml', 'Lista B1'), ('tramal 50', 'Lista A2'),
                                  ('ritalina 10mg', 'Lista A3'), ('alprazolam comprimido', 'Lista B1'), ('morfina 10 mg/ml ampola', 'Lista A1'), ('codeina paracetamol', 'Lista A2'),
                                  ('comprimido de paracetamol com codeína 30 mg', 'Lista A2'), ('4-AP', 'Lista D1'), ('valproato de sódio 500 mg', 'Lista C1')]:
            t_, r, _ = busca(termo)
            check(f'busca "{termo}" chega à {esperado_t}', esperado_t in r and 'Não encontramos' not in r, t_)
        # Erro de grafia: sugere e não escolhe sozinho
        for termo, certo in [('diazepan', 'Diazepam'), ('tranadol', 'Tramadol'), ('clonasepan 2mg', 'Clonazepam'), ('ozenpic', 'Ozempic')]:
            t_, r, ops = busca(termo)
            check(f'"{termo}" sugere {certo} sem escolher sozinho', ops[:1] == [certo] and 'Você quis dizer' in r and pg.locator('#res .receita').count() == 0, str(ops))
        check('sugestão avisa sobre nomes parecidos', 'Nomes parecidos podem ser medicamentos diferentes' in r)
        pg.fill('#q', 'diazepan'); pg.keyboard.press('Enter'); pg.locator('#res .quis button').first.click(); pg.wait_for_timeout(80)
        check('clicar na sugestão abre o Diazepam', 'Lista B1' in pg.locator('#res').inner_text())
        # Sem resultado: nunca afirmar que não é controlado, nem chutar um controlado
        for termo in ['dipirona', 'losartana 50 mg', 'metformina 850 mg', 'omeprazol 20mg', 'ibuprofeno 600 mg', 'prednisona', 'clonidina', 'cloreto de sódio 0,9%', 'bicarbonato de sódio', 'ácido fólico 5 mg', 'vitamina c', '2 mg']:
            t_, r, ops = busca(termo)
            check(f'"{termo}": não encontrado, sem afirmar que não é controlado', 'Não encontramos' in t_ and not ops and 'Isso não significa que o medicamento não seja controlado' in r and 'tarja' in r and 'grafia' in r and 'venda livre' not in r and 'não aparece nas listas' not in r, t_ + str(ops))
        for termo in ['paracetamol 750 mg', 'cafeína', 'loratadina 10 mg']:
            t_, r, ops = busca(termo)
            check(f'"{termo}": só mostra as associações, sem escolher', 'associações controladas' in t_ and ops and pg.locator('#res .receita').count() == 0, t_)
        # Retenção fora da Portaria 344/98 (RDC 471/2021 com a RDC 973/2025; IN 360/2025)
        for termo in ['ozempic', 'Ozempic 1 mg caneta', 'wegovy', 'mounjaro 5 mg', 'saxenda', 'trulicity', 'semaglutida', 'tirzepatida', 'liraglutida', 'dulaglutida', 'lixisenatida']:
            t_, r, _ = busca(termo)
            check(f'{termo}: 2 vias, retenção, 90 dias e norma', '2 vias' in r and '90 dias a partir da emissão' in r and 'RDC nº 973/2025' in r and 'IN nº 360/2025, art. 2º' in r and 'fora das listas da Portaria 344/98' in r and 'venda livre' not in r)
        for termo in ['amoxicilina 500 mg', 'ciprofloxacino', 'ceftazidima', 'azitromicina']:
            t_, r, _ = busca(termo)
            check(f'{termo}: antimicrobiano com retenção e 10 dias', '10 dias a partir da emissão' in r and '2 vias' in r and '90 dias a partir da emissão' not in r)
        pg.goto(base + '#r=Ozempic'); pg.reload(); pg.wait_for_timeout(200)
        check('link direto para Ozempic', '90 dias' in pg.locator('#res').inner_text())
        pg.fill('#q', 'zolp'); pg.wait_for_timeout(100); pg.keyboard.press('ArrowDown'); pg.keyboard.press('ArrowDown'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        check('navegação por teclado nas sugestões', pg.locator('#res').is_visible())
        pg.click('#btCitar'); pg.wait_for_timeout(200)
        clip = pg.evaluate('navigator.clipboard.readText()')
        check('copiar referência com Acesso em', clip.startswith('BOTTACIN, Wallace') and 'Acesso em:' in clip)
        # Código de barras
        pg.goto(base + '#ean=7891317003104'); pg.reload(); pg.wait_for_timeout(600)
        r = pg.locator('#res').inner_text()
        check('Gésico 50 mg pelo código de barras: Receita de Controle Especial pelo adendo 3 da A2', 'GÉSICO' in r.upper() and '50 MG' in r and 'Receita de Controle Especial' in r and 'adendo 3' in r and 'Notificação de Receita "A"' not in r)
        pg.goto(base); pg.fill('#q', '7898581710417'); pg.keyboard.press('Enter'); pg.wait_for_timeout(600)
        check('código de barras digitado na busca (Rivotril)', 'RIVOTRIL' in pg.locator('#res').inner_text().upper() and 'Lista B1' in pg.locator('#res').inner_text())
        pg.fill('#q', '7890000000000'); pg.keyboard.press('Enter'); pg.wait_for_timeout(400)
        check('código desconhecido explica como conferir a embalagem', 'não está entre os medicamentos controlados' in pg.locator('#res').inner_text())
        pg.click('#btCam'); pg.wait_for_timeout(1500)
        check('leitor abre e, sem câmera, orienta a digitar', pg.locator('#scanner').is_visible() and 'digite' in pg.locator('#scStatus').inner_text().lower())
        pg.fill('#scEan', '7891317003104'); pg.click('#scForm button'); pg.wait_for_timeout(500)
        check('código digitado no leitor fecha a janela e mostra o resultado', not pg.locator('#scanner').is_visible() and 'GÉSICO' in pg.locator('#res').inner_text().upper())

        # Motor de enquadramento (adendos aplicados pela apresentação)
        casos = pg.evaluate('''() => { const L = SOS_LISTAS, E = SOS_ENQ.enquadrar;
          const s = k => L.subs.find(x => x.k.includes(k) && 'ABCF'.includes(x.l[0]));
          const sig = (k, ap, comp) => { const x = s(k); return E(x, {p: 'teste', s: (comp || '') + ' ' + x.n.toLowerCase(), i: [L.subs.indexOf(x)]}, ap).reg.sigla; };
          return {
            tram50: sig('tramadol', '50 MG CAP'), tram200: sig('tramadol', '200 MG COM LIB PROL'), tramInj: sig('tramadol', '50 MG/ML SOL INJ CX 5 AMP X 2 ML'),
            cod: sig('codeina', '500 MG + 30 MG COM', 'paracetamol'), oxi20: sig('oxicodona', '20 MG COM REV LIB PROL'), oxi80: sig('oxicodona', '80 MG COM REV LIB PROL'),
            oxiLib: sig('oxicodona', '10 MG COM'), bup: sig('buprenorfina', '10 MCG/H ADES TRANSD'), fenob: sig('fenobarbital', '100 MG COM'),
            lop: sig('loperamida', '2 MG COM'), cari: sig('carisoprodol', '125 MG COM'), peram: sig('perampanel', '4 MG COM REV'),
            isoGel: sig('isotretinoina', '0,5 MG/G GEL CT BG AL X 30 G'), isoCap: sig('isotretinoina', '20 MG CAP MOLE'),
            tali: E(s('talidomida'), null, null).reg.sigla, lena: E(s('lenalidomida'), null, null).reg.sigla, nalb: sig('nalbufina', '10 MG/ML SOL INJ CX AMP X 1ML'),
            isoCapGel: sig('isotretinoina', '10 MG CAP GEL MOLE CT BL AL/AL X 30'), benzPas: sig('benzidamina', '3 MG PAS CT STR X 12'), benzCom: sig('benzidamina', '50 MG DRG CT BL X 20'),
            tetOto: sig('tetracaina', '10MG/ML SOL OTO CT FR X 10 ML'), tetOft: sig('tetracaina', '10 MG/ML SOL OFT CT FR X 10 ML'), tramPar: sig('tramadol', '(37,5 + 325,0) MG COM REV', 'paracetamol'), codSol: sig('codeina', '3 MG/ML SOL OR CT FR VD AMB X 120 ML + SER DOS')
          }; }''')
        esp = {'tram50': 'RCE', 'tram200': 'NRA', 'tramInj': 'RCE', 'cod': 'RCE', 'oxi20': 'RCE', 'oxi80': 'NRA', 'oxiLib': 'NRA', 'bup': 'RCE', 'fenob': 'RCE',
               'lop': 'RS', 'cari': 'RS', 'peram': 'RCE', 'isoGel': 'RS', 'isoCap': 'NRE', 'tali': 'NRT', 'lena': 'NRC3', 'nalb': 'RCE',
               'isoCapGel': 'NRE', 'benzPas': 'FORA', 'benzCom': 'RCE', 'tetOto': 'RS', 'tetOft': 'RCE', 'tramPar': 'RCE', 'codSol': 'RCE'}
        for k, v in esp.items():
            check(f'enquadramento {k} = {v}', casos.get(k) == v, str(casos.get(k)))
        pg.goto(base + '#p=Mevatyl'); pg.reload(); pg.wait_for_timeout(300)
        r = pg.locator('#res').inner_text()
        check('Mevatyl (THC + CBD registrado): Notificação A pela Lista A3', 'Para este medicamento: Notificação de Receita "A"' in r)
        pg.goto(base + '#s=Talidomida'); pg.reload(); pg.wait_for_timeout(200)
        r = pg.locator('#res').inner_text()
        check('talidomida: 20 dias, unidade pública, termo em 3 vias', '20 dias' in r and 'unidade pública' in r and '3 vias' in r)
        pg.goto(base + '#s=Lenalidomida'); pg.reload(); pg.wait_for_timeout(200)
        r = pg.locator('#res').inner_text()
        check('lenalidomida: RDC 735/2022 e 7 dias do teste de gravidez', 'RDC nº 735/2022' in r and '7 dias' in r)
        pg.goto(base + '#s=Sibutramina'); pg.reload(); pg.wait_for_timeout(200)
        r = pg.locator('#res').inner_text()
        check('sibutramina: B2, 60 dias, termo do prescritor e DDR 15 mg', 'B2' in r and '60 dias' in r and 'Termo de Responsabilidade do Prescritor' in r and 'sibutramina 15 mg/dia' in r)
        pg.goto(base + '#s=Morfina'); pg.reload(); pg.wait_for_timeout(200)
        r = pg.locator('#res').inner_text()
        check('Notificação A sem justificativa para outra UF (parágrafo revogado)', 'outra UF' not in r and 'Todo o território nacional' in r)
        # Missão completa
        pg.goto(base + '#s=Sertralina'); pg.reload(); pg.wait_for_timeout(200)
        pts0 = pg.evaluate('SOS_JOGO.estado().pts')
        for cb in pg.locator('#res details.check input[type=checkbox]').all():
            cb.check()
        pg.wait_for_timeout(200)
        check('missão completa: dispensação liberada e pontos', 'Dispensação liberada' in pg.locator('#res').inner_text() and pg.evaluate('SOS_JOGO.estado().pts') > pts0)
        # Modo treino
        pg.click('#btTreino'); pg.wait_for_timeout(200)
        check('modo treino abre e esconde a busca', pg.locator('#treino').is_visible() and not pg.locator('.hero').is_visible())
        acertos = 0
        for _ in range(6):
            c = pg.evaluate('''() => { const p = document.querySelector('.papel'); return true; }''')
            pg.locator('.opcoes').first.locator('button').first.click(); pg.wait_for_timeout(80)
            pg.locator('.opcoes').nth(1).locator('button').first.click(); pg.wait_for_timeout(80)
            check_ok = pg.locator('.veredito').count() == 1
            acertos += check_ok
            pg.locator('.veredito .btn').click(); pg.wait_for_timeout(80)
        check('treino: 6 casos respondidos com veredito e explicação', acertos == 6)
        check('treino: placar contabiliza os casos', pg.evaluate('SOS_JOGO.estado().casos') >= 6)
        ger = pg.evaluate('''() => { const J = SOS_JOGO, falt = J.POOL.filter(x => J.subPor(x.s) < 0).map(x => x.s); let erros = 0, n = 0;
          for (let i = 0; i < 400; i++) { try { const c = J.gerarCaso(); const t = J.explicar(c).join(' '); if (!c.reg || !c.reg.tipo || /undefined|NaN/.test(t)) erros++; n++; } catch (e) { erros++; } }
          return {falt, erros, n}; }''')
        check('treino: todas as substâncias do banco de casos estão nas listas', not ger['falt'], str(ger['falt']))
        check('treino: 400 casos gerados sem erro', ger['erros'] == 0, str(ger))
        pg.keyboard.press('1'); pg.wait_for_timeout(80)
        check('treino: atalho de teclado responde a pergunta', pg.locator('.opcoes').first.locator('button[disabled]').count() > 0)
        pg.goto(base + '#treino'); pg.reload(); pg.wait_for_timeout(200)
        check('link direto #treino abre o treino', pg.locator('#treino').is_visible())
        for w, h in [(375, 740), (820, 1180)]:
            m = b.new_page(viewport={'width': w, 'height': h}); m.route(re.compile(r'gc\.zgo\.at|goatcounter\.com'), lambda r: r.fulfill(status=200, content_type='text/javascript', body='')); m.goto(base + '#treino'); m.wait_for_timeout(250)
            check(f'treino sem rolagem horizontal em {w}px', m.evaluate('document.documentElement.scrollWidth <= innerWidth'))
            check(f'botões de resposta com área de toque adequada em {w}px', m.evaluate("Math.min(...[...document.querySelectorAll('.opcao')].map(b => b.getBoundingClientRect().height)) >= 44"))
            m.close()
        m = b.new_page(viewport={'width': 375, 'height': 800}); m.route(re.compile(r'gc\.zgo\.at|goatcounter\.com'), lambda r: r.fulfill(status=200, content_type='text/javascript', body='')); m.goto(base + '#s=Tramadol'); m.wait_for_timeout(200)
        check('sem rolagem horizontal no celular', m.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        m.close()
        comum.identidade(pathlib.Path(__file__).resolve().parent.parent, check)
        comum.toque(b, base, ['', '#s=Tramadol', '#r=Ozempic', '#treino', 'receituarios/', 'medicamentos/', 'receita-eletronica-sncr/', 'privacidade/', 'termos/'], check)
        check('sem erros no console', not errors, '; '.join(errors[:3]))
        b.close()
    srv.shutdown()
    failed = [n for n, ok in results if not ok]
    print(f'\n{len(results) - len(failed)}/{len(results)} testes passaram')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()

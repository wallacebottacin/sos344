"""Testes automatizados do SOS344 (navegador real, via Playwright).

Uso:  python tests/run_tests.py            (usa o Chromium do Playwright)
      CHROME=/caminho/chrome python tests/run_tests.py
Sai com código 1 se algum teste falhar.
"""
import functools, http.server, json, os, re, socketserver, subprocess, sys, threading
from playwright.sync_api import sync_playwright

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
    textos = ler('index.html') + ler('assets/js/app.js') + ler('assets/js/regras.js') + ler('README.md') + ler('NOTICE.md')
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
        check('clonazepam: Notificação B, 60 dias, só na UF', 'Notificação de Receita "B"' in r and '60 dias' in r and 'unidade federativa' in r)
        check('mostra medicamentos registrados da substância', 'Medicamentos registrados com esta substância' in r)
        check('URL com link direto', pg.url.endswith('#s=Clonazepam'))
        pg.fill('#q', 'tramadol'); pg.wait_for_timeout(100); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        r = pg.locator('#res').inner_text()
        check('tramadol: Notificação A e alerta do adendo de 100 mg', 'Notificação de Receita "A"' in r and '100 miligramas' in r)
        check('adendo de padrões analíticos não entra no alerta', 'padrões analíticos' not in pg.locator('#res .alerta').first.inner_text())
        pg.goto(base + '#p=Rivotril'); pg.reload(); pg.wait_for_timeout(200)
        check('busca por nome comercial (Rivotril) leva ao clonazepam', 'RIVOTRIL' in pg.locator('#res').inner_text().upper() and 'Lista B1' in pg.locator('#res').inner_text())
        pg.fill('#q', 'isotretinoina'); pg.wait_for_timeout(100); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        r = pg.locator('#res').inner_text()
        check('isotretinoína: notificação especial e termo de consentimento', 'retinoides' in r and 'Termo de Consentimento' in r)
        pg.fill('#q', 'dimetocaina'); pg.wait_for_timeout(100); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        check('substância da Lista F aparece como proscrita', 'proscrito' in pg.locator('#res').inner_text().lower())
        pg.fill('#q', 'dipirona'); pg.wait_for_timeout(100); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        check('substância não controlada: mensagem clara', 'Nada encontrado' in pg.locator('#res').inner_text())
        pg.fill('#q', 'zolp'); pg.wait_for_timeout(100); pg.keyboard.press('ArrowDown'); pg.keyboard.press('ArrowDown'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
        check('navegação por teclado nas sugestões', pg.locator('#res').is_visible())
        pg.click('#btCitar'); pg.wait_for_timeout(200)
        clip = pg.evaluate('navigator.clipboard.readText()')
        check('copiar referência com Acesso em', clip.startswith('BOTTACIN, Wallace') and 'Acesso em:' in clip)
        # Código de barras
        pg.goto(base + '#ean=7891317003104'); pg.reload(); pg.wait_for_timeout(600)
        r = pg.locator('#res').inner_text()
        check('link por código de barras (Gésico) mostra apresentação e alerta do adendo', 'GÉSICO' in r.upper() and '50 MG' in r and '100 miligramas' in r)
        pg.goto(base); pg.fill('#q', '7898581710417'); pg.keyboard.press('Enter'); pg.wait_for_timeout(600)
        check('código de barras digitado na busca (Rivotril)', 'RIVOTRIL' in pg.locator('#res').inner_text().upper() and 'Lista B1' in pg.locator('#res').inner_text())
        pg.fill('#q', '7890000000000'); pg.keyboard.press('Enter'); pg.wait_for_timeout(400)
        check('código desconhecido explica como conferir a embalagem', 'não está entre os medicamentos controlados' in pg.locator('#res').inner_text())
        pg.click('#btCam'); pg.wait_for_timeout(1500)
        check('leitor abre e, sem câmera, orienta a digitar', pg.locator('#scanner').is_visible() and 'digite' in pg.locator('#scStatus').inner_text().lower())
        pg.fill('#scEan', '7891317003104'); pg.click('#scForm button'); pg.wait_for_timeout(500)
        check('código digitado no leitor fecha a janela e mostra o resultado', not pg.locator('#scanner').is_visible() and 'GÉSICO' in pg.locator('#res').inner_text().upper())
        m = b.new_page(viewport={'width': 375, 'height': 800}); m.goto(base + '#s=Tramadol'); m.wait_for_timeout(200)
        check('sem rolagem horizontal no celular', m.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        m.close()
        check('sem erros no console', not errors, '; '.join(errors[:3]))
        b.close()
    srv.shutdown()
    failed = [n for n, ok in results if not ok]
    print(f'\n{len(results) - len(failed)}/{len(results)} testes passaram')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Gera assets/js/ean.js: código de barras (EAN) -> apresentação de medicamento controlado.

Entrada: dados/cmed-pmc-*.tsv, extraído da lista de preços CMED (PMC) da Anvisa,
https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/cmed/precos, com as linhas de tarja preta,
tarja vermelha sob restrição e sem classificação de tarja. Colunas: substância, registro (13 dígitos),
EAN 1, EAN 2, EAN 3, produto, apresentação, tarja.
"""
import json, pathlib, re, unicodedata

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ARQ = 'dados/cmed-pmc-tarja-preta-ou-restricao-20261209.tsv'
DATA = '2026-12-09'


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9]+', ' ', ''.join(c for c in s if unicodedata.category(c) != 'Mn')).strip()


def carregar(nome, var):
    s = (RAIZ / nome).read_text(encoding='utf-8')
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


def main():
    L = carregar('assets/js/listas.js', 'SOS_LISTAS')
    P = carregar('assets/js/produtos.js', 'SOS_PRODUTOS')['p']
    regs = {p['r']: i for i, p in enumerate(P)}
    chaves = []
    for i, s in enumerate(L['subs']):
        if s['l'][0] in 'ABCD' and s['l'] != 'D2':
            chaves += [(k, i) for k in s['k'] if len(k) >= 5 and not re.search(r'\d', k)]
    chaves.sort(key=lambda x: -len(x[0]))
    out = {}
    for linha in (RAIZ / ARQ).read_text(encoding='utf-8').splitlines():
        c = linha.split('\t')
        if len(c) < 8:
            continue
        subst, reg, e1, e2, e3, prod, apres, tarja = c[:8]
        pi = regs.get(reg[:9], -1)
        ids = P[pi]['i'] if pi >= 0 else sorted({i for k, i in chaves if (' ' + k + ' ') in (' ' + norm(subst) + ' ')})
        if not ids:
            continue
        for e in (e1, e2, e3):
            e = re.sub(r'\D', '', e)
            if len(e) in (8, 12, 13, 14) and e not in out:
                out[e] = [pi, prod.strip(), apres.strip(), ids, subst.strip().lower()]
    js = ('// Gerado por tools/gen_ean.py a partir da lista CMED/PMC da Anvisa (' + DATA + '). Não edite à mão.\n'
          'window.SOS_EAN = ' + json.dumps({'data': DATA, 'e': out}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    (RAIZ / 'assets/js/ean.js').write_text(js, encoding='utf-8')
    print(len(out), 'códigos de barras de medicamentos controlados')


if __name__ == '__main__':
    main()

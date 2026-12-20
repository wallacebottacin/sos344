#!/usr/bin/env python3
"""Gera assets/js/produtos.js: medicamentos com registro ativo na Anvisa que contêm substâncias
das Listas A, B, C ou D1 da Portaria 344/98.

Entrada: dados/medicamentos-registrados-anvisa.json, extraído de TA_CONSULTA_MEDICAMENTOS.CSV
(dados abertos da Anvisa, https://dados.anvisa.gov.br/dados/CONSULTAS/PRODUTOS/) com o filtro de
tools/filtrar_medicamentos_anvisa.js: [produto, substâncias, chaves controladas, categoria, empresa, registro].
"""
import json, pathlib, re, unicodedata

RAIZ = pathlib.Path(__file__).resolve().parent.parent
DATA_EXTRACAO = '2026-12-18'


SINONIMOS = {' tetraidrocanabinol ': 'tetrahidrocannabinol', ' tetrahidrocanabinol ': 'tetrahidrocannabinol'}


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9]+', ' ', ''.join(c for c in s if unicodedata.category(c) != 'Mn')).strip()


def main():
    s = (RAIZ / 'assets/js/listas.js').read_text(encoding='utf-8')
    listas = json.loads(s[s.index('{'):s.rindex('}') + 1])
    chave_para_sub = {}
    for i, x in enumerate(listas['subs']):
        for k in x['k']:
            chave_para_sub.setdefault(k, i)
    brutos = json.loads((RAIZ / 'dados/medicamentos-registrados-anvisa.json').read_text(encoding='utf-8'))
    vistos, prods = set(), []
    for nome, subst, chaves, cat, empresa, reg in brutos:
        nome = re.sub(r'\s*\(PORT[^)]*\)', '', nome, flags=re.I).strip()
        nome = re.sub(r'\s+', ' ', nome)
        ids = {chave_para_sub[k] for k in chaves if k in chave_para_sub}
        # Grafias do registro que não coincidem com o nome do Anexo I.
        for grafia, chave_lista in SINONIMOS.items():
            if grafia in ' ' + norm(subst) + ' ':
                ids.add(chave_para_sub[chave_lista])
        ids = sorted(ids)
        if not ids:
            continue
        chave = (norm(nome), norm(subst))
        if chave in vistos:
            continue
        vistos.add(chave)
        prods.append({'p': nome, 's': subst.strip(), 'i': ids, 'c': cat or '', 'e': empresa.title().replace('Ltda', 'Ltda.').replace('S.A.', 'S.A.'), 'r': reg})
    prods.sort(key=lambda x: norm(x['p']))
    js = ('// Gerado por tools/gen_produtos.py a partir dos dados abertos da Anvisa (' + DATA_EXTRACAO + '). Não edite à mão.\n'
          'window.SOS_PRODUTOS = ' + json.dumps({'data': DATA_EXTRACAO, 'p': prods}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    (RAIZ / 'assets/js/produtos.js').write_text(js, encoding='utf-8')
    print(len(prods), 'medicamentos')


if __name__ == '__main__':
    main()

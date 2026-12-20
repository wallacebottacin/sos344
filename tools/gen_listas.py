#!/usr/bin/env python3
"""Converte o texto do Anexo I da Portaria SVS/MS nº 344/1998 (versão publicada pela Anvisa)
em assets/js/listas.js: substâncias por lista e adendos.

Fonte: dados/anexo-I-portaria-344-*.txt, copiado do texto oficial no Anvisalegis.
Para atualizar: salve o texto da nova RDC de atualização em dados/, ajuste FONTE abaixo e rode o script.
"""
import json, pathlib, re, unicodedata

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FONTE = {
    'arquivo': 'dados/anexo-I-portaria-344-atualizacao-102.txt',
    'atualizacao': 102,
    'norma': 'RDC nº 1.036, de 9 de julho de 2026',
    'url': 'https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/controlados/lista-substancias',
}


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9]+', ' ', ''.join(c for c in s if unicodedata.category(c) != 'Mn')).strip()


def main():
    linhas = [l.replace('\u00a0', ' ').strip() for l in (RAIZ / FONTE['arquivo']).read_text(encoding='utf-8').splitlines()]
    listas, cur, modo, pend = {}, None, None, None
    for l in linhas:
        m = re.match(r'^LISTA\s*-\s*([A-E]\d?)$', l) or re.match(r'^LISTA (F\d) - (.*)$', l)
        if m:
            cur = m.group(1)
            listas[cur] = {'titulo': m.group(2) if cur.startswith('F') else '', 'nota': '', 'subs': [], 'adendos': [], 'classes': []}
            modo, pend = 'cab', None
            continue
        if l.startswith('LISTA - F') or cur is None or not l:
            continue
        L = listas[cur]
        if l == 'ADENDO:':
            modo = 'ad'; continue
        if modo == 'cab':
            if l.startswith('LISTA'):
                L['titulo'] = l; continue
            if l.startswith('('):
                L['nota'] = l.strip('()'); continue
            if re.match(r'^[a-e]\) SUBST', l):
                continue
            modo = 'subs'
        if modo == 'subs':
            if re.match(r'^[b-e]\) ', l):
                modo = 'classe'; L['classes'].append(l); continue
            m = re.match(r'^(\d+)\.\s*(.*)$', l)
            if m:
                if m.group(2):
                    L['subs'].append({'nome': m.group(2).strip(), 'sin': []})
                else:
                    pend = 'nome'
                continue
            if pend == 'nome':
                L['subs'].append({'nome': l, 'sin': []}); pend = 'ou?'; continue
            if pend == 'ou?' and l.lower() == 'ou':
                pend = 'sin'; continue
            if pend == 'sin':
                L['subs'][-1]['sin'] = [s.strip() for s in l.split(';') if s.strip()]; pend = None; continue
        elif modo == 'classe':
            if re.match(r'^[b-e]\) ', l):
                L['classes'].append(l)
            else:
                L['classes'][-1] += '\n' + l
        elif modo == 'ad':
            m = re.match(r'^(\d+(?:\.\d+)?)\)\s*(.*)$', l)
            if m:
                L['adendos'].append({'n': m.group(1), 't': m.group(2)})
            elif L['adendos']:
                L['adendos'][-1]['t'] += '\n' + l

    subs = []
    for k, L in listas.items():
        for s in L['subs']:
            nome = re.sub(r'\s{2,}', ' ', s['nome']).strip()
            if nome.isupper() and len(nome) > 3:
                nome = nome.capitalize() if not re.search(r'\d|-', nome) else nome
            alias = [a for a in re.findall(r'\(([^)]+)\)', nome)] + s['sin']
            principal = re.sub(r'\s*\([^)]*\)', '', nome).strip() or nome
            if ' ou ' in principal:
                partes = [p.strip() for p in principal.split(' ou ') if p.strip()]
                principal, alias = partes[0], alias + partes[1:]
            chaves = sorted({norm(x) for x in [nome, principal] + alias if norm(x)})
            subs.append({'n': principal, 'nc': nome, 'l': k, 'a': alias[:6], 'k': chaves})
    for L in listas.values():
        L.pop('subs')
    dados = {'fonte': FONTE, 'listas': listas, 'subs': subs}
    js = '// Gerado por tools/gen_listas.py a partir do Anexo I da Portaria SVS/MS nº 344/1998. Não edite à mão.\nwindow.SOS_LISTAS = ' + json.dumps(dados, ensure_ascii=False, separators=(',', ':')) + ';\n'
    (RAIZ / 'assets/js/listas.js').write_text(js, encoding='utf-8')
    from collections import Counter
    print(FONTE['norma'], '·', len(subs), 'substâncias ·', dict(Counter(s['l'] for s in subs)))


if __name__ == '__main__':
    main()

# SOS344

**Consulta de medicamentos sujeitos a controle especial (Portaria SVS/MS nº 344/1998): lista, receituário e checklist de dispensação.**

[![Abrir o SOS344](https://img.shields.io/badge/abrir-SOS344-e05a43)](https://wallacebottacin.github.io/sos344/)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25461652.svg)](https://doi.org/10.5281/zenodo.25461652)
[![Licença: GPL v3](https://img.shields.io/badge/licen%C3%A7a-GPL--3.0-blue)](LICENSE)

Digite a substância ou o nome comercial (pode incluir dose e forma, como "clonazepam 2 mg") e veja:

- em que **lista** da Portaria 344/98 a substância está;
- o **receituário** exigido (Notificação de Receita A, B ou B2, Notificação de Receita Especial, Receita de Controle Especial ou receita sem retenção), com cor, **validade**, **onde vale** e **limites de quantidade**;
- os **adendos** da lista que citam a substância e podem mudar o receituário conforme a concentração ou a forma farmacêutica;
- os medicamentos **fora da Portaria 344/98 com retenção de receita**: agonistas de GLP-1 (90 dias) e antimicrobianos (10 dias), pela RDC nº 471/2021 (redação da RDC nº 973/2025) e IN nº 360/2025;
- um **checklist de dispensação** e os **medicamentos registrados** na Anvisa que contêm a substância.

**Use agora:** https://wallacebottacin.github.io/sos344/ · Link direto: `https://wallacebottacin.github.io/sos344/#s=Clonazepam`

> Ferramenta de apoio à dispensação e ao ensino. Não substitui a legislação vigente, a rotulagem e a bula dos produtos nem o julgamento do farmacêutico.

## Fontes e atualização

| Dado | Fonte | Versão atual |
|---|---|---|
| Substâncias e adendos | Anexo I da Portaria 344/98, [Anvisa](https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/controlados/lista-substancias) | Atualização nº 102, RDC nº 1.036, de 9/7/2026 |
| Medicamentos registrados | [Dados abertos da Anvisa](https://dados.anvisa.gov.br/dados/CONSULTAS/PRODUTOS/), `TA_CONSULTA_MEDICAMENTOS.CSV` | Extração de 18/12/2026 |
| Agonistas de GLP-1 e antimicrobianos | IN nº 360/2025 e marcas com registro ativo nos dados abertos da Anvisa, em `assets/js/retencao.js` | Extração de 21/12/2026 |
| Regras de receituário | Portaria 344/98, Portaria nº 6/1999, RDC nº 1.000/2025 e normas específicas, em `assets/js/regras.js` | Revisão de dezembro de 2026 |

Para atualizar as listas quando a Anvisa publicar nova RDC:

1. Copie o texto integral da nova versão do Anexo I (Anvisalegis) para `dados/anexo-I-portaria-344-atualizacao-NNN.txt`.
2. Ajuste `FONTE` em `tools/gen_listas.py` e rode `python3 tools/gen_listas.py`.
3. Para os medicamentos, rode o filtro `tools/filtrar_medicamentos_anvisa.js` sobre o CSV da Anvisa, salve o resultado em `dados/medicamentos-registrados-anvisa.json` e rode `python3 tools/gen_produtos.py`.
4. Rode os testes (`python tests/run_tests.py`) e abra um *pull request*.

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `index.html`, `assets/` | Aplicação web, sem dependências e sem etapa de compilação |
| `dados/` | Texto do Anexo I e extração dos medicamentos registrados |
| `tools/` | Scripts que geram `assets/js/listas.js` e `assets/js/produtos.js` |
| `tests/` | Testes automatizados (Playwright) |
| `legado/php-2022/` | Versão original em PHP, registrada no INPI (desatualizada; só para registro) |

## Como citar

> BOTTACIN, Wallace Entringer; BOTTACIN, Wadham Entringer; SOUZA, Thaís Teles de; REIS, Walleri Christini Torelli. **SOS344**: sistema inteligente para a dispensação de medicamentos sujeitos a controle especial com base em requisitos técnicos e legais no contexto da Assistência Farmacêutica. Versão 2.3.1. Recife: Lab Coral, Universidade Federal de Pernambuco, 2026. Software. DOI: 10.5281/zenodo.25461652. Disponível em: https://wallacebottacin.github.io/sos344/.

O DOI 10.5281/zenodo.25461652 (Zenodo) aponta sempre para a versão mais recente; cada versão também tem DOI próprio no Zenodo. O arquivo [`CITATION.cff`](CITATION.cff) permite gerar a citação em APA e BibTeX pelo botão "Cite this repository" do GitHub.

## Autoria e licença

Wallace Entringer Bottacin, Wadham Entringer Bottacin, Thaís Teles de Souza e Walleri Christini Torelli Reis. Programa de computador registrado no INPI (processo BR512023000029-9). Mantido pelo [Lab Coral](https://labcoral.org) (Laboratório de Saúde Digital e IA Aplicada à Clínica), Departamento de Ciências Farmacêuticas, Universidade Federal de Pernambuco.

Software livre sob a [GNU GPL v3 ou posterior](LICENSE), com o termo de atribuição descrito em [`NOTICE.md`](NOTICE.md).

# Aviso de autoria e termo adicional de atribuição

**SOS344** · sistema inteligente para a dispensação de medicamentos sujeitos a controle especial com base em requisitos técnicos e legais no contexto da Assistência Farmacêutica.

Copyright (C) 2022-2026 Wallace Entringer Bottacin. Autores: Wallace Entringer Bottacin, Wadham Entringer Bottacin, Thaís Teles de Souza e Walleri Christini Torelli Reis.
Mantido pelo Lab Coral, Laboratório de Saúde Digital e IA Aplicada à Clínica (https://labcoral.org), Departamento de Ciências Farmacêuticas, Universidade Federal de Pernambuco (UFPE).

## Código

O código deste repositório é software livre, distribuído sob a **GNU General Public License, versão 3 ou posterior** (arquivo `LICENSE`), com o termo adicional abaixo (GPLv3, seção 7, alíneas b, c e e):

1. As versões modificadas ou redistribuídas devem **preservar este aviso** e o crédito textual aos autores originais e ao Lab Coral (labcoral.org) · UFPE, na forma de "baseado em", ainda que acrescentem os créditos de quem fez as modificações.
2. As versões modificadas devem **preservar a referência bibliográfica** do programa original (seção "Como citar" e arquivo `CITATION.cff`).
3. As versões modificadas devem indicar, de forma clara, que foram alteradas e por quem. Os autores, o Lab Coral e a UFPE **não têm responsabilidade** por versões modificadas por terceiros, e seus nomes não podem ser usados para sugerir autoria, endosso ou responsabilidade sobre elas.
4. As versões modificadas **não podem usar o logotipo do Lab Coral** nem o nome "SOS344" como marca da versão modificada; o crédito ao projeto original é feito apenas por texto.

## Dados

As listas de substâncias (`dados/anexo-I-*.txt`) reproduzem o Anexo I da Portaria SVS/MS nº 344/1998, ato normativo oficial. Os medicamentos registrados (`dados/medicamentos-registrados-anvisa.json`) foram extraídos dos dados abertos da Anvisa (https://dados.anvisa.gov.br). Ambos são informação pública; o SOS344 não altera seu conteúdo, apenas o organiza para consulta. Consulte sempre as fontes oficiais.

## Registro

Programa de computador registrado no Instituto Nacional da Propriedade Industrial (INPI), processo BR512023000029-9, titular Wallace Entringer Bottacin. A licença livre acima não alteram a titularidade da obra, protegida pela Lei nº 9.609/1998 e pela Lei nº 9.610/1998.

## Componentes de terceiros

- Fontes **Inter** (Rasmus Andersson) e **Instrument Serif** (Instrument), sob a SIL Open Font License 1.1 (`assets/fonts/`).
- Logotipo do **Lab Coral** (`assets/img/labcoral.svg`): marca do laboratório, usada apenas na versão oficial. Não é coberta pelas licenças acima e deve ser removida das versões modificadas.
- A versão original em PHP (`legado/php-2022/`) usa o Bootstrap (licença MIT), carregado de fora do repositório.

## Aviso

O SOS344 é uma ferramenta de apoio à dispensação e ao ensino. Não substitui a legislação vigente, a rotulagem e a bula dos produtos nem o julgamento do farmacêutico. Os autores, o Lab Coral e a UFPE não se responsabilizam por decisões tomadas com base na ferramenta.

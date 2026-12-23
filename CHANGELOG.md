# Histórico de versões

## [2.3.1] · 2026-12-22
- Link para o portfólio de programas no rodapé de todas as páginas.

## [2.3.0] · 2026-12-21
- Correção grave: a busca procurava a frase inteira, e quem digitava dose, forma ou um erro pequeno ("clonazepam 2 mg", "tramal 50", "diazepan") recebia a informação falsa de que o medicamento não era controlado. Agora a busca ignora dose, unidade e forma farmacêutica e aceita as palavras em qualquer ordem.
- Erro de grafia vira sugestão ("Você quis dizer Diazepam?"), nunca escolha automática, com aviso sobre nomes parecidos.
- Sem resultado, o SOS344 não afirma mais que o produto não é controlado: orienta a conferir a grafia, a tarja e a rotulagem. A mesma regra vale para o código de barras não encontrado.
- Nome que só aparece em associações ("paracetamol", "loratadina") mostra as associações controladas e não abre nenhuma sozinho.
- Agonistas de GLP-1 (Ozempic, Wegovy, Mounjaro, Saxenda e outras marcas registradas): receita em 2 vias, retenção e validade de 90 dias (RDC nº 471/2021 com a redação da RDC nº 973/2025; IN nº 360/2025). Antimicrobianos: 2 vias, retenção e 10 dias.
- Dados estruturados com a mesma identidade do autor usada em wallacebottacin.com.br e labcoral.org.
- Botões e links com pelo menos 24 px de altura no celular.

## [2.2.1] · 2026-12-21
- Correção: sem internet, a página inicial podia ser trocada pela última página de leitura visitada.

## [2.2.0] · 2026-12-21
- Correção: benzidamina em pastilha, spray, colutório, gel, pasta de dentes, pó e solução ginecológica aparece como fora do controle especial (Lista C1, adendo 7).
- Correção: isotretinoína em "cápsula gelatinosa mole" era lida como gel e saía como receita sem retenção; agora exige a Notificação de Receita Especial.
- Correção: tetracaína de uso otorrinolaringológico em receita sem retenção (Lista C1, adendo 5); codeína em solução oral avaliada pela concentração (Lista A2, adendo 2).
- Leitura de doses de associações escritas como "(37,5 + 325) MG": 73 apresentações de tramadol e 27 de codeína deixaram de aparecer como "depende da apresentação".
- Quando o receituário depende da apresentação, os dois documentos aparecem lado a lado, com a condição de cada um.
- Novas páginas de leitura: tipos de receita por lista, medicamentos controlados de A a Z e receita eletrônica com o SNCR (prazo de 3/3/2027, RDC nº 1.046/2026).
- Resumo do produto na página inicial, tabela das listas em HTML, contraste, navegação por teclado e leitores de tela.

## [2.1.1] · 2026-12-21
- Estatísticas de uso agregadas e anônimas com o GoatCounter (sem cookies, sem identificar pessoas), para medir o alcance do projeto. Política de privacidade atualizada com o que é contado e a base legal.

## [2.1.0] · 2026-12-20
- Regras conferidas no texto consolidado do Anvisalegis: Notificações A, B, B2, C2 e Receita de Controle Especial válidas em todo o território nacional; talidomida pela RDC nº 11/2011 (20 dias); lenalidomida e pomalidomida pela RDC nº 735/2022 (20 dias, ou 7 dias do teste de gravidez); termo do prescritor e doses diárias máximas da B2 (RDC nº 50/2014); dados do comprador pela RDC nº 1.000/2025. Matriz de regras com a fonte de cada uma em `docs/matriz-de-regras.md`.
- Adendos aplicados automaticamente pela apresentação lida no código de barras (por exemplo, tramadol até 100 mg por unidade em Receita de Controle Especial); medicamentos registrados à base de Cannabis com THC na Lista A3.
- Gamificação: missão de dispensação no checklist e modo treino com prescrições fictícias, pontos, níveis, sequências e conquistas.
- Logotipo do Lab Coral no cabeçalho, rodapé padronizado com registro no INPI, TRL e contato, política de privacidade e termos de uso.
- SEO: imagem de compartilhamento, cartões sociais, dados estruturados com DOI e registro no INPI, sitemap e robots.

## [2.0.0] · 2026-12-20
- Nova versão web estática, publicada no GitHub Pages, sem servidor, banco de dados ou cadastro.
- Listas do Anexo I da Portaria 344/98 atualizadas pela RDC nº 1.036, de 9 de julho de 2026 (atualização nº 102): 783 substâncias e todos os adendos.
- Nomes comerciais a partir dos dados abertos de medicamentos registrados da Anvisa (958 medicamentos com registro ativo e substância controlada).
- Regras de receituário revisadas: fim das quantidades ampliadas da pandemia de covid-19; saída da Lista C4 (antirretrovirais, excluída em 2016); campos da RDC nº 1.000/2025 (CPF do paciente, sem endereço do paciente); receituário eletrônico e SNCR.
- Alerta automático quando um adendo da lista cita a substância (por exemplo, tramadol até 100 mg por unidade posológica em Receita de Controle Especial).
- Checklist de dispensação interativo e link direto para cada substância ou medicamento.
- Código sob GPL-3.0 com termo de atribuição, `CITATION.cff` e metadados para o Zenodo.
- Versão original em PHP preservada em `legado/php-2022/`, sem credenciais, sessões e registros do servidor.

## [1.0.0] · 2022-01-01
- Versão original em PHP/MySQL, registrada no INPI (BR512023000029-9).

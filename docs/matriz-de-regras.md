# Matriz de regras do SOS344

Revisão de 20 de dezembro de 2026. Cada regra aplicada pelo sistema, com a fonte conferida no texto consolidado do Anvisalegis (pasta `dados/normas/`) ou na norma citada. Esta matriz precisa da validação do responsável técnico antes da divulgação.

Coluna "Situação": **conferida** (lida no texto oficial vigente) ou **a validar** (fonte secundária ou ponto de interpretação).

## 1. Receituário por lista

| Lista | Receituário | Validade | Abrangência | Quantidade máxima | Fonte | Situação |
|---|---|---|---|---|---|---|
| A1, A2, A3 | Notificação de Receita "A" (amarela) | 30 dias | Todo o território nacional (parágrafo único do art. 41 revogado) | 5 ampolas ou 30 dias de tratamento; acima, justificativa com CID ou diagnóstico e posologia | Portaria 344/98, arts. 35, 36, 40, 41, 42 e 43 (RDC 873/2024; RDC 1.000/2025) | conferida |
| B1 | Notificação de Receita "B" (azul) | 30 dias | Todo o território nacional | 5 ampolas ou 60 dias de tratamento; acima, justificativa | Portaria 344/98, arts. 45 e 46 (RDC 1.000/2025) | conferida |
| B2 | Notificação de Receita "B2" (azul) | 30 dias | Todo o território nacional | 30 dias; sibutramina, 60 dias | RDC 58/2007 (RDC 689/2022); RDC 50/2014, art. 5º (RDC 133/2016) | a validar (texto da RDC 58/2007 indisponível no Anvisalegis; validade e abrangência por fonte secundária) |
| C1 | Receita de Controle Especial (2 vias) | 30 dias | Todo o território nacional | 5 ampolas ou 60 dias; antiparkinsonianos e anticonvulsivantes, 6 meses; até 3 substâncias da C1 por receita | Portaria 344/98, arts. 52, 57, 59 e 60 | conferida |
| C2 | Notificação de Receita Especial (branca) + Termo de Consentimento Pós-Informação | 30 dias | Todo o território nacional | 5 ampolas ou 30 dias | Portaria 344/98, art. 50 (RDC 873/2024) | conferida |
| C3 (talidomida) | Notificação de Receita de Talidomida (2 vias) + Termo em 3 vias | 20 dias | Todo o território nacional | 30 dias | RDC 11/2011, arts. 17 a 34 (RDC 873/2024) | conferida |
| C3 (lenalidomida, pomalidomida) | Notificação de Receita da Lista C3 (2 vias) + Termo em 3 vias | 20 dias; 7 dias do teste de gravidez para quem pode engravidar | Todo o território nacional | 1 ciclo, até 30 dias | RDC 735/2022, arts. 16 a 30 (revogou a RDC 191/2017) | conferida |
| C5 | Receita de Controle Especial (2 vias), com os campos da Lei 9.965/2000 | 30 dias | Todo o território nacional | 5 ampolas ou 60 dias | Portaria 344/98, arts. 52 e 59; Lei 9.965/2000, art. 1º | conferida |
| D1 | Receita sem retenção | - | - | - | Portaria 344/98, Lista D1 | conferida |
| D2 | Não se aplica à farmácia | - | - | - | Portaria 344/98, Lista D2 | conferida |
| E, F | Uso proscrito | - | - | - | Portaria 344/98, art. 61 | conferida |

## 2. Requisitos transversais

| Regra | Fonte | Situação |
|---|---|---|
| Paciente identificado com nome e CPF (ou passaporte); endereço do paciente saiu da notificação | Portaria 344/98, arts. 36 e 55, b (RDC 1.000/2025) | conferida |
| Comprador: nome, CPF ou passaporte, endereço completo e telefone | Portaria 344/98, art. 36, i (RDC 1.000/2025) | conferida |
| Uma substância ou um medicamento por notificação | Portaria 344/98, art. 35, § 7º | conferida |
| Emergência em papel não oficial com visto em 72 h; não vale para documento eletrônico | Portaria 344/98, art. 36, §§ 2º e 4º; art. 55, §§ 2º e 3º (só C1) | conferida |
| Notificação e RCE eletrônicas: assinatura qualificada (ITI), numeração e registro no SNCR, uso único | RDC 1.000/2025, arts. 8º, 9º, 10, 13, 15 e 18 | conferida |
| Paciente internado não exige notificação | Portaria 344/98, art. 35, § 6º | conferida |
| B2: Termo de Responsabilidade do Prescritor em 3 vias para anfepramona, femproporex, mazindol e sibutramina | RDC 50/2014, arts. 6º e 11 | conferida |
| B2: doses diárias máximas (femproporex 50 mg, fentermina 60 mg, anfepramona 120 mg, mazindol 3 mg, sibutramina 15 mg) | RDC 50/2014, art. 3º | conferida |
| B2: proibidas associações de anorexígenos | Portaria 344/98, art. 47 | conferida |
| B1: proibidas fórmulas com ansiolíticos associados a simpatolíticos ou parassimpatolíticos | Portaria 344/98, art. 48 | conferida |
| Talidomida: só médico prescreve; só unidade pública dispensadora; 2 métodos contraceptivos, 1 de barreira | RDC 11/2011, arts. 17, 19 e 30 | conferida |
| C5: CID, CPF, endereço e telefone do prescritor e endereço do paciente; retenção por 5 anos | Lei 9.965/2000, art. 1º | conferida |

## 3. Adendos aplicados automaticamente pela apresentação

| Lista e adendo | Condição | Receituário resultante | Como o sistema decide |
|---|---|---|---|
| A1, 2 | difenoxilato até 2,5 mg por unidade, com atropina | Receita de Controle Especial | dose da apresentação |
| A1, 3 | ópio até 5 mg de morfina anidra por mL | Receita de Controle Especial | sempre "depende" (conferir rótulo) |
| A1, 5 | oxicodona em comprimido de liberação controlada até 40 mg | Receita de Controle Especial | forma (LIB PROL/CONTR) e dose |
| A1, 8 | buprenorfina em adesivo transdérmico de matriz | Receita de Controle Especial | forma (ADES TRANSD) |
| A2, 2 | codeína e afins até 100 mg por unidade (até 2,5% nas indivisíveis) | Receita de Controle Especial | dose; em associação com analgésico comum, a menor dose |
| A2, 3 | tramadol até 100 mg por unidade | Receita de Controle Especial | dose; ampola calculada por concentração × volume |
| A2, 4 | dextropropoxifeno até 100 mg | Receita de Controle Especial | dose |
| A2, 5 | nalbufina até 10 mg de cloridrato por unidade | Receita de Controle Especial | dose; ampola por concentração × volume |
| A2, 6 | propiram até 100 mg com metilcelulose | Receita de Controle Especial | dose |
| A3, 2 e 10; F2, 6 | medicamento registrado com derivados de Cannabis (THC até 30 mg/mL) | Notificação de Receita "A" | presença de THC no registro |
| A3, 12 | produto de Cannabis com THC até 0,2% | Receita de Controle Especial | aviso (teor não consta do registro) |
| B1, 2 | fenobarbital, metilfenobarbital, barbital, barbexaclona | Receita de Controle Especial | sempre |
| B1, 9 | perampanel | Receita de Controle Especial | sempre |
| B1, 16 | carisoprodol | Prescrição sem retenção | sempre |
| C1, 2 | loperamida | Prescrição sem retenção | sempre |
| C1, 5 | tetracaína | Prescrição sem retenção | colutórios e soluções para otite externa |
| C1, 7 | benzidamina | Fora do controle especial | pastilha, spray, colutório, gel, pasta de dentes, pó para preparação extemporânea e solução ginecológica |
| C2, 2 | retinoides de uso tópico | Prescrição sem retenção | forma (creme, gel, pomada, loção, tópico) |
| C5, 2 | anabolizantes de uso tópico | Prescrição sem retenção | forma |

Avisos exibidos sem mudar o receituário: cetamina e escetamina só em estabelecimento de saúde (B1, 14 e 15); misoprostol só em hospital cadastrado (C1, 4); tetracaína de uso odontológico (C1, 5); prometazina excluída (C1, 10); canabidiol sintético na C1 (C1, 13); proibição de formas líquidas pediátricas de ópio, difenoxilato e loperamida (A1, 4; C1, 3).

Quando a apresentação não é conhecida (busca pelo nome da substância), o sistema mostra as duas possibilidades e pede a leitura do código de barras ou a conferência da rotulagem. Se a dose estiver acima do limite, vale o receituário da lista.

## 4. Fora da Portaria 344/98, com retenção da receita

| Grupo | Receita | Validade | Fonte |
|---|---|---|---|
| Agonistas de GLP-1: semaglutida, liraglutida, dulaglutida, tirzepatida e lixisenatida, isoladas ou em associação | 2 vias, 2ª via retida, sem modelo específico, todo o território nacional | 90 dias da emissão | RDC nº 471/2021, arts. 6º a 10, com a redação da RDC nº 973/2025; IN nº 360/2025, art. 2º e § 1º |
| Antimicrobianos da lista da IN nº 360/2025 (não os de uso exclusivo hospitalar) | 2 vias, 2ª via retida, sem modelo específico, todo o território nacional | 10 dias da emissão | RDC nº 471/2021; IN nº 360/2025, art. 1º, §§ 1º e 2º |

Tratamento prolongado (mais de 30 dias): a receita com indicação de uso contínuo e quantidade para cada 30 dias serve para novas compras em até 90 dias (RDC nº 471/2021, art. 9º).

A busca que não encontra um nome nunca afirma que o medicamento não é controlado: orienta a conferir grafia, tarja e rotulagem. Erros de grafia geram sugestão, nunca escolha automática.

## 5. Pontos para a validação do responsável técnico

1. B2: validade de 30 dias e abrangência nacional vêm de fonte secundária (RDC 58/2007 com redação da RDC 689/2022), porque o texto não abriu no Anvisalegis.
2. O adendo 4 da Lista C3 ainda cita a RDC 191/2017 "ou norma que vier a substituí-la"; o sistema aplica a RDC 735/2022, que a revogou.
3. Associações com codeína e analgésicos comuns: o sistema considera a menor dose da apresentação como a do opioide e pede conferência na embalagem.
4. A Lei 9.965/2000 ainda exige o endereço do paciente na receita de anabolizantes, mesmo após a RDC 1.000/2025 ter retirado esse campo da Portaria 344/98.

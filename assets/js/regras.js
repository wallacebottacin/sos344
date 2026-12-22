/* SOS344 · regras de prescrição e dispensação por lista da Portaria SVS/MS nº 344/1998.
 * Conferidas em 21/12/2026 no texto consolidado do Anvisalegis (dados/normas/) e nas normas citadas.
 * Cada regra traz a fonte (artigo). A matriz completa está em docs/matriz-de-regras.md.
 */
window.SOS_REGRAS = (function () {
  var PAC = 'Paciente identificado com nome e CPF (ou passaporte, se estrangeiro). Desde a RDC nº 1.000/2025 o endereço do paciente não consta mais da notificação.';
  var COMPRADOR = 'Comprador identificado com nome e CPF (ou passaporte), endereço completo e telefone (Portaria 344/98, art. 36, i).';
  var EMERG_NOTIF = 'Emergência: a receita em papel não oficial pode ser aviada se trouxer diagnóstico ou CID, justificativa do caráter emergencial, data, inscrição no conselho e assinatura identificada; a farmácia anota o comprador e apresenta à autoridade sanitária em até 72 horas para visto. Não se aplica a notificações eletrônicas (art. 36, §§ 2º e 4º).';
  var ELETR_NOTIF = 'Notificação eletrônica: dispensa a receita que acompanha a notificação; a farmácia confere a assinatura eletrônica qualificada no validador do ITI, confere a numeração no SNCR e registra o uso no SNCR, que substitui as anotações no verso. Uso único (RDC nº 1.000/2025, arts. 8º, 9º, 13 e 15).';
  var CK_NOTIF = [
    'Em papel: modelo vigente, ou modelo oficial anterior impresso enquanto ele valia (RDC nº 1.000/2025)',
    'Em papel: acompanhada da receita, que é devolvida carimbada ao paciente (art. 35, caput e § 5º)',
    'Eletrônica: assinatura qualificada validada no ITI e numeração conferida no SNCR',
    'Dentro do prazo de validade, contado da data de emissão',
    'Paciente: nome e CPF (ou passaporte)',
    'Uma única substância ou um único medicamento por notificação (art. 35, § 7º)',
    'Medicamento (DCB ou nome), dosagem ou concentração, forma farmacêutica, quantidade em algarismos e por extenso e posologia, sem emenda ou rasura',
    'Quantidade dentro do limite, ou acima dele com justificativa do prescritor (CID ou diagnóstico e posologia)',
    'Prescritor identificado, com inscrição no conselho e UF, e assinatura',
    'Comprador: nome, CPF (ou passaporte), endereço completo e telefone',
    'Dispensação registrada (estabelecimento, responsável, data e quantidade aviada) no verso ou no SNCR',
    'Notificação retida e movimentação escriturada (SNGPC)'
  ];
  var CK_RCE = [
    'Receita de Controle Especial: em papel, 2 vias (1ª retida, 2ª devolvida ao paciente); eletrônica, via única com assinatura qualificada',
    'Dentro do prazo de validade (30 dias da emissão)',
    'Emitente identificado (nome, conselho e UF; ou instituição com CNPJ ou CNES, endereço e telefone)',
    'Paciente: nome e CPF (ou passaporte)',
    'Medicamento (DCB ou nome), dosagem ou concentração, forma farmacêutica, quantidade em algarismos e por extenso e posologia',
    'Quantidade dentro do limite, ou acima dele com justificativa (CID ou diagnóstico e posologia) nas duas vias',
    'Data e assinatura do prescritor',
    'Quantidade aviada anotada no verso da via retida (ou registro no SNCR, se eletrônica)',
    'Movimentação escriturada (SNGPC)'
  ];
  var R = {
    A: {
      tipo: 'Notificação de Receita "A"', cor: '#fffe7c', corNome: 'amarela', retem: true, sigla: 'NRA',
      validade: '30 dias a partir da emissão', abrangencia: 'Todo o território nacional.',
      quantidade: 'Até 5 ampolas ou, nas demais formas, até 30 dias de tratamento. Acima disso, justificativa do prescritor com CID ou diagnóstico e posologia, entregue com a notificação.',
      substancias: '1 substância ou 1 medicamento por notificação', extras: [PAC, COMPRADOR, EMERG_NOTIF, ELETR_NOTIF, 'A farmácia envia as notificações "A" à autoridade sanitária até o dia 15 do mês seguinte (art. 42).'],
      base: 'Portaria SVS/MS nº 344/1998, arts. 35, 36, 40, 41, 42 e 43, com redação da RDC nº 873/2024 e da RDC nº 1.000/2025', check: CK_NOTIF
    },
    B1: {
      tipo: 'Notificação de Receita "B"', cor: '#c2e8f9', corNome: 'azul', retem: true, sigla: 'NRB',
      validade: '30 dias a partir da emissão', abrangencia: 'Todo o território nacional (RDC nº 1.000/2025).',
      quantidade: 'Até 5 ampolas ou, nas demais formas, até 60 dias de tratamento. Acima disso, justificativa do prescritor com CID ou diagnóstico e posologia.',
      substancias: '1 substância ou 1 medicamento por notificação', extras: [PAC, COMPRADOR, EMERG_NOTIF, ELETR_NOTIF, 'É proibida a prescrição e o aviamento de fórmulas que associem ansiolíticos a simpatolíticos ou parassimpatolíticos (art. 48).'],
      base: 'Portaria SVS/MS nº 344/1998, arts. 35, 36, 45, 46 e 48, com redação da RDC nº 1.000/2025', check: CK_NOTIF
    },
    B2: {
      tipo: 'Notificação de Receita "B2"', cor: '#c2e8f9', corNome: 'azul', retem: true, sigla: 'NRB2',
      validade: '30 dias a partir da emissão', abrangencia: 'Todo o território nacional (RDC nº 689/2022).',
      quantidade: 'Até 30 dias de tratamento; para sibutramina, até 60 dias. É vedado prescrever acima das doses diárias recomendadas: femproporex 50 mg/dia, fentermina 60 mg/dia, anfepramona 120 mg/dia, mazindol 3 mg/dia, sibutramina 15 mg/dia.',
      substancias: '1 substância por notificação; proibida a associação de anorexígenos entre si ou com ansiolíticos, diuréticos, hormônios, laxantes ou outras substâncias com ação medicamentosa (art. 47)',
      extras: ['Exige o Termo de Responsabilidade do Prescritor, em 3 vias, assinado também pelo paciente; a farmácia preenche seus campos, retém uma via e entrega outra ao paciente (RDC nº 50/2014, arts. 6º e 11).', 'Fórmulas manipuladas só quando o prescritor indicar a manipulação em receituário próprio, e apenas de substâncias presentes em medicamentos registrados (RDC nº 50/2014, arts. 4º e 9º).', PAC, COMPRADOR, ELETR_NOTIF],
      base: 'Portaria SVS/MS nº 344/1998, art. 47; RDC nº 58/2007 (com RDC nº 689/2022); RDC nº 50/2014 (com RDC nº 133/2016); RDC nº 1.000/2025', check: CK_NOTIF.concat(['Termo de Responsabilidade do Prescritor em 3 vias, assinado pelo prescritor e pelo paciente', 'Dose diária dentro da DDR da RDC nº 50/2014'])
    },
    C1: {
      tipo: 'Receita de Controle Especial', cor: '#ffffff', corNome: 'branca, em 2 vias', retem: true, sigla: 'RCE',
      validade: '30 dias a partir da emissão', abrangencia: 'Todo o território nacional.',
      quantidade: 'Até 5 ampolas ou, nas demais formas, até 60 dias de tratamento. Antiparkinsonianos e anticonvulsivantes: até 6 meses. Acima disso, justificativa com CID ou diagnóstico e posologia, datada e assinada nas duas vias.',
      substancias: 'Até 3 substâncias da Lista C1 por receita', extras: ['Emergência: receita em papel não privativo, com diagnóstico ou CID, justificativa, data, inscrição no conselho e assinatura; a farmácia anota o comprador e apresenta à autoridade sanitária em até 72 horas. Não se aplica à receita eletrônica (art. 55, §§ 2º e 3º).', 'Receita de Controle Especial eletrônica: assinatura qualificada, via única; até 3/3/2027 pode ser emitida sem numeração do SNCR (RDC nº 1.000/2025, arts. 8º, 10 e 18).'],
      base: 'Portaria SVS/MS nº 344/1998, arts. 52, 53, 55, 57, 59 e 60, com redação da RDC nº 1.000/2025', check: CK_RCE
    },
    C2: {
      tipo: 'Notificação de Receita Especial (retinoides de uso sistêmico)', cor: '#ffffff', corNome: 'branca', retem: true, sigla: 'NRE',
      validade: '30 dias a partir da emissão', abrangencia: 'Todo o território nacional (RDC nº 873/2024).',
      quantidade: 'Até 5 ampolas ou, nas demais formas, até 30 dias de tratamento.',
      substancias: '1 substância ou 1 medicamento por notificação',
      extras: ['Acompanhada do Termo de Consentimento Pós-Informação, que pode ser eletrônico com assinatura válida do prescritor e do paciente (art. 50, §§ 2º e 3º).', 'A notificação traz o símbolo da mulher grávida cortada ao meio com a advertência sobre defeitos no feto (art. 36, f).', PAC, COMPRADOR, ELETR_NOTIF],
      base: 'Portaria SVS/MS nº 344/1998, arts. 35, 36 e 50, com redação da RDC nº 873/2024 e da RDC nº 1.000/2025', check: CK_NOTIF.concat(['Termo de Consentimento Pós-Informação assinado'])
    },
    C3_TALIDOMIDA: {
      tipo: 'Notificação de Receita de Talidomida', cor: '#ffffff', corNome: 'branca, em 2 vias', retem: true, sigla: 'NRT',
      validade: '20 dias a partir da emissão', abrangencia: 'Todo o território nacional (RDC nº 873/2024).',
      quantidade: 'Até 30 dias de tratamento por notificação.',
      substancias: 'Somente talidomida',
      extras: ['Dispensação apenas por farmacêutico de unidade pública dispensadora credenciada, sem fracionar a embalagem secundária. A 1ª via volta carimbada ao paciente e a 2ª fica retida (RDC nº 11/2011, arts. 30 a 34).', 'Termo de Responsabilidade/Esclarecimento em 3 vias, assinado pelo prescritor e pelo paciente. Pessoas que podem engravidar: exclusão de gravidez por método sensível e 2 métodos contraceptivos, sendo 1 de barreira (arts. 19 e 20).', 'Prescrição apenas por médico inscrito no CRM (art. 17).'],
      base: 'RDC nº 11/2011, arts. 17 a 34, com redação da RDC nº 873/2024 e da RDC nº 1.000/2025', check: ['Notificação de Receita de Talidomida, 2 vias, dentro de 20 dias', 'Termo de Responsabilidade/Esclarecimento em 3 vias assinado', 'Quantidade até 30 dias', 'Para pessoas que podem engravidar: exclusão de gravidez e 2 métodos contraceptivos', 'Embalagem secundária preenchida pelo farmacêutico e não fracionada', '1ª via devolvida carimbada ao paciente; 2ª via retida', 'Escrituração no livro de registro da Lista C3']
    },
    C3: {
      tipo: 'Notificação de Receita da Lista C3 (lenalidomida, pomalidomida)', cor: '#ffffff', corNome: 'branca, em 2 vias', retem: true, sigla: 'NRC3',
      validade: '20 dias a partir da emissão; para pessoas com potencial de engravidar, 7 dias a partir da data do teste de gravidez', abrangencia: 'Todo o território nacional.',
      quantidade: 'Até 1 ciclo de tratamento, sem ultrapassar 30 dias.',
      substancias: 'Somente medicamentos da Lista C3 (exceto talidomida)',
      extras: ['Termo de Responsabilidade e Esclarecimento em 3 vias (paciente, estabelecimento dispensador e prontuário). A 1ª via da notificação volta ao paciente com o registro da dispensação e a 2ª fica retida (RDC nº 735/2022, arts. 27 e 30).', 'Programa de Prevenção de Gravidez do detentor do registro: teste de gravidez antes da prescrição e a cada 4 semanas (a cada 2 semanas em ciclos irregulares) e contracepção de 4 semanas antes até 30 dias após o tratamento.'],
      base: 'RDC nº 735/2022, arts. 16 a 30; Portaria 344/98, Lista C3, adendo 4', check: ['Notificação da Lista C3, 2 vias, dentro da validade (20 dias; 7 dias do teste de gravidez para quem pode engravidar)', 'Termo de Responsabilidade e Esclarecimento em 3 vias', 'Quantidade até 1 ciclo e até 30 dias', 'Teste de gravidez e contracepção conforme o Programa de Prevenção de Gravidez', '1ª via devolvida ao paciente; 2ª via retida', 'Escrituração no livro de registro da Lista C3']
    },
    C5: {
      tipo: 'Receita de Controle Especial', cor: '#ffffff', corNome: 'branca, em 2 vias', retem: true, sigla: 'RCE',
      validade: '30 dias a partir da emissão', abrangencia: 'Todo o território nacional.',
      quantidade: 'Até 5 ampolas ou, nas demais formas, até 60 dias de tratamento. Acima disso, justificativa com CID ou diagnóstico e posologia.',
      substancias: 'Sem limite específico de número de substâncias na Portaria',
      extras: ['Anabolizantes: a receita deve trazer identificação do profissional, número no conselho (CRM ou CRO), CPF, endereço e telefone profissionais, nome e endereço do paciente e o CID; a farmácia retém a receita por 5 anos (Lei nº 9.965/2000, art. 1º). A lei exige o endereço do paciente mesmo após a RDC nº 1.000/2025.', 'Medicamentos de uso tópico da lista: venda sob prescrição sem retenção (Lista C5, adendo 2).'],
      base: 'Portaria SVS/MS nº 344/1998, arts. 52, 55 e 59; Lei nº 9.965/2000', check: CK_RCE.concat(['CID, CPF, endereço e telefone do prescritor e endereço do paciente (Lei nº 9.965/2000)'])
    },
    RCE_ADENDO: {
      tipo: 'Receita de Controle Especial', cor: '#ffffff', corNome: 'branca, em 2 vias', retem: true, sigla: 'RCE',
      validade: '30 dias a partir da emissão', abrangencia: 'Todo o território nacional.',
      quantidade: 'Segue os limites da Receita de Controle Especial: até 5 ampolas ou, nas demais formas, até 60 dias de tratamento; acima disso, justificativa com CID ou diagnóstico e posologia.',
      substancias: 'Conforme a Receita de Controle Especial',
      extras: ['Enquadramento por adendo: a rotulagem e a bula trazem a frase "VENDA SOB PRESCRIÇÃO MÉDICA - SÓ PODE SER VENDIDO COM RETENÇÃO DA RECEITA". Confira na embalagem.', 'Os adendos das Listas A1, A2 e B1 seguem os campos obrigatórios do art. 55 da Portaria 344/98.'],
      base: 'Portaria SVS/MS nº 344/1998, art. 55 e adendos da lista', check: CK_RCE
    },
    SEM_RETENCAO: {
      tipo: 'Receita sem retenção', cor: '#ffffff', corNome: 'receita comum', retem: false, sigla: 'RS',
      validade: 'Sem prazo especial da Portaria 344', abrangencia: 'Todo o território nacional.',
      quantidade: 'Sem limite específico da Portaria 344.', substancias: 'Sem limite específico',
      extras: ['Venda sob prescrição médica, sem retenção da receita, por força de adendo da lista.'],
      base: 'Portaria SVS/MS nº 344/1998, adendos da lista', check: ['Receita válida, com paciente e prescritor identificados', 'Orientação de uso']
    },
    FORA: {
      tipo: 'Fora do controle especial', cor: '#ffffff', corNome: 'não exige receituário da Portaria 344/98', retem: false, sigla: 'FORA',
      validade: 'Não se aplica', abrangencia: 'Todo o território nacional.', quantidade: 'Sem limite da Portaria 344.', substancias: '',
      extras: ['O medicamento fica fora das exigências da Portaria 344/98 por força de adendo da lista. Siga a tarja e a rotulagem do produto (venda livre ou sob prescrição).'],
      base: 'Portaria SVS/MS nº 344/1998, adendos da lista', check: ['Forma farmacêutica conferida na embalagem', 'Orientação de uso']
    },
    D1: {
      tipo: 'Receita médica sem retenção', cor: '#ffffff', corNome: 'comum', retem: false, sigla: 'RS',
      validade: 'Sem prazo especial da Portaria 344', abrangencia: 'Todo o território nacional.',
      quantidade: 'Sem limite específico da Portaria 344.', substancias: 'Sem limite específico',
      extras: ['Lista D1 (precursores): sujeita à receita médica sem retenção.'],
      base: 'Portaria SVS/MS nº 344/1998, Lista D1', check: ['Receita válida, com paciente e prescritor identificados', 'Orientação de uso']
    },
    D2: { tipo: 'Não se aplica à dispensação em farmácia', proibido: 'Insumo químico controlado pelo Ministério da Justiça e Segurança Pública. Não é medicamento dispensado em farmácia.', base: 'Portaria SVS/MS nº 344/1998, Lista D2' },
    E: { tipo: 'Uso proscrito', proibido: 'Planta ou fungo proscrito: não pode ser prescrito nem manipulado (art. 61). Os adendos trazem exceções para medicamentos e produtos de Cannabis regularizados.', base: 'Portaria SVS/MS nº 344/1998, art. 61 e Lista E' },
    F: { tipo: 'Uso proscrito no Brasil', proibido: 'Substância de uso proscrito: não pode ser prescrita nem manipulada (art. 61).', base: 'Portaria SVS/MS nº 344/1998, art. 61 e Lista F' }
  };

  /* Adendos que mudam o receituário. Chaves normalizadas (sem acento, minúsculas).
   * mg: limite por unidade posológica (inclusive); formas: exige a forma farmacêutica. */
  var ADENDOS = [
    { l: 'A1', ad: '2', s: ['difenoxilato'], mg: 2.5, vira: 'RCE_ADENDO', cond: 'até 2,5 mg de difenoxilato por unidade posológica, associado a atropina (pelo menos 1% da quantidade de difenoxilato)' },
    { l: 'A1', ad: '3', s: ['opio'], vira: 'RCE_ADENDO', cond: 'preparações de ópio com até 5 mg de morfina anidra por mL (até 50 mg de ópio)', manual: true },
    { l: 'A1', ad: '5', s: ['oxicodona'], mg: 40, formas: /lib(era[cç][aã]o)?\s*(prol|contr|ret)|\bLP\b|\bLC\b|\bCOM\b.*\bLIB\b/i, vira: 'RCE_ADENDO', cond: 'comprimidos de liberação controlada com até 40 mg por unidade' },
    { l: 'A1', ad: '8', s: ['buprenorfina'], formas: /ades(ivo)?\s*transd|transd[eé]rm|\bADES\b/i, vira: 'RCE_ADENDO', cond: 'adesivo transdérmico em matriz polimérica (sem reservatório)' },
    { l: 'A2', ad: '2', s: ['acetildiidrocodeina', 'codeina', 'diidrocodeina', 'etilmorfina', 'folcodina', 'nicodicodina', 'norcodeina'], mg: 100, pct: 2.5, vira: 'RCE_ADENDO', cond: 'até 100 mg do entorpecente por unidade posológica (e até 2,5% nas formas indivisíveis)' },
    { l: 'A2', ad: '3', s: ['tramadol'], mg: 100, vira: 'RCE_ADENDO', cond: 'até 100 mg de tramadol por unidade posológica' },
    { l: 'A2', ad: '4', s: ['dextropropoxifeno'], mg: 100, pct: 2.5, vira: 'RCE_ADENDO', cond: 'até 100 mg por unidade posológica (e até 2,5% nas formas indivisíveis)' },
    { l: 'A2', ad: '5', s: ['nalbufina'], mg: 10, vira: 'RCE_ADENDO', cond: 'até 10 mg de cloridrato de nalbufina por unidade posológica' },
    { l: 'A2', ad: '6', s: ['propiram'], mg: 100, vira: 'RCE_ADENDO', cond: 'até 100 mg de propiram por unidade posológica, com pelo menos igual quantidade de metilcelulose' },
    { l: 'B1', ad: '2', s: ['fenobarbital', 'metilfenobarbital', 'barbital', 'barbexaclona'], vira: 'RCE_ADENDO', cond: 'todos os medicamentos com essas substâncias', sempre: true },
    { l: 'B1', ad: '9', s: ['perampanel'], vira: 'RCE_ADENDO', cond: 'todos os medicamentos com perampanel', sempre: true },
    { l: 'B1', ad: '16', s: ['carisoprodol'], vira: 'SEM_RETENCAO', cond: 'todos os medicamentos com carisoprodol', sempre: true },
    { l: 'C1', ad: '2', s: ['loperamida'], vira: 'SEM_RETENCAO', cond: 'todos os medicamentos com loperamida', sempre: true },
    { l: 'C1', ad: '7', s: ['benzidamina'], formas: /\b(PAS|PASTILHA|DROPS?|COLUT|SPR|SPRAY|PO|P[OÓ]|GIN|VAG|GEL|DENT)\b/i, vira: 'FORA', cond: 'pastilha, spray, colutório, gel, pasta de dentes, pó para preparação extemporânea e solução ginecológica' },
    { l: 'C1', ad: '5', s: ['tetracaina'], formas: /\b(OTO|OTOL|COLUT)\b/i, vira: 'SEM_RETENCAO', cond: 'colutórios e soluções para otite externa (uso otorrinolaringológico)' },
    { l: 'C2', ad: '2', s: ['*'], formas: /\b(CREM|GEL|POM|LOC|SOL TOP|USO TOP|DERM|TOP)\b/i, vira: 'SEM_RETENCAO', cond: 'medicamentos de uso tópico' },
    { l: 'C5', ad: '2', s: ['*'], exceto: ['somatropina', 'somapacitana', 'somatrogona', 'nandrolona'], formas: /\b(CREM|GEL|POM|LOC|DERM|TOP)\b/i, vira: 'SEM_RETENCAO', cond: 'medicamentos de uso tópico' }
  ];
  var AVISOS = [
    { l: 'B1', ad: '14', s: ['cetamina', 'escetamina'], t: 'Dispensação e uso permitidos somente em estabelecimentos de saúde (Lista B1, adendo 14).' },
    { l: 'B1', ad: '15', s: ['escetamina'], t: 'O spray nasal deve ser administrado em estabelecimento de saúde, sob observação, até o paciente estar clinicamente estável (Lista B1, adendo 15).' },
    { l: 'C1', ad: '4', s: ['misoprostol'], t: 'Compra e uso permitidos apenas em estabelecimentos hospitalares cadastrados na autoridade sanitária (Lista C1, adendo 4).' },
    { l: 'C1', ad: '5', s: ['tetracaina'], t: 'Tetracaína: uso tópico odontológico isolado, venda sem prescrição; uso otorrinolaringológico (colutórios e soluções para otite externa), prescrição sem retenção; uso oftálmico, prescrição com retenção (Lista C1, adendo 5).' },
    { l: 'C1', ad: '7', s: ['benzidamina'], t: 'Benzidamina em pó para preparação extemporânea, solução ginecológica, spray, pastilha, colutório, pasta de dentes e gel está fora do controle; o uso sistêmico é proibido (Lista C1, adendo 7).' },
    { l: 'C1', ad: '10', s: ['prometazina'], t: 'A prometazina está fora das disposições da Portaria 344/98 (Lista C1, adendo 10).' },
    { l: 'C1', ad: '13', s: ['canabidiol'], t: 'Canabidiol: a Lista C1 vale só para o canabidiol sintético, sem outro componente controlado (Lista C1, adendo 13). Produtos de Cannabis (RDC nº 1.015/2026) e medicamentos à base de Cannabis seguem a Lista A3 (adendo 10): Receita de Controle Especial se o teor de THC for de até 0,2% (adendo 12); acima disso, Notificação de Receita "A".' },
    { l: 'F2', ad: '6', s: ['thc'], t: 'THC é de uso proscrito, mas os medicamentos registrados na Anvisa com derivados de Cannabis (até 30 mg/mL de THC e 30 mg/mL de CBD) seguem a Lista A3, com Notificação de Receita "A" (Lista A3, adendos 2 e 10; Lista F2, adendo 6). Produtos de Cannabis com THC até 0,2%: Receita de Controle Especial (Lista A3, adendo 12).' },
    { l: 'A1', ad: '4', s: ['opio', 'difenoxilato'], t: 'Proibidos o comércio e a manipulação de medicamentos com ópio, derivados sintéticos ou difenoxilato em forma líquida ou xarope para uso pediátrico (Lista A1, adendo 4).' },
    { l: 'C1', ad: '3', s: ['loperamida'], t: 'Proibidos o comércio e a manipulação de medicamentos com loperamida em forma líquida ou xarope para uso pediátrico (Lista C1, adendo 3).' },
    { l: 'C3', ad: '4', s: ['lenalidomida', 'pomalidomida'], t: 'O adendo 4 da Lista C3 ainda cita a RDC nº 191/2017 "ou norma que vier a substituí-la". A RDC nº 191/2017 foi revogada pela RDC nº 735/2022, que é a norma aplicada aqui.' }
  ];
  var grupo = { A1: 'A', A2: 'A', A3: 'A', F1: 'F', F2: 'F', F3: 'F', F4: 'F' };
  return {
    regra: function (lista, chaves) {
      if (lista === 'C3' && chaves && chaves.indexOf('talidomida') >= 0) return R.C3_TALIDOMIDA;
      return R[grupo[lista] || lista];
    },
    porChave: function (k) { return R[k]; },
    adendos: ADENDOS, avisos: AVISOS,
    nomes: {
      A1: 'Entorpecentes', A2: 'Entorpecentes de uso permitido somente em concentrações especiais', A3: 'Psicotrópicos',
      B1: 'Psicotrópicos', B2: 'Psicotrópicos anorexígenos', C1: 'Outras substâncias sujeitas a controle especial',
      C2: 'Retinoides', C3: 'Imunossupressores', C5: 'Anabolizantes', D1: 'Precursores de entorpecentes e/ou psicotrópicos',
      D2: 'Insumos químicos', E: 'Plantas e fungos proscritos', F1: 'Entorpecentes de uso proscrito', F2: 'Psicotrópicos de uso proscrito',
      F3: 'Precursores de uso proscrito', F4: 'Outras substâncias de uso proscrito'
    },
    revisao: '21 de dezembro de 2026'
  };
})();

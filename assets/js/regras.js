/* SOS344 · regras de prescrição e dispensação por lista da Portaria SVS/MS nº 344/1998.
 * Revisado em dezembro de 2026. Cada regra traz a base legal; confira sempre o texto vigente.
 * Normas consideradas: Portaria SVS/MS nº 344/1998 e Portaria SVS/MS nº 6/1999; RDC nº 1.000/2025
 * (modelos de receituário, CPF do paciente e receituário eletrônico, em vigor desde 13/02/2026);
 * RDC nº 873/2024 (SNCR); RDC nº 58/2007 e nº 50/2014 (anorexígenos); RDC nº 11/2011 (talidomida);
 * RDC nº 191/2017 (lenalidomida); Lei nº 9.965/2000 (anabolizantes).
 */
window.SOS_REGRAS = (function () {
  var CAMPOS_RDC1000 = 'Identificação do paciente: nome completo e CPF (ou passaporte, se estrangeiro; "não possui" quando não houver). Desde a RDC nº 1.000/2025 o endereço do paciente não é mais exigido na notificação.';
  var EMERGENCIA = 'Em emergência, a prescrição pode ser feita em papel não oficial, com diagnóstico ou CID, justificativa do caráter emergencial, data, inscrição no conselho e assinatura identificada. A farmácia deve apresentá-la à autoridade sanitária local em até 72 horas para visto.';
  var CHECK_NOTIF = [
    'Notificação no modelo vigente (RDC nº 1.000/2025) ou em modelo impresso até 12/02/2026',
    'Numeração concedida pela vigilância sanitária; se eletrônica, conferir pelo QR code no SNCR',
    'Dentro do prazo de validade, contado da data de emissão',
    'Paciente identificado com nome completo e CPF (ou passaporte / "não possui")',
    'Uma única substância (ou um único medicamento) por notificação',
    'Medicamento, concentração, forma farmacêutica, quantidade (em algarismos e por extenso) e posologia',
    'Quantidade dentro do limite, ou acima dele com CID/diagnóstico e justificativa do prescritor',
    'Identificação e assinatura do prescritor, com inscrição no conselho profissional',
    'Comprador identificado e dados da dispensação (quantidade, lote, farmacêutico) registrados no verso ou em carimbo',
    'Notificação retida e movimentação registrada no SNGPC (ou livro, quando aplicável)'
  ];
  var CHECK_RCE = [
    'Receita de Controle Especial em 2 vias (1ª via retida, 2ª via orientação ao paciente)',
    'Dentro do prazo de validade (30 dias da emissão)',
    'Paciente identificado conforme o modelo vigente (RDC nº 1.000/2025)',
    'Até 3 substâncias da lista por receita',
    'Medicamento, concentração, forma farmacêutica, quantidade e posologia',
    'Quantidade dentro do limite, ou acima dele com CID/diagnóstico e justificativa',
    'Identificação e assinatura do prescritor',
    'Em genéricos, nome do fabricante anotado no campo de dispensação',
    'Dados da dispensação registrados e 1ª via retida; movimentação no SNGPC'
  ];
  var R = {
    A: {
      tipo: 'Notificação de Receita "A"', cor: '#f6e36b', corNome: 'amarela', retem: true,
      validade: '30 dias a partir da emissão', abrangencia: 'Todo o território nacional. Quando dispensada em outra UF, deve vir acompanhada de receita com justificativa do uso.',
      quantidade: 'Até 5 ampolas ou, nas demais formas, até 30 dias de tratamento. Acima disso, o prescritor deve informar CID ou diagnóstico e justificar.',
      substancias: '1 substância por notificação', extras: [CAMPOS_RDC1000, EMERGENCIA],
      base: 'Portaria SVS/MS nº 344/1998, arts. 35, 36, 41 e 43; RDC nº 1.000/2025', check: CHECK_NOTIF
    },
    B1: {
      tipo: 'Notificação de Receita "B"', cor: '#8cc4ec', corNome: 'azul', retem: true,
      validade: '30 dias a partir da emissão', abrangencia: 'Somente na unidade federativa que concedeu a numeração.',
      quantidade: 'Até 5 ampolas ou, nas demais formas, até 60 dias de tratamento. Acima disso, CID ou diagnóstico e justificativa.',
      substancias: '1 substância por notificação', extras: [CAMPOS_RDC1000, EMERGENCIA],
      base: 'Portaria SVS/MS nº 344/1998, arts. 35, 36, 45 e 46; RDC nº 1.000/2025', check: CHECK_NOTIF
    },
    B2: {
      tipo: 'Notificação de Receita "B2"', cor: '#8cc4ec', corNome: 'azul', retem: true,
      validade: '30 dias a partir da emissão', abrangencia: 'Somente na unidade federativa que concedeu a numeração.',
      quantidade: 'Quantidade para no máximo 30 dias de tratamento, respeitadas as doses máximas diárias fixadas para cada anorexígeno.',
      substancias: '1 substância por notificação; proibida a associação com outros medicamentos na mesma prescrição ou fórmula',
      extras: ['A sibutramina exige o Termo de Responsabilidade do Prescritor, que acompanha a notificação.', CAMPOS_RDC1000],
      base: 'Portaria SVS/MS nº 344/1998; RDC nº 58/2007; RDC nº 50/2014; RDC nº 1.000/2025', check: CHECK_NOTIF.concat(['Para sibutramina: Termo de Responsabilidade do Prescritor preenchido e assinado'])
    },
    C1: {
      tipo: 'Receita de Controle Especial', cor: '#ffffff', corNome: 'branca, em 2 vias', retem: true,
      validade: '30 dias a partir da emissão', abrangencia: 'Todo o território nacional.',
      quantidade: 'Até 5 ampolas ou, nas demais formas, até 60 dias de tratamento. Antiparkinsonianos e anticonvulsivantes: até 6 meses. Acima disso, CID ou diagnóstico e justificativa nas duas vias.',
      substancias: 'Até 3 substâncias da lista por receita', extras: [EMERGENCIA, 'Alguns medicamentos da lista exigem termo próprio (por exemplo, mavacanteno, com Termo de Responsabilidade e teste de gravidez).'],
      base: 'Portaria SVS/MS nº 344/1998, arts. 52, 55, 57, 59 e 60; RDC nº 1.000/2025', check: CHECK_RCE
    },
    C2: {
      tipo: 'Notificação de Receita Especial para retinoides de uso sistêmico', cor: '#ffffff', corNome: 'branca', retem: true,
      validade: '30 dias a partir da emissão', abrangencia: 'Somente na unidade federativa onde foi emitida.',
      quantidade: 'Até 5 ampolas ou, nas demais formas, até 30 dias de tratamento.',
      substancias: '1 substância por notificação', extras: ['Acompanhada do Termo de Consentimento Pós-Informação assinado pelo paciente. Para pessoas que podem engravidar, o prescritor deve garantir a exclusão de gravidez e o uso de contracepção eficaz.', 'Preparações de uso tópico seguem regra própria descrita nos adendos da lista.', CAMPOS_RDC1000],
      base: 'Portaria SVS/MS nº 344/1998, art. 50; RDC nº 1.000/2025', check: CHECK_NOTIF.concat(['Termo de Consentimento Pós-Informação assinado'])
    },
    C3: {
      tipo: 'Notificação de Receita específica (talidomida, lenalidomida ou pomalidomida)', cor: '#ffffff', corNome: 'branca', retem: true,
      validade: 'Talidomida: 20 dias a partir da emissão (RDC nº 11/2011). Lenalidomida e pomalidomida: conforme norma específica.', abrangencia: 'Somente na unidade federativa onde foi emitida.',
      quantidade: 'Talidomida: até 30 dias de tratamento por notificação. Lenalidomida e pomalidomida: conforme norma específica, com limites menores para pessoas que podem engravidar.',
      substancias: 'Somente o medicamento da notificação', extras: ['Exige Termo de Responsabilidade/Esclarecimento. A talidomida é dispensada apenas por unidades públicas cadastradas. Para pessoas que podem engravidar: exclusão de gravidez e dois métodos contraceptivos, um deles de barreira.'],
      base: 'Portaria SVS/MS nº 344/1998, art. 49; RDC nº 11/2011; RDC nº 191/2017', check: CHECK_NOTIF.concat(['Termo de Responsabilidade/Esclarecimento em 3 vias', 'Prescritor cadastrado na vigilância sanitária (talidomida)'])
    },
    C5: {
      tipo: 'Receita de Controle Especial', cor: '#ffffff', corNome: 'branca, em 2 vias', retem: true,
      validade: '30 dias a partir da emissão', abrangencia: 'Todo o território nacional.',
      quantidade: 'Até 5 ampolas ou, nas demais formas, até 60 dias de tratamento.',
      substancias: 'Até 3 substâncias por receita', extras: ['Para anabolizantes, a receita deve trazer o CID e a identificação completa do prescritor (nome, inscrição no conselho, CPF, endereço e telefone).'],
      base: 'Portaria SVS/MS nº 344/1998; Lei nº 9.965/2000; RDC nº 1.000/2025', check: CHECK_RCE.concat(['CID informado e identificação completa do prescritor (Lei nº 9.965/2000)'])
    },
    D1: {
      tipo: 'Receita médica sem retenção', cor: '#ffffff', corNome: 'comum', retem: false,
      validade: 'Sem prazo especial da Portaria 344', abrangencia: 'Todo o território nacional.',
      quantidade: 'Sem limite específico da Portaria 344.',
      substancias: 'Sem limite específico', extras: ['Substâncias precursoras. Medicamentos com efedrina ou pseudoefedrina podem ter regras próprias de venda; veja os adendos.'],
      base: 'Portaria SVS/MS nº 344/1998, Lista D1', check: ['Receita válida, com identificação do paciente e do prescritor', 'Orientar o uso e conferir indicação']
    },
    D2: { tipo: 'Não se aplica à dispensação em farmácia', proibido: 'Insumo químico controlado pelo Ministério da Justiça e Segurança Pública (Polícia Federal). Não é medicamento dispensado em farmácia.', base: 'Portaria SVS/MS nº 344/1998, Lista D2' },
    E: { tipo: 'Uso proscrito', proibido: 'Planta ou fungo proscrito no Brasil. Observe os adendos da lista, que trazem exceções (por exemplo, produtos de Cannabis regulados por norma própria).', base: 'Portaria SVS/MS nº 344/1998, Lista E' },
    F: { tipo: 'Uso proscrito no Brasil', proibido: 'Substância de uso proscrito no Brasil: não pode ser prescrita nem dispensada.', base: 'Portaria SVS/MS nº 344/1998, Lista F' }
  };
  var grupo = { A1: 'A', A2: 'A', A3: 'A', F1: 'F', F2: 'F', F3: 'F', F4: 'F' };
  return {
    regra: function (lista) { return R[grupo[lista] || lista]; },
    nomes: {
      A1: 'Entorpecentes', A2: 'Entorpecentes de uso permitido somente em concentrações especiais', A3: 'Psicotrópicos',
      B1: 'Psicotrópicos', B2: 'Psicotrópicos anorexígenos', C1: 'Outras substâncias sujeitas a controle especial',
      C2: 'Retinoides', C3: 'Imunossupressores', C5: 'Anabolizantes', D1: 'Precursores de entorpecentes e/ou psicotrópicos',
      D2: 'Insumos químicos', E: 'Plantas e fungos proscritos', F1: 'Entorpecentes de uso proscrito', F2: 'Psicotrópicos de uso proscrito',
      F3: 'Precursores de uso proscrito', F4: 'Outras substâncias de uso proscrito'
    },
    revisao: 'dezembro de 2026'
  };
})();

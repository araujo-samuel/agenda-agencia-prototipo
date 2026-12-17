/* Dados 100% fictícios. Empresas, pessoas, CNPJ, telefones, valores e números inventados. */
window.HOJE = '2026-12-17'; // data fixa do protótipo
window.dadosIniciais = function () {
  var base = [
    /* id, nome, responsável, mensal, diaVenc, início, fim, vídeos/mês, serviços, anexo */
    [1,'Studio Maria Flores','Maria Flores',2800,5,'2026-02-01','2027-01-31',8,['Gravação quinzenal','Edição de vídeos curtos','Calendário de publicações'],true],
    [2,'Clínica Sorriso Vivo','Dr. Paulo Lima',3500,10,'2026-05-01','2027-04-30',10,['Posts e stories','Vídeo institucional','Gestão do Instagram'],true],
    [3,'Academia Ritmo Forte','Carla Mendes',2200,20,'2026-01-10','2026-12-31',6,['Vídeos de treino','Artes para promoções'],true],
    [4,'Doces da Lia','Lia Andrade',1200,15,'2026-07-01','2027-06-30',4,['Fotos de produto','Vídeos curtos'],false],
    [5,'Auto Center Veloz','Rogério Alves',1800,8,'2025-11-01','2026-10-31',4,['Vídeos de serviço'],true],
    [6,'Café Bom Grão','Helena Prado',1500,19,'2026-02-15','2027-01-14',4,['Fotos do cardápio','Vídeos para redes'],true],
    [7,'Imobiliária Casa Azul','Fernando Rocha',4000,25,'2026-09-01','2027-08-31',12,['Vídeos de imóveis','Drone','Edição','Gestão do Instagram'],true]
  ];
  var clientes = base.map(function (b) {
    var slug = b[1].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z]+/g,'');
    var f = 900 + b[0] * 430;
    return {
      id:b[0], nome:b[1], resp:b[2], mensal:b[3], diaVenc:b[4], inicio:b[5], fim:b[6], videosMes:b[7], servicos:b[8],
      cnpj:'00.000.00' + b[0] + '/0001-00', tel:'(00) 90000-000' + b[0], email:'contato@' + slug + '.exemplo',
      endereco:'Rua Exemplo, ' + (b[0] * 37) + ', Centro, Cidade Fictícia', instagram:'@' + slug + '.exemplo', redes:'Facebook e TikTok: ' + slug + ' (fictício)',
      anexos:b[9] ? ['contrato-assinado-' + slug + '.pdf'] : [],
      renovacao: b[0] === 3 ? 'Em conversa: reunião marcada' : (b[0] === 5 ? 'Vencido, sem renovação definida' : 'Automática por mais 12 meses, com aviso de 30 dias'),
      propostas: b[0] === 3 ? [['Proposta de renovação 2027','Enviada']] : [['Proposta inicial','Aceita']],
      metricas:['Jul','Ago','Set','Out','Nov','Dez'].map(function (m, i) { return { mes:m, seg: f + i * (40 + b[0] * 9), alc: f * 6 + i * i * 120 + i * 300, vis: f * 9 + i * 700 + (i % 2) * 450 }; }),
      resultado:'Os vídeos curtos tiveram o maior alcance do período (texto de exemplo).'
    };
  });
  var eventos = [
    [1,1,'gravacao','Gravar com Maria','2026-12-10','14:00',600,true],
    [2,7,'gravacao','Vídeo do imóvel (Jardim das Flores)','2026-12-04','09:00',900,true],
    [3,2,'reuniao','Reunião de pauta de janeiro','2026-12-17','10:30',0,true],
    [4,6,'gravacao','Fotos do cardápio de verão','2026-12-17','16:00',450,false],
    [5,1,'gravacao','Gravar com Maria (bastidores)','2026-12-18','15:00',600,false],
    [6,3,'reuniao','Reunião de renovação','2026-12-19','11:00',0,true],
    [7,7,'gravacao','Vídeo do imóvel (Vila Verde)','2026-12-22','09:30',900,false],
    [8,4,'gravacao','Sessão de fotos dos doces de Natal','2026-12-18','13:00',350,false],
    [9,2,'gravacao','Gravação institucional','2026-12-29','10:00',1200,false],
    [10,1,'publicacao','Publicar reels "Arranjos de Natal"','2026-12-21','18:00',0,true],
    [11,1,'entrega','Entregar 4 vídeos de dezembro','2026-12-28','12:00',0,true],
    [12,2,'publicacao','Publicar stories de campanha','2026-12-23','09:00',0,true],
    [13,7,'entrega','Entregar tour do Vila Verde','2026-12-30','17:00',0,true]
  ].map(function (e) { return { id:e[0], cliente:e[1], tipo:e[2], titulo:e[3], data:e[4], hora:e[5], valor:e[6], pago:e[7] }; });
  /* etapa: 0 a gravar, 1 gravado, 2 em edição, 3 aprovado, 4 entregue */
  var temas = ['Bastidores da semana','Dica rápida','Antes e depois','Apresentação da equipe','Promoção de Natal','Depoimento de cliente','Tour pelo espaço','Retrospectiva do ano','Perguntas frequentes','Novidade do mês','Passo a passo','Boas festas'];
  var videos = [], n = 1;
  clientes.forEach(function (c) {
    for (var i = 0; i < c.videosMes; i++) videos.push({ id:n++, cliente:c.id, titulo:temas[(i + c.id) % temas.length], etapa: c.id === 5 ? 4 : [4,4,3,2,2,1,0,0,4,3,1,0][i % 12] });
  });
  var arquivos = [], a = 1;
  clientes.forEach(function (c) {
    [['Artes','arte-capa-dezembro.png'],['Vídeos finais','Vídeo final: ' + temas[c.id % 12] + ' (link)'],['Fotos','fotos-sessao-dezembro.zip'],['Documentos','briefing-inicial.pdf'],['Materiais entregues','Pacote de novembro (link)']]
      .forEach(function (x) { arquivos.push({ id:a++, cliente:c.id, cat:x[0], nome:x[1] }); });
  });
  var solicitacoes = [];
  clientes.forEach(function (c, i) {
    solicitacoes.push({ id:i * 2 + 1, cliente:c.id, tipo:'Novo vídeo', texto:'Vídeo extra para a campanha de fim de ano', data:'2026-12-15', st:'Aberta' });
    solicitacoes.push({ id:i * 2 + 2, cliente:c.id, tipo:'Alteração', texto:'Trocar a música do último vídeo', data:'2026-12-11', st:i % 2 ? 'Concluída' : 'Em andamento' });
  });
  return {
    clientes: clientes, eventos: eventos, videos: videos, arquivos: arquivos, solicitacoes: solicitacoes,
    pagos: {1:true, 2:true, 7:false}, /* mensalidade de dezembro */
    lembrete: { ativo:true, dias:2, whatsapp:true, email:false, comValor:true,
      texto:'Oi, {responsavel}! Aqui é da Lêga Criativo. Passando para lembrar: daqui a {dias} sua mensalidade vence, no dia {data}{valor}. Qualquer dúvida é só chamar.' },
    enviados: [
      { cliente:1, data:'2026-12-03', canal:'WhatsApp', venc:'2026-12-05' },
      { cliente:2, data:'2026-12-08', canal:'WhatsApp', venc:'2026-12-10' },
      { cliente:4, data:'2026-12-13', canal:'WhatsApp', venc:'2026-12-15' }
    ],
    proxId: 100
  };
};

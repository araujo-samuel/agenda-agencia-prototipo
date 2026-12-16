/* Dados 100% fictícios. Nomes, valores e datas inventados para o protótipo. */
window.HOJE = '2026-12-16'; // data fixa do protótipo
window.DADOS_INICIAIS = {
  clientes: [
    {id:1,nome:'Studio Maria Flores',contato:'Maria Flores',tel:'(00) 90000-0001',contrato:33600,inicio:'2026-02-01',fim:'2027-01-31',mensal:2800,anexos:['contrato-studio-maria-flores.pdf'],obs:'Gravações quinzenais de vídeo curto.'},
    {id:2,nome:'Clínica Sorriso Vivo',contato:'Dr. Paulo Lima',tel:'(00) 90000-0002',contrato:42000,inicio:'2026-05-01',fim:'2027-04-30',mensal:3500,anexos:['contrato-sorriso-vivo.pdf','aditivo-sorriso-vivo.jpg'],obs:'Pacote mensal de posts e stories.'},
    {id:3,nome:'Academia Ritmo Forte',contato:'Carla Mendes',tel:'(00) 90000-0003',contrato:26400,inicio:'2026-01-10',fim:'2026-12-31',mensal:2200,anexos:['contrato-ritmo-forte.pdf'],obs:'Contrato termina em breve: conversar sobre renovação.'},
    {id:4,nome:'Doces da Lia',contato:'Lia Andrade',tel:'(00) 90000-0004',contrato:14400,inicio:'2026-07-01',fim:'2027-06-30',mensal:1200,anexos:[],obs:'Contrato assinado ainda não anexado.'},
    {id:5,nome:'Auto Center Veloz',contato:'Rogério Alves',tel:'(00) 90000-0005',contrato:21600,inicio:'2025-11-01',fim:'2026-10-31',mensal:1800,anexos:['contrato-auto-center-veloz.pdf'],obs:'Contrato vencido em outubro; sem renovação definida.'},
    {id:6,nome:'Café Bom Grão',contato:'Helena Prado',tel:'(00) 90000-0006',contrato:18000,inicio:'2026-02-15',fim:'2027-01-14',mensal:1500,anexos:['contrato-bom-grao.pdf'],obs:''},
    {id:7,nome:'Imobiliária Casa Azul',contato:'Fernando Rocha',tel:'(00) 90000-0007',contrato:48000,inicio:'2026-09-01',fim:'2027-08-31',mensal:4000,anexos:['contrato-casa-azul.pdf'],obs:'Maior cliente; vídeos de imóveis sob demanda.'},
    {id:8,nome:'Pet Shop Amigo Fiel',contato:'Júlia Nunes',tel:'(00) 90000-0008',contrato:5400,inicio:'2026-03-01',fim:'2026-08-31',mensal:900,anexos:['contrato-amigo-fiel.pdf'],obs:'Encerrado.'}
  ],
  compromissos: [
    {id:1,cliente:1,titulo:'Gravar com Maria',data:'2026-12-10',hora:'14:00',valor:600,pago:true},
    {id:2,cliente:7,titulo:'Vídeo do imóvel (Jardim das Flores)',data:'2026-12-04',hora:'09:00',valor:900,pago:true},
    {id:3,cliente:2,titulo:'Reunião de pauta de janeiro',data:'2026-12-16',hora:'10:30',valor:0,pago:true},
    {id:4,cliente:6,titulo:'Fotos do cardápio de verão',data:'2026-12-16',hora:'16:00',valor:450,pago:false},
    {id:5,cliente:1,titulo:'Gravar com Maria (bastidores)',data:'2026-12-18',hora:'15:00',valor:600,pago:false},
    {id:6,cliente:3,titulo:'Reunião de renovação',data:'2026-12-19',hora:'11:00',valor:0,pago:true},
    {id:7,cliente:7,titulo:'Vídeo do imóvel (Vila Verde)',data:'2026-12-22',hora:'09:30',valor:900,pago:false},
    {id:8,cliente:4,titulo:'Sessão de fotos dos doces de Natal',data:'2026-12-17',hora:'13:00',valor:350,pago:false},
    {id:9,cliente:2,titulo:'Gravação institucional',data:'2026-12-29',hora:'10:00',valor:1200,pago:false},
    {id:10,cliente:5,titulo:'Reunião sobre renovação',data:'2026-12-02',hora:'17:00',valor:0,pago:true}
  ],
  /* mensalidades de dezembro/2026: status por cliente ativo */
  mensalidades: {1:true,2:true,3:false,4:false,6:false,7:true},
  proxId: 11
};

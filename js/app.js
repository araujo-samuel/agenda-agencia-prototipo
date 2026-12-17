(function () {
  'use strict';
  var KEY = 'proto-lega-agenda-v2';
  var HOJE = window.HOJE;
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!S) S = window.dadosIniciais();
  function salvar() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  var DIAS = ['dom','seg','ter','qua','qui','sex','sáb'];
  var TIPOS = { gravacao:'Gravação', publicacao:'Publicação', entrega:'Entrega', reuniao:'Reunião' };
  var ETAPAS = ['A gravar','Gravado','Em edição','Aprovado','Entregue'];
  var SECOES = [
    ['dados','Dados da empresa','Nome, CNPJ, responsável, telefone, endereço e redes sociais.','i-dados'],
    ['financeiro','Financeiro','Valor mensal, vencimentos, pagamentos, pendências e histórico.','i-fin'],
    ['contratos','Contratos e propostas','Contrato assinado, início, prazo, renovação e serviços.','i-contratos'],
    ['calendario','Calendário de conteúdo','Gravações agendadas, datas de publicação e entregas.','i-agenda'],
    ['producao','Produção de conteúdo','Vídeos contratados, gravados, em edição, aprovados e entregues.','i-producao'],
    ['relatorios','Relatórios','Crescimento do Instagram, alcance, visualizações e resultados.','i-relatorios'],
    ['arquivos','Arquivos','Artes, vídeos finais, fotos, documentos e materiais entregues.','i-arquivos'],
    ['solicitacoes','Solicitações','Pedidos de vídeos, alterações, gravações e suporte.','i-fb']
  ];
  var main = document.getElementById('conteudo');
  var agenda = { modo:'mes', ano:2026, mes:11, sel:HOJE };
  var filtro = { q:'', st:'todos' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function brl(v) { return 'R$ ' + Number(v).toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2}); }
  function num(v) { return Number(v).toLocaleString('pt-BR'); }
  function dt(i) { var p = i.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function cur(i) { var p = i.split('-'); return p[2] + '/' + p[1]; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); }
  function data(i) { return new Date(i + 'T00:00:00'); }
  function dias(a, b) { return Math.round((data(b) - data(a)) / 864e5); }
  function somaDias(i, n) { var d = data(i); d.setDate(d.getDate() + n); return iso(d); }
  function cli(id) { return S.clientes.filter(function (c) { return c.id === id; })[0]; }
  function doCli(l, id) { return l.filter(function (x) { return x.cliente === id; }); }
  function ordem(a, b) { return (a.data + a.hora) < (b.data + b.hora) ? -1 : 1; }
  function ic(n) { return '<svg class="ic" aria-hidden="true"><use href="#' + n + '"/></svg>'; }
  function toast(m) { var t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('on'); }, 3200); }
  function badge(k, t) { return '<span class="badge ' + k + '"><span aria-hidden="true">' + ({ok:'✓',warn:'▲',bad:'■',neutro:'○'}[k]) + '</span> ' + esc(t) + '</span>'; }
  function situacao(c) {
    var d = dias(HOJE, c.fim);
    if (d < 0) return { k:'vencido', b:badge('bad','Vencido'), d:d };
    if (d <= 30) return { k:'vencendo', b:badge('warn','Vence em ' + d + ' dias'), d:d };
    return { k:'ativo', b:badge('ok','Ativo'), d:d };
  }
  function vazio(t) { return '<div class="vazio">' + t + '</div>'; }
  function card(t, v, k) { return '<div class="card ' + (k || '') + '"><div class="card-t">' + t + '</div><div class="card-v">' + v + '</div></div>'; }
  function opcoes(l, sel) { return l.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(sel) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function cab(t, sub, extra) { return '<div class="cab"><div><h1>' + t + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div>' + (extra || '') + '</div>'; }

  /* ---------- Cobranças e lembretes ---------- */
  function vencDez(c) { return '2026-12-' + String(c.diaVenc).padStart(2,'0'); }
  function situacaoPg(c) {
    if (S.pagos[c.id]) return { k:'pago', b:badge('ok','Pago') };
    var d = dias(HOJE, vencDez(c));
    if (d < 0) return { k:'atrasado', b:badge('bad','Atrasado há ' + (-d) + ' dia' + (d < -1 ? 's' : '')) };
    return { k:'aberto', b:badge('warn', d === 0 ? 'Vence hoje' : 'Em aberto, vence em ' + d + ' dia' + (d > 1 ? 's' : '')) };
  }
  function cobrancas() {
    var l = [];
    S.clientes.forEach(function (c) { if (situacao(c).k !== 'vencido') l.push({ tipo:'m', ref:c.id, cliente:c.id, desc:'Mensalidade', valor:c.mensal, pago:!!S.pagos[c.id], data:vencDez(c) }); });
    S.eventos.forEach(function (p) { if (p.valor > 0 && p.data.slice(0,7) === '2026-12') l.push({ tipo:'a', ref:p.id, cliente:p.cliente, desc:p.titulo, valor:p.valor, pago:p.pago, data:p.data }); });
    return l.sort(function (a, b) { return a.data < b.data ? -1 : 1; });
  }
  function totais(l) { var t = { prev:0, rec:0, ab:0 }; l.forEach(function (c) { t.prev += c.valor; if (c.pago) t.rec += c.valor; else t.ab += c.valor; }); return t; }
  /* próximo vencimento em aberto de cada cliente com contrato ativo */
  function proximoVenc(c) {
    var v = vencDez(c);
    if (S.pagos[c.id] || v < HOJE) v = '2027-01-' + String(c.diaVenc).padStart(2,'0');
    return v <= c.fim ? v : null;
  }
  function mensagem(c, venc, qtd) {
    var L = S.lembrete;
    return L.texto.replace(/\{responsavel\}/g, c.resp.replace(/^Dra?\. /,'').split(' ')[0]).replace(/\{cliente\}/g, c.nome)
      .replace(/daqui a \{dias\}/g, qtd > 0 ? 'daqui a ' + qtd + ' dia' + (qtd > 1 ? 's' : '') : (qtd === 0 ? 'hoje' : 'já passou o prazo:'))
      .replace(/\{dias\}/g, qtd + ' dia(s)').replace(/\{data\}/g, dt(venc)).replace(/\{valor\}/g, L.comValor ? ', no valor de ' + brl(c.mensal) : '');
  }
  function mensagemPara(c, venc) {
    var q = dias(HOJE, venc);
    if (q < 0) return 'Oi, ' + c.resp.replace(/^Dra?\. /,'').split(' ')[0] + '! Aqui é da Lêga Criativo. A mensalidade com vencimento em ' + dt(venc) + (S.lembrete.comValor ? ', no valor de ' + brl(c.mensal) + ',' : '') + ' ainda consta em aberto. Pode conferir para a gente?';
    return mensagem(c, venc, q);
  }
  /* sem número no link: o WhatsApp abre com o texto pronto e você escolhe o contato (seguro com dados fictícios) */
  function btnWa(c, venc) {
    return '<a class="btn wa" target="_blank" rel="noopener noreferrer" data-act="wa" data-c="' + c.id + '" data-v="' + venc + '" href="https://wa.me/?text=' + encodeURIComponent(mensagemPara(c, venc)) + '" aria-label="Enviar lembrete no WhatsApp para ' + esc(c.nome) + ' (abre em nova aba)">' + ic('i-fb') + 'Enviar lembrete no WhatsApp</a>';
  }

  /* ---------- Painel ---------- */
  function itemEv(p, semCliente) {
    var c = cli(p.cliente);
    return '<li class="item"><div class="dataBox"><b>' + p.data.slice(8) + '</b><span>' + DIAS[data(p.data).getDay()] + '</span></div><div class="item-m"><strong>' + esc(p.titulo) + '</strong><span><span class="tag">' + TIPOS[p.tipo] + '</span> ' + (semCliente ? '' : esc(c.nome) + ' · ') + esc(p.hora) + '</span></div><div class="item-v">' + (p.valor ? brl(p.valor) : '') + '</div></li>';
  }
  function lista(l, semCliente, msg) { return l.length ? '<ul class="lista">' + l.map(function (p) { return itemEv(p, semCliente); }).join('') + '</ul>' : vazio(msg || 'Nada por aqui ainda.'); }
  function vPainel() {
    var t = totais(cobrancas());
    var prox = S.eventos.filter(function (p) { return p.data >= HOJE; }).sort(ordem).slice(0,5);
    var h = '<div class="hero"><p class="olho">Quinta-feira, 17 de dezembro de 2026</p><h1>Bora criar, <em>Lêga!</em></h1><p>Agenda, clientes e dinheiro do mês num lugar só.</p></div>';
    h += '<div class="cards">' + card('Previsto em dezembro', brl(t.prev)) + card('Recebido', brl(t.rec), 'ok') + card('Em aberto', brl(t.ab), 'warn') + '</div>';
    h += '<div class="duas"><section aria-labelledby="h-av"><h2 id="h-av">Avisos <small>(só a agência vê)</small></h2><ul class="lista">';
    S.clientes.forEach(function (c) {
      var s = situacao(c), pg = situacaoPg(c);
      if (s.k !== 'vencido' && pg.k === 'atrasado') h += '<li class="av">' + badge('bad','Atraso') + '<div><a href="#/cliente/' + c.id + '/financeiro">' + esc(c.nome) + '</a>: mensalidade venceu em ' + cur(vencDez(c)) + '.</div></li>';
      if (s.k !== 'ativo') h += '<li class="av">' + badge(s.k === 'vencido' ? 'bad' : 'warn','Contrato') + '<div><a href="#/cliente/' + c.id + '/contratos">' + esc(c.nome) + '</a>: ' + (s.k === 'vencido' ? 'venceu em ' : 'vence em ') + dt(c.fim) + '.</div></li>';
      if (!c.anexos.length) h += '<li class="av">' + badge('warn','Anexo') + '<div><a href="#/cliente/' + c.id + '/contratos">' + esc(c.nome) + '</a>: falta o contrato assinado.</div></li>';
    });
    h += '</ul></section><section aria-labelledby="h-pc"><h2 id="h-pc">Próximos compromissos</h2>' + lista(prox) + '<p><a class="link" href="#/agenda">Abrir agenda</a></p></section></div>';
    return h;
  }

  /* ---------- Agenda ---------- */
  function calendario(todos, aoCriar) {
    var e = agenda, pm = e.ano + '-' + String(e.mes + 1).padStart(2,'0');
    var doMes = todos.filter(function (p) { return p.data.slice(0,7) === pm; }).sort(ordem);
    var nome = MESES[e.mes].charAt(0).toUpperCase() + MESES[e.mes].slice(1);
    var h = '<div class="barra"><div class="seg" role="group" aria-label="Modo de visualização"><button data-act="modo" data-v="mes" aria-pressed="' + (e.modo === 'mes') + '">Mês</button><button data-act="modo" data-v="lista" aria-pressed="' + (e.modo === 'lista') + '">Lista</button></div><div class="nav-mes"><button class="btn" data-act="mes" data-v="-1" aria-label="Mês anterior">‹</button><strong aria-live="polite">' + nome + ' de ' + e.ano + '</strong><button class="btn" data-act="mes" data-v="1" aria-label="Próximo mês">›</button></div></div>';
    if (e.modo === 'lista') return h + lista(doMes, !!aoCriar, 'Nenhum compromisso neste mês.');
    h += '<div class="cal">';
    DIAS.forEach(function (d) { h += '<div class="cal-h" aria-hidden="true">' + d + '</div>'; });
    var prim = new Date(e.ano, e.mes, 1).getDay(), nd = new Date(e.ano, e.mes + 1, 0).getDate();
    for (var i = 0; i < prim; i++) h += '<div></div>';
    for (var d = 1; d <= nd; d++) {
      var k = pm + '-' + String(d).padStart(2,'0'), cs = doMes.filter(function (p) { return p.data === k; });
      h += '<button class="cal-d' + (k === HOJE ? ' hoje' : '') + (k === e.sel ? ' sel' : '') + (cs.length ? ' tem' : '') + '" data-act="dia" data-v="' + k + '" aria-pressed="' + (k === e.sel) + '" aria-label="' + d + ' de ' + MESES[e.mes] + ', ' + (cs.length || 'sem') + ' compromisso' + (cs.length > 1 ? 's' : '') + '"><span class="n">' + d + '</span>';
      cs.slice(0,2).forEach(function (p) { h += '<span class="ev">' + esc(p.hora + ' ' + p.titulo) + '</span>'; });
      if (cs.length > 2) h += '<span class="mais">+' + (cs.length - 2) + '</span>';
      if (cs.length) h += '<span class="pt" aria-hidden="true">' + cs.length + '</span>';
      h += '</button>';
    }
    h += '</div><div class="dia" aria-live="polite"><h3>' + dt(e.sel) + '</h3>' + lista(todos.filter(function (p) { return p.data === e.sel; }).sort(ordem), !!aoCriar, 'Nenhum compromisso neste dia.') + '</div>';
    return h;
  }
  function vAgenda() {
    return cab('Agenda','Gravações, publicações, entregas e reuniões de todos os clientes.','<button class="btn prim" data-act="novo-ev">+ Novo compromisso</button>') + calendario(S.eventos);
  }

  /* ---------- Formulário genérico (diálogo) ---------- */
  function dialogo(titulo, campos, rotulo, aoSalvar) {
    var d = document.createElement('dialog');
    d.setAttribute('aria-labelledby','f-t');
    d.innerHTML = '<form novalidate><h2 id="f-t">' + titulo + '</h2>' + campos + '<p class="erro" role="alert" hidden></p><div class="acoes"><button type="button" class="btn" data-can>Cancelar</button><button type="submit" class="btn prim">' + rotulo + '</button></div></form>';
    document.body.appendChild(d); d.showModal();
    d.addEventListener('close', function () { d.remove(); });
    d.querySelector('[data-can]').onclick = function () { d.close(); };
    d.querySelector('form').onsubmit = function (ev) {
      ev.preventDefault();
      var v = {}; d.querySelectorAll('[name]').forEach(function (x) { v[x.name] = x.value.trim(); });
      var erro = aoSalvar(v);
      if (erro) { var p = d.querySelector('.erro'); p.hidden = false; p.textContent = erro; return; }
      salvar(); d.close(); render();
    };
  }
  function campo(n, r, extra) { return '<label for="f-' + n + '">' + r + '</label><input id="f-' + n + '" name="' + n + '" ' + (extra || '') + '>'; }
  function sel(n, r, ops, v) { return '<label for="f-' + n + '">' + r + '</label><select id="f-' + n + '" name="' + n + '">' + opcoes(ops, v) + '</select>'; }
  function novoEvento(idCli) {
    var cs = S.clientes.filter(function (c) { return situacao(c).k !== 'vencido' || c.id === idCli; }).map(function (c) { return [c.id, c.nome]; });
    dialogo('Novo compromisso', sel('cliente','Cliente',cs,idCli) + sel('tipo','Tipo',Object.keys(TIPOS).map(function (k) { return [k, TIPOS[k]]; }),'gravacao') +
      campo('titulo','O que será feito','placeholder="Ex.: Gravar com Maria"') + '<div class="lin"><div>' + campo('data','Data','type="date" value="' + agenda.sel + '"') + '</div><div>' + campo('hora','Hora','type="time" value="09:00"') + '</div></div>' +
      campo('valor','Valor do serviço em R$ <small>(deixe vazio se não houver)</small>','type="number" min="0" step="0.01" inputmode="decimal"'), 'Salvar compromisso', function (v) {
      if (!v.titulo || !v.data || !v.hora) return 'Preencha o que será feito, a data e a hora.';
      var val = parseFloat(v.valor) || 0;
      S.eventos.push({ id:S.proxId++, cliente:+v.cliente, tipo:v.tipo, titulo:v.titulo, data:v.data, hora:v.hora, valor:val, pago:val === 0 });
      agenda.sel = v.data; agenda.ano = +v.data.slice(0,4); agenda.mes = +v.data.slice(5,7) - 1;
      toast('Compromisso salvo (só neste navegador).');
    });
  }

  /* ---------- Clientes ---------- */
  function listaClientes() {
    var q = filtro.q.toLowerCase();
    var l = S.clientes.filter(function (c) { return (!q || (c.nome + ' ' + c.resp).toLowerCase().indexOf(q) >= 0) && (filtro.st === 'todos' || situacao(c).k === filtro.st); });
    if (!l.length) return vazio('Nenhum cliente encontrado para esta busca.');
    return '<ul class="lista">' + l.map(function (c) { return '<li><a class="item cardlink" href="#/cliente/' + c.id + '"><div class="avatar" aria-hidden="true">' + esc(c.nome.charAt(0)) + '</div><div class="item-m"><strong>' + esc(c.nome) + '</strong><span>' + esc(c.resp) + ' · ' + brl(c.mensal) + ' por mês</span></div><div class="item-v">' + situacao(c).b + '</div></a></li>'; }).join('') + '</ul>';
  }
  function vClientes() {
    return cab('Clientes','Cada cliente tem sua pasta com 8 seções.','<button class="btn prim" data-act="demo" data-v="Cadastro de cliente não faz parte desta demonstração.">+ Novo cliente</button>') +
      '<div class="barra"><div class="busca"><label for="q">Buscar cliente</label><input id="q" type="search" placeholder="Nome ou responsável" value="' + esc(filtro.q) + '"></div><div class="busca"><label for="st">Contrato</label><select id="st">' + opcoes([['todos','Todos'],['ativo','Ativos'],['vencendo','Vencendo (30 dias)'],['vencido','Vencidos']], filtro.st) + '</select></div></div><div id="res-cli">' + listaClientes() + '</div>';
  }

  /* ---------- Pasta do cliente ---------- */
  function dl(l) { return '<dl class="dl">' + l.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'; }
  var SEC = {
    dados: function (c) {
      return '<section>' + dl([['Nome da empresa',esc(c.nome)],['CNPJ (fictício)',c.cnpj],['Responsável',esc(c.resp)],['Telefone',c.tel],['E-mail',esc(c.email)],['Endereço',esc(c.endereco)],['Instagram',esc(c.instagram)],['Outras redes',esc(c.redes)]]) + '</section><button class="btn" data-act="demo" data-v="Edição de cadastro não faz parte desta demonstração.">Editar dados</button>';
    },
    financeiro: function (c) {
      var ativo = situacao(c).k !== 'vencido', pg = situacaoPg(c);
      var meses = ['Novembro','Outubro','Setembro','Agosto','Julho'];
      var h = '<div class="cards">' + card('Valor mensal', brl(c.mensal)) + card('Vencimento', 'Dia ' + c.diaVenc) + card('Pendências', ativo && pg.k !== 'pago' ? brl(c.mensal) : brl(0), ativo && pg.k !== 'pago' ? 'warn' : 'ok') + '</div>';
      if (ativo) h += '<section><h3>Dezembro de 2026</h3><p>Vence em ' + dt(vencDez(c)) + ' ' + pg.b + '</p><div class="botoes"><button class="btn" data-act="pagar" data-c="' + c.id + '" aria-pressed="' + (pg.k === 'pago') + '">' + (pg.k === 'pago' ? 'Desfazer pagamento' : 'Marcar como pago') + '</button>' + (pg.k !== 'pago' ? btnWa(c, vencDez(c)) : '') + '</div></section>';
      else h += vazio('Contrato vencido: não há cobrança em dezembro.');
      var extras = doCli(S.eventos, c.id).filter(function (p) { return p.valor > 0; });
      if (extras.length) h += '<section><h3>Serviços avulsos</h3><ul class="lista">' + extras.sort(ordem).map(function (p) { return '<li class="item"><div class="item-m"><strong>' + esc(p.titulo) + '</strong><span>' + dt(p.data) + ' · ' + brl(p.valor) + '</span></div><div class="item-v">' + (p.pago ? badge('ok','Pago') : badge('warn','Em aberto')) + '</div></li>'; }).join('') + '</ul></section>';
      h += '<section><h3>Histórico de mensalidades</h3><ul class="lista">' + meses.map(function (m, i) { var mes = 11 - i; return mes >= +c.inicio.slice(5,7) || c.inicio < '2026' ? '<li class="item"><div class="item-m"><strong>' + m + ' de 2026</strong><span>' + brl(c.mensal) + '</span></div><div class="item-v">' + (mes === 11 && c.id === 5 ? badge('neutro','Sem cobrança') : badge('ok','Pago')) + '</div></li>' : ''; }).join('') + '</ul></section>';
      return h;
    },
    contratos: function (c) {
      var prazo = Math.round(dias(c.inicio, c.fim) / 30.4);
      var h = '<section><h3>Contrato ' + situacao(c).b + '</h3>' + dl([['Data de início',dt(c.inicio)],['Prazo',prazo + ' meses, até ' + dt(c.fim)],['Renovação',esc(c.renovacao)],['Valor total',brl(c.mensal * prazo)]]) + '<h3 class="mt">Serviços contratados</h3><ul class="chips">' + c.servicos.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '<li>' + c.videosMes + ' vídeos por mês</li></ul></section>';
      h += '<section><h3>Contrato assinado</h3>' + (c.anexos.length ? '<ul class="lista">' + c.anexos.map(function (a) { return '<li class="item"><div class="item-m"><strong>' + esc(a) + '</strong><span>arquivo simulado</span></div></li>'; }).join('') + '</ul>' : vazio('Nenhum contrato anexado ainda.')) + '<button class="btn" data-act="anexar" data-c="' + c.id + '">+ Anexar contrato assinado</button><p class="dica">Anexo simulado: nenhum arquivo é enviado.</p></section>';
      h += '<section><h3>Propostas</h3><ul class="lista">' + c.propostas.map(function (p) { return '<li class="item"><div class="item-m"><strong>' + esc(p[0]) + '</strong></div><div class="item-v">' + badge(p[1] === 'Aceita' ? 'ok' : 'warn', p[1]) + '</div></li>'; }).join('') + '</ul></section>';
      return h;
    },
    calendario: function (c) {
      return '<p class="dica">São os mesmos compromissos da Agenda geral, só deste cliente.</p><p><button class="btn prim" data-act="novo-ev" data-c="' + c.id + '">+ Agendar gravação, publicação ou entrega</button></p>' + calendario(doCli(S.eventos, c.id), true);
    },
    producao: function (c) {
      var v = doCli(S.videos, c.id);
      function q(f) { return v.filter(f).length; }
      var h = '<ul class="funil">' + [['Contratados', c.videosMes],['Gravados', q(function (x) { return x.etapa >= 1; })],['Em edição', q(function (x) { return x.etapa === 2; })],['Aprovados', q(function (x) { return x.etapa >= 3; })],['Entregues', q(function (x) { return x.etapa === 4; })]].map(function (x) { return '<li><b>' + x[1] + '</b><span>' + x[0] + '</span></li>'; }).join('') + '</ul><p class="dica">Dezembro. "Gravados" e "Aprovados" incluem os que já avançaram.</p>';
      h += '<ul class="lista">' + v.map(function (x) { return '<li class="item video"><div class="item-m"><strong>' + esc(x.titulo) + '</strong><span>' + ETAPAS[x.etapa] + '</span><div class="passos" aria-hidden="true">' + [0,1,2,3,4].map(function (i) { return '<i class="' + (i <= x.etapa ? 'on' : '') + '"></i>'; }).join('') + '</div></div>' + (x.etapa < 4 ? '<button class="btn" data-act="avancar" data-id="' + x.id + '" aria-label="Avançar ' + esc(x.titulo) + ' para ' + ETAPAS[x.etapa + 1] + '">' + ETAPAS[x.etapa + 1] + ' ›</button>' : badge('ok','Entregue')) + '</li>'; }).join('') + '</ul>';
      return h;
    },
    relatorios: function (c) {
      var m = c.metricas, u = m[m.length - 1], a = m[m.length - 2];
      function delta(k) { var d = u[k] - a[k]; return '<small>' + (d >= 0 ? '+' : '') + num(d) + ' vs nov</small>'; }
      var h = '<p class="dica">Números lançados à mão pela agência (exemplo). Não há ligação com o Instagram.</p><div class="cards">' + card('Seguidores', num(u.seg) + delta('seg')) + card('Alcance', num(u.alc) + delta('alc')) + card('Visualizações', num(u.vis) + delta('vis')) + '</div>';
      [['seg','Crescimento de seguidores'],['alc','Alcance por mês'],['vis','Visualizações por mês']].forEach(function (s) {
        var max = Math.max.apply(null, m.map(function (x) { return x[s[0]]; }));
        h += '<section><h3>' + s[1] + '</h3><svg class="graf" viewBox="0 0 360 170" role="img" aria-label="' + s[1] + ': ' + m.map(function (x) { return x.mes + ' ' + num(x[s[0]]); }).join(', ') + '">';
        m.forEach(function (x, i) { var al = Math.max(2, x[s[0]] / max * 120), px = i * 60 + 12; h += '<rect x="' + px + '" y="' + (145 - al) + '" width="36" height="' + al + '" rx="4"/><text x="' + (px + 18) + '" y="' + (138 - al) + '">' + num(x[s[0]]) + '</text><text class="eixo" x="' + (px + 18) + '" y="163">' + x.mes + '</text>'; });
        h += '<line x1="0" x2="360" y1="145.500" y2="145.500"/></svg></section>';
      });
      return h + '<section><h3>Resultados</h3><p>' + esc(c.resultado) + '</p><button class="btn prim" data-act="metricas" data-c="' + c.id + '">Lançar números de dezembro</button></section>';
    },
    arquivos: function (c) {
      var h = '<p class="dica">Vídeos entram como link (ex.: Drive ou YouTube); os demais anexos são simulados.</p><p><button class="btn prim" data-act="novo-arq" data-c="' + c.id + '">+ Adicionar arquivo ou link</button></p>';
      ['Artes','Vídeos finais','Fotos','Documentos','Materiais entregues'].forEach(function (cat) {
        var l = doCli(S.arquivos, c.id).filter(function (a) { return a.cat === cat; });
        h += '<section><h3>' + cat + '</h3>' + (l.length ? '<ul class="lista">' + l.map(function (a) { return '<li class="item"><div class="item-m"><strong>' + esc(a.nome) + '</strong></div><button class="btn" data-act="demo" data-v="Arquivo simulado: no sistema real abriria o arquivo ou o link." aria-label="Abrir ' + esc(a.nome) + '">Abrir</button></li>'; }).join('') + '</ul>' : vazio('Nada nesta categoria.')) + '</section>';
      });
      return h;
    },
    solicitacoes: function (c) {
      var l = doCli(S.solicitacoes, c.id).slice().sort(function (a, b) { return a.data < b.data ? 1 : -1; });
      return '<p class="dica">Registradas pela agência quando o cliente pede. O cliente não acessa o sistema.</p><p><button class="btn prim" data-act="nova-sol" data-c="' + c.id + '">+ Nova solicitação</button></p>' +
        (l.length ? '<ul class="lista">' + l.map(function (s) { return '<li class="item sol"><div class="item-m"><strong>' + esc(s.texto) + '</strong><span><span class="tag">' + esc(s.tipo) + '</span> ' + dt(s.data) + '</span></div><div>' + badge(s.st === 'Concluída' ? 'ok' : s.st === 'Aberta' ? 'warn' : 'neutro', s.st) + '<select data-sol="' + s.id + '" aria-label="Situação de: ' + esc(s.texto) + '">' + opcoes(['Aberta','Em andamento','Concluída'].map(function (x) { return [x,x]; }), s.st) + '</select></div></li>'; }).join('') + '</ul>' : vazio('Nenhuma solicitação.'));
    }
  };
  function vCliente(id, sec) {
    var c = cli(id);
    if (!c) return vazio('Cliente não encontrado. <a class="link" href="#/clientes">Voltar à lista</a>');
    var atual = SECOES.filter(function (s) { return s[0] === sec; })[0];
    var ef = atual || SECOES[0];
    var h = '<p class="volta"><a class="link" href="#/clientes">‹ Clientes</a>' + (atual ? ' <a class="link so-cel" href="#/cliente/' + id + '">‹ Pasta do cliente</a>' : '') + '</p>';
    h += '<div class="cab cab-cli' + (atual ? ' dentro' : '') + '"><div><p class="olho">Pasta do cliente</p><h1>' + esc(c.nome) + '</h1><p class="sub">' + esc(c.resp) + ' · ' + c.tel + '</p></div>' + situacao(c).b + '</div>';
    h += '<div class="pasta' + (atual ? ' dentro' : '') + '"><nav class="secoes" aria-label="Seções da pasta"><ul>' + SECOES.map(function (s) { return '<li><a href="#/cliente/' + id + '/' + s[0] + '" data-sec="' + s[0] + '"' + (s[0] === ef[0] ? ' class="atual"' + (atual ? ' aria-current="page"' : '') : '') + '><span class="quad">' + ic(s[3]) + '</span><span><strong>' + s[1] + '</strong><span>' + s[2] + '</span></span></a></li>'; }).join('') + '</ul></nav>';
    h += '<div class="conteudo-sec"><h2>' + ef[1] + '</h2>' + SEC[ef[0]](c) + '</div></div>';
    return h;
  }

  /* ---------- Financeiro ---------- */
  function vFin(aba) {
    var lem = aba === 'lembretes';
    var h = cab('Financeiro','Os pagamentos acontecem fora do sistema (Pix, transferência). Aqui você marca o que já recebeu.');
    h += '<nav class="abas" aria-label="Partes do financeiro"><a href="#/financeiro"' + (lem ? '' : ' aria-current="page"') + '>Cobranças de dezembro</a><a href="#/financeiro/lembretes"' + (lem ? ' aria-current="page"' : '') + '>' + ic('i-sino') + ' Lembretes</a></nav>';
    return h + (lem ? vLembretes() : vCobrancas());
  }
  function vCobrancas() {
    var l = cobrancas(), t = totais(l);
    var h = '<div class="cards">' + card('Previsto no mês', brl(t.prev)) + card('Recebido', brl(t.rec), 'ok') + card('Em aberto', brl(t.ab), 'warn') + '</div><ul class="lista">';
    l.forEach(function (c) {
      var n = cli(c.cliente).nome;
      h += '<li class="item cob"><div class="item-m"><strong>' + esc(n) + '</strong><span>' + esc(c.desc) + ' · ' + cur(c.data) + (c.tipo === 'm' && !c.pago && c.data < HOJE ? ' · atrasado' : '') + '</span></div><div class="item-v">' + brl(c.valor) + '</div><button class="btn tg' + (c.pago ? ' pago' : '') + '" data-act="tg" data-t="' + c.tipo + '" data-ref="' + c.ref + '" aria-pressed="' + c.pago + '" aria-label="' + esc(n) + ', ' + brl(c.valor) + ': ' + (c.pago ? 'pago. Marcar como em aberto' : 'em aberto. Marcar como pago') + '">' + (c.pago ? '✓ Pago' : '○ Em aberto') + '</button></li>';
    });
    return h + '</ul>';
  }
  function previa() {
    var c = cli(6);
    return mensagem(c, somaDias(HOJE, S.lembrete.dias), S.lembrete.dias);
  }
  function vLembretes() {
    var L = S.lembrete;
    var fila = [], atrasados = [];
    S.clientes.forEach(function (c) {
      if (situacao(c).k === 'vencido') return;
      if (situacaoPg(c).k === 'atrasado') atrasados.push(c);
      var v = proximoVenc(c);
      if (v) fila.push({ c:c, venc:v, envio:somaDias(v, -L.dias) });
    });
    fila.sort(function (a, b) { return a.venc < b.venc ? -1 : 1; });
    var h = '<p class="sim">Simulação: o protótipo não envia nada sozinho. O botão do WhatsApp abre o WhatsApp com a mensagem pronta e <strong>você</strong> escolhe o contato e envia.</p>';
    h += '<div class="duas"><section aria-labelledby="h-cf"><h2 id="h-cf">Lembrete automático</h2><form id="f-lem">' +
      '<label class="check"><input type="checkbox" name="ativo"' + (L.ativo ? ' checked' : '') + '> Ativar lembrete automático</label>' +
      sel('dias','Quantos dias antes do vencimento',[[1,'1 dia antes'],[2,'2 dias antes'],[3,'3 dias antes'],[5,'5 dias antes'],[7,'7 dias antes']], L.dias) +
      '<fieldset><legend>Canal (a decidir)</legend><label class="check"><input type="checkbox" name="whatsapp"' + (L.whatsapp ? ' checked' : '') + '> WhatsApp</label><label class="check"><input type="checkbox" name="email"' + (L.email ? ' checked' : '') + '> E-mail</label></fieldset>' +
      '<label class="check"><input type="checkbox" name="comValor"' + (L.comValor ? ' checked' : '') + '> Mostrar o valor na mensagem</label>' +
      '<label for="f-texto">Texto da mensagem <small>{responsavel}, {dias}, {data} e {valor} são trocados sozinhos</small></label><textarea id="f-texto" name="texto" rows="5">' + esc(L.texto) + '</textarea></form></section>';
    h += '<section aria-labelledby="h-pv"><h2 id="h-pv">Prévia</h2><p class="dica">Exemplo para Café Bom Grão</p><div class="balao" id="previa">' + esc(previa()) + '</div></section></div>';
    if (atrasados.length) h += '<section><h2>Atrasados <small>(envio manual)</small></h2><ul class="lista">' + atrasados.map(function (c) { return '<li class="item cob"><div class="item-m"><strong>' + esc(c.nome) + '</strong><span>venceu em ' + dt(vencDez(c)) + ' · ' + brl(c.mensal) + '</span></div>' + btnWa(c, vencDez(c)) + '</li>'; }).join('') + '</ul></section>';
    var canais = [L.whatsapp ? 'WhatsApp' : '', L.email ? 'E-mail' : ''].filter(Boolean).join(' e ') || 'nenhum canal';
    h += '<section><h2>Lembretes agendados</h2><ul class="lista">' + fila.map(function (f) {
      var hoje = f.envio <= HOJE;
      return '<li class="item cob"><div class="item-m"><strong>' + esc(f.c.nome) + '</strong><span>Vence ' + cur(f.venc) + ' · ' + brl(f.c.mensal) + '</span></div><div class="item-v">' + (!L.ativo || (!L.whatsapp && !L.email) ? badge('neutro','Pausado') : badge(hoje ? 'warn' : 'neutro', (hoje ? 'Envia hoje' : 'Envia ' + cur(f.envio)) + ' · ' + canais)) + '</div>' + btnWa(f.c, f.venc) + '</li>';
    }).join('') + '</ul></section>';
    h += '<section><h2>Lembretes enviados <small>(exemplos)</small></h2><ul class="lista">' + S.enviados.slice().reverse().map(function (e) { return '<li class="item"><div class="item-m"><strong>' + esc(cli(e.cliente).nome) + '</strong><span>' + dt(e.data) + ' · ' + esc(e.canal) + ' · vencimento ' + cur(e.venc) + '</span></div><div class="item-v">' + badge('ok', e.manual ? 'Aberto no WhatsApp' : 'Enviado') + '</div></li>'; }).join('') + '</ul></section>';
    return h;
  }

  /* ---------- Feedback ---------- */
  var PONTOS = [
    ['Canal do lembrete','Por onde o cliente deve receber: WhatsApp, e-mail ou os dois? O envio precisa ser sozinho ou basta o botão que abre o WhatsApp com a mensagem pronta?'],
    ['Texto do lembrete','A mensagem de exemplo tem a sua cara? Pode mostrar o valor? Quantos dias antes? Quer cobrar também quem atrasou?'],
    ['Portal do cliente','Seu cliente vai entrar no sistema (ver arquivos, relatórios, pedir alterações) ou só a agência usa?'],
    ['Equipe','Quem mais da agência vai usar? Todos podem ver os valores?'],
    ['Quantidade de clientes','Quantos clientes você tem hoje e onde controla (planilha, caderno, agenda)?'],
    ['Pasta do cliente','As 8 seções estão como você imaginou? Falta ou sobra alguma informação?'],
    ['Produção de vídeos','As etapas (a gravar, gravado, em edição, aprovado, entregue) são as que vocês usam? Quem aprova?'],
    ['Relatórios do Instagram','Lançar os números à mão atende no começo?'],
    ['Arquivos','Onde ficam hoje os vídeos finais (Drive, outro)? Guardar o link basta?'],
    ['Marca','Pode enviar a logo oficial e o tom de laranja que vocês usam?'],
    ['Celular e computador','Onde você vai usar mais? A tela está boa no seu celular?']
  ];
  function vFeedback() {
    return cab('O que queremos validar','Navegue pelo protótipo e responda por WhatsApp. Esta página não envia nada.') + '<ol class="fb">' + PONTOS.map(function (p) { return '<li><strong>' + p[0] + '</strong><span>' + p[1] + '</span></li>'; }).join('') + '</ol><p><button class="btn" data-act="reset">Restaurar dados de exemplo</button></p>';
  }

  /* ---------- Roteador e eventos ---------- */
  function rota() { return (location.hash.replace(/^#\//,'') || 'painel').split('/'); }
  function render() {
    var p = rota(), r = p[0];
    var h = r === 'painel' ? vPainel() : r === 'agenda' ? vAgenda() : r === 'clientes' ? vClientes() : r === 'cliente' ? vCliente(+p[1], p[2]) : r === 'financeiro' ? vFin(p[1]) : r === 'feedback' ? vFeedback() : vazio('Página não encontrada. <a class="link" href="#/painel">Ir ao painel</a>');
    main.innerHTML = h;
    var ativo = r === 'cliente' ? 'clientes' : r;
    document.querySelectorAll('#menu a').forEach(function (a) { if (a.dataset.r === ativo) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
  }
  /* re-renderiza sem perder rolagem nem foco */
  function atualizar(el) {
    var sels = ['act','v','c','id','t','ref','sol'].filter(function (k) { return el.dataset[k] !== undefined; }).map(function (k) { return '[data-' + k + '="' + el.dataset[k] + '"]'; }).join('');
    var y = window.scrollY; salvar(); render(); window.scrollTo(0, y);
    var n = sels && main.querySelector(sels); (n || main).focus({ preventScroll:true });
  }
  main.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-act]'); if (!el) return;
    var a = el.dataset.act, c = el.dataset.c ? cli(+el.dataset.c) : null;
    if (a === 'demo') toast(el.dataset.v);
    else if (a === 'novo-ev') novoEvento(c ? c.id : undefined);
    else if (a === 'modo') { agenda.modo = el.dataset.v; atualizar(el); }
    else if (a === 'mes') { agenda.mes += +el.dataset.v; if (agenda.mes < 0) { agenda.mes = 11; agenda.ano--; } if (agenda.mes > 11) { agenda.mes = 0; agenda.ano++; } agenda.sel = agenda.ano + '-' + String(agenda.mes + 1).padStart(2,'0') + '-01'; atualizar(el); }
    else if (a === 'dia') { agenda.sel = el.dataset.v; atualizar(el); }
    else if (a === 'pagar') { S.pagos[c.id] = !S.pagos[c.id]; atualizar(el); }
    else if (a === 'tg') { var ref = +el.dataset.ref; if (el.dataset.t === 'm') S.pagos[ref] = !S.pagos[ref]; else S.eventos.forEach(function (p) { if (p.id === ref) p.pago = !p.pago; }); atualizar(el); }
    else if (a === 'anexar') { c.anexos.push('contrato-assinado-' + (c.anexos.length + 1) + '.pdf'); toast('Anexo simulado adicionado.'); atualizar(el); }
    else if (a === 'avancar') { S.videos.forEach(function (x) { if (x.id === +el.dataset.id) x.etapa++; }); atualizar(el); }
    else if (a === 'wa') { /* o link segue normalmente; só registra */
      S.enviados.push({ cliente:c.id, data:HOJE, canal:'WhatsApp', venc:el.dataset.v, manual:true }); salvar(); toast('WhatsApp aberto com a mensagem pronta. Nada é enviado sozinho.');
      setTimeout(function () { var y = window.scrollY; render(); window.scrollTo(0, y); }, 300); }
    else if (a === 'reset') { S = window.dadosIniciais(); salvar(); toast('Dados de exemplo restaurados.'); render(); }
    else if (a === 'metricas') {
      var u = c.metricas[c.metricas.length - 1];
      dialogo('Números de dezembro', campo('seg','Seguidores','type="number" min="0" value="' + u.seg + '"') + campo('alc','Alcance','type="number" min="0" value="' + u.alc + '"') + campo('vis','Visualizações','type="number" min="0" value="' + u.vis + '"') + campo('res','Resultados (texto)','value="' + esc(c.resultado) + '"'), 'Salvar números', function (v) {
        if (v.seg === '' || v.alc === '' || v.vis === '') return 'Preencha os três números.';
        u.seg = +v.seg; u.alc = +v.alc; u.vis = +v.vis; c.resultado = v.res; toast('Números salvos.');
      });
    } else if (a === 'novo-arq') {
      dialogo('Adicionar arquivo ou link', sel('cat','Categoria',['Artes','Vídeos finais','Fotos','Documentos','Materiais entregues'].map(function (x) { return [x,x]; }),'Vídeos finais') + campo('nome','Nome do arquivo ou link'), 'Adicionar', function (v) {
        if (!v.nome) return 'Digite o nome ou o link.';
        S.arquivos.push({ id:S.proxId++, cliente:c.id, cat:v.cat, nome:v.nome });
      });
    } else if (a === 'nova-sol') {
      dialogo('Nova solicitação', sel('tipo','Tipo',['Novo vídeo','Alteração','Gravação','Suporte'].map(function (x) { return [x,x]; }),'Novo vídeo') + campo('texto','O que o cliente pediu'), 'Registrar', function (v) {
        if (!v.texto) return 'Descreva o pedido.';
        S.solicitacoes.push({ id:S.proxId++, cliente:c.id, tipo:v.tipo, texto:v.texto, data:HOJE, st:'Aberta' });
      });
    }
  });
  main.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.id === 'q') { filtro.q = t.value; document.getElementById('res-cli').innerHTML = listaClientes(); }
    if (t.name === 'texto') { S.lembrete.texto = t.value; salvar(); document.getElementById('previa').textContent = previa(); }
  });
  main.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.id === 'st') { filtro.st = t.value; document.getElementById('res-cli').innerHTML = listaClientes(); }
    if (t.dataset.sol) { S.solicitacoes.forEach(function (s) { if (s.id === +t.dataset.sol) s.st = t.value; }); atualizar(t); }
    if (t.closest('#f-lem')) {
      if (t.name === 'dias') S.lembrete.dias = +t.value; else if (t.type === 'checkbox') S.lembrete[t.name] = t.checked; else S.lembrete.texto = t.value;
      var y = window.scrollY, nome = t.name; salvar(); render(); window.scrollTo(0, y);
      var n = main.querySelector('#f-lem [name="' + nome + '"]'); if (n) n.focus({ preventScroll:true });
    }
  });
  main.addEventListener('submit', function (ev) { ev.preventDefault(); });
  window.addEventListener('hashchange', function () { document.getElementById('toast').classList.remove('on'); render(); main.focus({ preventScroll:true }); window.scrollTo(0,0); });
  render();
})();

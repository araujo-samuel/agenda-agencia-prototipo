(function () {
  'use strict';
  var KEY = 'proto-agenda-adilson-v1';
  var S;
  function carregar() {
    try { var r = localStorage.getItem(KEY); if (r) { S = JSON.parse(r); return; } } catch (e) {}
    S = JSON.parse(JSON.stringify(window.DADOS_INICIAIS));
  }
  function salvar() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  carregar();

  var HOJE = window.HOJE;
  var MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  var DIAS = ['dom','seg','ter','qua','qui','sex','sáb'];
  var main = document.getElementById('conteudo');
  var agendaEstado = { modo: 'mes', ano: 2026, mes: 11, sel: HOJE };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function brl(v) { return 'R$ ' + Number(v).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2}); }
  function dt(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function dtCurta(iso) { var p = iso.split('-'); return p[2] + '/' + p[1]; }
  function dias(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000); }
  function cli(id) { return S.clientes.filter(function (c) { return c.id === id; })[0]; }
  function status(c) {
    var d = dias(HOJE, c.fim);
    if (d < 0) return { k: 'vencido', t: 'Vencido', d: d };
    if (d <= 30) return { k: 'vencendo', t: 'Vence em ' + d + ' dias', d: d };
    return { k: 'ativo', t: 'Ativo', d: d };
  }
  function badge(c) { var s = status(c); var ic = {ativo:'●',vencendo:'▲',vencido:'■'}[s.k]; return '<span class="badge b-' + s.k + '"><span aria-hidden="true">' + ic + '</span> ' + esc(s.t) + '</span>'; }
  function toast(m) { var t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('on'); }, 2800); }

  /* Cobranças do mês (dez/2026) = mensalidades de clientes não vencidos + serviços avulsos com valor */
  function cobrancas() {
    var l = [];
    S.clientes.forEach(function (c) {
      if (status(c).k !== 'vencido') l.push({ tipo: 'm', ref: c.id, cliente: c.id, desc: 'Mensalidade do contrato', valor: c.mensal, pago: !!S.mensalidades[c.id], data: '2026-12-05' });
    });
    S.compromissos.forEach(function (p) {
      if (p.valor > 0 && p.data.slice(0, 7) === '2026-12') l.push({ tipo: 'a', ref: p.id, cliente: p.cliente, desc: p.titulo, valor: p.valor, pago: p.pago, data: p.data });
    });
    l.sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    return l;
  }
  function totais() {
    var t = { prev: 0, rec: 0, ab: 0 };
    cobrancas().forEach(function (c) { t.prev += c.valor; if (c.pago) t.rec += c.valor; else t.ab += c.valor; });
    return t;
  }

  /* ---------- Painel ---------- */
  function vPainel() {
    var t = totais();
    var prox = S.compromissos.filter(function (p) { return p.data >= HOJE; }).sort(function (a, b) { return (a.data + a.hora) < (b.data + b.hora) ? -1 : 1; }).slice(0, 5);
    var hoje = S.compromissos.filter(function (p) { return p.data === HOJE; });
    var venc = S.clientes.filter(function (c) { var k = status(c).k; return k === 'vencendo' || k === 'vencido'; });
    var h = '<h1>Painel</h1><p class="sub">Terça-feira, 16 de dezembro de 2026</p>';
    h += '<section aria-labelledby="h-res"><h2 id="h-res">Resumo de dezembro</h2><div class="cards">' +
      card('Previsto no mês', brl(t.prev), '') + card('Recebido', brl(t.rec), 'ok') + card('Em aberto', brl(t.ab), 'warn') + '</div>' +
      '<p><a class="link" href="#/financeiro">Ver financeiro do mês →</a></p></section>';
    h += '<div class="duas"><section aria-labelledby="h-av"><h2 id="h-av">Avisos <small>(só você vê)</small></h2><ul class="avisos">';
    hoje.forEach(function (p) { h += '<li class="av info"><span class="ico" aria-hidden="true">📅</span><div><strong>Hoje, ' + esc(p.hora) + ':</strong> ' + esc(p.titulo) + ' — ' + esc(cli(p.cliente).nome) + '</div></li>'; });
    venc.forEach(function (c) { var s = status(c); h += '<li class="av ' + (s.k === 'vencido' ? 'err' : 'warn') + '"><span class="ico" aria-hidden="true">' + (s.k === 'vencido' ? '⛔' : '⚠') + '</span><div><a href="#/cliente/' + c.id + '">' + esc(c.nome) + '</a>: contrato ' + (s.k === 'vencido' ? 'venceu em ' + dt(c.fim) : 'vence em ' + dt(c.fim) + ' (' + s.d + ' dias)') + '</div></li>'; });
    S.clientes.filter(function (c) { return !c.anexos.length; }).forEach(function (c) { h += '<li class="av warn"><span class="ico" aria-hidden="true">📎</span><div><a href="#/cliente/' + c.id + '">' + esc(c.nome) + '</a>: falta anexar o contrato assinado.</div></li>'; });
    h += '</ul></section><section aria-labelledby="h-pc"><h2 id="h-pc">Próximos compromissos</h2><ul class="lista">';
    prox.forEach(function (p) { h += itemComp(p); });
    h += '</ul><p><a class="link" href="#/agenda">Abrir agenda →</a></p></section></div>';
    return h;
  }
  function card(t, v, k) { return '<div class="card ' + k + '"><div class="card-t">' + t + '</div><div class="card-v">' + v + '</div></div>'; }
  function itemComp(p) {
    var c = cli(p.cliente);
    return '<li class="item"><div class="dataBox"><b>' + p.data.slice(8) + '</b><span>' + DIAS[new Date(p.data + 'T00:00:00').getDay()] + '</span></div><div class="item-m"><strong>' + esc(p.titulo) + '</strong><span>' + esc(c ? c.nome : '') + ' · ' + esc(p.hora) + '</span></div><div class="item-v">' + (p.valor ? brl(p.valor) : '<span class="mudo">sem valor</span>') + '</div></li>';
  }

  /* ---------- Agenda ---------- */
  function vAgenda() {
    var e = agendaEstado;
    var h = '<div class="cab"><div><h1>Agenda</h1><p class="sub">Compromissos com cliente, horário e valor do serviço.</p></div><button class="btn prim" id="novo">+ Novo compromisso</button></div>';
    h += '<div class="barra"><div class="seg" role="group" aria-label="Modo de visualização"><button data-modo="mes" aria-pressed="' + (e.modo === 'mes') + '">Mês</button><button data-modo="lista" aria-pressed="' + (e.modo === 'lista') + '">Lista</button></div>';
    h += '<div class="nav-mes"><button class="btn" id="ant" aria-label="Mês anterior">‹</button><strong aria-live="polite">' + MESES[e.mes].charAt(0).toUpperCase() + MESES[e.mes].slice(1) + ' de ' + e.ano + '</strong><button class="btn" id="prox" aria-label="Próximo mês">›</button></div></div>';
    var pm = e.ano + '-' + String(e.mes + 1).padStart(2, '0');
    var doMes = S.compromissos.filter(function (p) { return p.data.slice(0, 7) === pm; }).sort(function (a, b) { return (a.data + a.hora) < (b.data + b.hora) ? -1 : 1; });
    if (e.modo === 'mes') {
      var prim = new Date(e.ano, e.mes, 1).getDay(), nd = new Date(e.ano, e.mes + 1, 0).getDate();
      h += '<div class="cal" role="grid" aria-label="Calendário de ' + MESES[e.mes] + '">';
      DIAS.forEach(function (d) { h += '<div class="cal-h" role="columnheader">' + d + '</div>'; });
      for (var i = 0; i < prim; i++) h += '<div class="cal-v" role="gridcell"></div>';
      for (var d = 1; d <= nd; d++) {
        var iso = pm + '-' + String(d).padStart(2, '0');
        var cs = doMes.filter(function (p) { return p.data === iso; });
        h += '<button class="cal-d' + (iso === HOJE ? ' hoje' : '') + (iso === e.sel ? ' sel' : '') + '" data-dia="' + iso + '" role="gridcell" aria-label="' + d + ' de ' + MESES[e.mes] + (cs.length ? ', ' + cs.length + ' compromisso' + (cs.length > 1 ? 's' : '') : ', sem compromissos') + '"><span class="n">' + d + '</span>';
        cs.slice(0, 2).forEach(function (p) { h += '<span class="ev">' + esc(p.hora) + ' ' + esc(p.titulo) + '</span>'; });
        if (cs.length > 2) h += '<span class="mais">+' + (cs.length - 2) + '</span>';
        if (cs.length) h += '<span class="pt" aria-hidden="true">' + cs.length + '</span>';
        h += '</button>';
      }
      h += '</div>';
      var sel = S.compromissos.filter(function (p) { return p.data === e.sel; });
      h += '<section class="dia" aria-live="polite"><h2>' + dt(e.sel) + '</h2>';
      h += sel.length ? '<ul class="lista">' + sel.map(itemComp).join('') + '</ul>' : '<div class="vazio">Nenhum compromisso neste dia. <button class="link" id="novo-dia">Criar um compromisso</button></div>';
      h += '</section>';
    } else {
      h += doMes.length ? '<ul class="lista">' + doMes.map(itemComp).join('') + '</ul>' : '<div class="vazio">Nenhum compromisso neste mês.</div>';
    }
    return h;
  }
  function abrirForm(dataPadrao) {
    var d = document.createElement('dialog');
    d.setAttribute('aria-labelledby', 'f-t');
    var opts = S.clientes.filter(function (c) { return status(c).k !== 'vencido'; }).map(function (c) { return '<option value="' + c.id + '">' + esc(c.nome) + '</option>'; }).join('');
    d.innerHTML = '<form method="dialog" id="form-c" novalidate><h2 id="f-t">Novo compromisso</h2>' +
      '<label for="f-cli">Cliente</label><select id="f-cli" required>' + opts + '</select>' +
      '<label for="f-tit">O que será feito</label><input id="f-tit" required placeholder="Ex.: Gravar com Maria">' +
      '<div class="lin"><div><label for="f-dat">Data</label><input id="f-dat" type="date" required value="' + (dataPadrao || HOJE) + '"></div><div><label for="f-hor">Hora</label><input id="f-hor" type="time" required value="09:00"></div></div>' +
      '<label for="f-val">Valor do serviço (R$) <small>deixe vazio se não houver</small></label><input id="f-val" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0,00">' +
      '<p class="erro" id="f-err" role="alert" hidden></p>' +
      '<div class="acoes"><button type="button" class="btn" id="f-can">Cancelar</button><button type="submit" class="btn prim">Salvar compromisso</button></div></form>';
    document.body.appendChild(d);
    d.showModal();
    d.querySelector('#f-tit').focus();
    d.addEventListener('close', function () { d.remove(); });
    d.querySelector('#f-can').onclick = function () { d.close(); };
    d.querySelector('#form-c').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var tit = d.querySelector('#f-tit').value.trim(), dat = d.querySelector('#f-dat').value, hor = d.querySelector('#f-hor').value;
      var er = d.querySelector('#f-err');
      if (!tit || !dat || !hor) { er.hidden = false; er.textContent = 'Preencha o que será feito, a data e a hora.'; return; }
      var v = parseFloat(d.querySelector('#f-val').value) || 0;
      S.compromissos.push({ id: S.proxId++, cliente: parseInt(d.querySelector('#f-cli').value, 10), titulo: tit, data: dat, hora: hor, valor: v, pago: v === 0 });
      salvar(); agendaEstado.sel = dat; agendaEstado.ano = +dat.slice(0, 4); agendaEstado.mes = +dat.slice(5, 7) - 1;
      d.close(); toast('Compromisso salvo (apenas neste navegador, é um protótipo).'); render();
    });
  }

  /* ---------- Clientes ---------- */
  var filtro = { q: '', st: 'todos' };
  function vClientes() {
    var h = '<div class="cab"><div><h1>Clientes</h1><p class="sub">Uma pasta por cliente, com contrato, valores e histórico.</p></div><button class="btn" id="novo-cli" title="Fora desta demonstração">+ Novo cliente</button></div>';
    h += '<div class="barra"><div class="busca"><label for="q">Buscar cliente</label><input id="q" type="search" placeholder="Nome ou contato" value="' + esc(filtro.q) + '"></div>' +
      '<div class="busca"><label for="st">Situação</label><select id="st">' + [['todos','Todos'],['ativo','Ativos'],['vencendo','Vencendo (30 dias)'],['vencido','Vencidos']].map(function (o) { return '<option value="' + o[0] + '"' + (filtro.st === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div></div>';
    h += '<div id="res-cli">' + listaClientes() + '</div>';
    return h;
  }
  function listaClientes() {
    var q = filtro.q.toLowerCase();
    var l = S.clientes.filter(function (c) { return (!q || (c.nome + ' ' + c.contato).toLowerCase().indexOf(q) >= 0) && (filtro.st === 'todos' || status(c).k === filtro.st); });
    if (!l.length) return '<div class="vazio">Nenhum cliente encontrado para esta busca.</div>';
    return '<ul class="lista cli">' + l.map(function (c) { return '<li><a class="item cardlink" href="#/cliente/' + c.id + '"><div class="avatar" aria-hidden="true">' + esc(c.nome.charAt(0)) + '</div><div class="item-m"><strong>' + esc(c.nome) + '</strong><span>' + esc(c.contato) + ' · mensal ' + brl(c.mensal) + '</span></div><div class="item-v">' + badge(c) + '</div></a></li>'; }).join('') + '</ul>';
  }
  function vCliente(id) {
    var c = cli(id);
    if (!c) return '<div class="vazio">Cliente não encontrado. <a class="link" href="#/clientes">Voltar à lista</a></div>';
    var h = '<p><a class="link" href="#/clientes">← Clientes</a></p><div class="cab"><div><h1>' + esc(c.nome) + '</h1><p class="sub">' + esc(c.contato) + ' · ' + esc(c.tel) + '</p></div>' + badge(c) + '</div>';
    h += '<section aria-labelledby="h-ct"><h2 id="h-ct">Contrato</h2><dl class="dl"><div><dt>Valor do contrato</dt><dd>' + brl(c.contrato) + '</dd></div><div><dt>Valor mensal</dt><dd>' + brl(c.mensal) + '</dd></div><div><dt>Início</dt><dd>' + dt(c.inicio) + '</dd></div><div><dt>Término</dt><dd>' + dt(c.fim) + '</dd></div></dl>' + (c.obs ? '<p class="obs">' + esc(c.obs) + '</p>' : '') + '</section>';
    h += '<section aria-labelledby="h-an"><h2 id="h-an">Contratos anexados</h2>';
    h += c.anexos.length ? '<ul class="anexos">' + c.anexos.map(function (a) { return '<li><span class="ico" aria-hidden="true">📄</span> ' + esc(a) + ' <span class="mudo">(arquivo simulado)</span></li>'; }).join('') + '</ul>' : '<div class="vazio">Nenhum contrato anexado ainda.</div>';
    h += '<button class="btn" id="anexar" data-id="' + c.id + '">+ Anexar contrato assinado</button><p class="dica">No protótipo o anexo é simulado: nenhum arquivo é enviado.</p></section>';
    var comps = S.compromissos.filter(function (p) { return p.cliente === c.id; }).sort(function (a, b) { return a.data < b.data ? 1 : -1; });
    h += '<section aria-labelledby="h-hc"><h2 id="h-hc">Histórico de compromissos e pagamentos</h2>';
    h += comps.length ? '<ul class="lista">' + comps.map(function (p) { return '<li class="item"><div class="dataBox"><b>' + p.data.slice(8) + '</b><span>' + p.data.slice(5, 7) + '/' + p.data.slice(2, 4) + '</span></div><div class="item-m"><strong>' + esc(p.titulo) + '</strong><span>' + esc(p.hora) + '</span></div><div class="item-v">' + (p.valor ? brl(p.valor) + ' ' + pg(p.pago) : '<span class="mudo">sem valor</span>') + '</div></li>'; }).join('') + '</ul>' : '<div class="vazio">Nenhum compromisso registrado para este cliente.</div>';
    h += '</section>';
    return h;
  }
  function pg(p) { return p ? '<span class="badge b-ativo"><span aria-hidden="true">✓</span> Pago</span>' : '<span class="badge b-vencendo"><span aria-hidden="true">○</span> Em aberto</span>'; }

  /* ---------- Financeiro ---------- */
  function vFin() {
    var l = cobrancas(), t = totais();
    var h = '<h1>Financeiro — dezembro de 2026</h1><p class="sub">Os pagamentos acontecem fora do sistema (Pix, transferência). Aqui você só marca o que já recebeu.</p>';
    h += '<div class="cards">' + card('Previsto no mês', brl(t.prev), '') + card('Recebido', brl(t.rec), 'ok') + card('Em aberto', brl(t.ab), 'warn') + '</div>';
    h += '<div class="tabela" role="table" aria-label="Cobranças do mês"><div class="tr th" role="row"><div role="columnheader">Cliente / descrição</div><div role="columnheader">Valor</div><div role="columnheader">Situação</div></div>';
    l.forEach(function (c, i) {
      h += '<div class="tr" role="row"><div role="cell"><strong>' + esc(cli(c.cliente).nome) + '</strong><span class="mudo">' + esc(c.desc) + ' · ' + dtCurta(c.data) + '</span></div><div role="cell" class="v">' + brl(c.valor) + '</div><div role="cell"><button class="btn tg ' + (c.pago ? 'pago' : '') + '" data-i="' + i + '" aria-pressed="' + c.pago + '" aria-label="' + esc(cli(c.cliente).nome) + ', ' + brl(c.valor) + ': ' + (c.pago ? 'pago. Marcar como em aberto' : 'em aberto. Marcar como pago') + '">' + (c.pago ? '✓ Pago' : '○ Em aberto') + '</button></div></div>';
    });
    h += '<div class="tr tf" role="row"><div role="cell"><strong>Total do mês</strong></div><div role="cell" class="v">' + brl(t.prev) + '</div><div role="cell" class="mudo">' + brl(t.rec) + ' recebido</div></div></div>';
    return h;
  }

  /* ---------- Feedback ---------- */
  var PONTOS = [
    ['Aviso de valor ao cliente', 'Você quer que o cliente receba algum aviso com o valor (lembrete de pagamento) ou só você vê os valores? Neste protótipo nada é enviado ao cliente.'],
    ['Quem usa', 'Só você acessa o sistema ou mais alguém da agência também? Essa pessoa pode ver valores?'],
    ['Celular e computador', 'Esta tela funciona bem no seu celular? Você usaria mais no celular ou no computador?'],
    ['Pagamentos', 'Marcar "pago" e "em aberto" basta? Falta controlar atraso, forma de pagamento ou outra coisa?'],
    ['Maria na agenda', 'Nos exemplos, "Maria" é uma cliente. Na sua rotina ela é cliente ou participante de uma gravação? O compromisso sempre pertence a um cliente?'],
    ['Pasta do cliente', 'Os campos do contrato (valor, início, término, mensal, anexo) estão certos? Falta algum?'],
    ['Avisos para você', 'Os avisos de contrato vencendo e compromissos do dia ajudam? Quer outros?'],
    ['Como controla hoje', 'Quantos clientes você tem e onde controla hoje (planilha, caderno, agenda)?'],
    ['Nomes e termos', 'Os nomes usados (Clientes, Agenda, Financeiro, Compromisso) combinam com o seu jeito de falar?']
  ];
  function vFeedback() {
    var h = '<h1>Feedback — o que queremos validar com você</h1><p class="sub">Navegue pelo protótipo e responda estes pontos por WhatsApp. Esta página não envia nada.</p><ol class="fb">';
    PONTOS.forEach(function (p) { h += '<li><strong>' + esc(p[0]) + '</strong><span>' + esc(p[1]) + '</span></li>'; });
    h += '</ol><section aria-labelledby="h-fo"><h2 id="h-fo">Fora desta primeira versão</h2><p>Notificações automáticas ao cliente final, vários usuários com permissões, integração com Google Agenda, relatórios e exportação, cobrança integrada. Dependem das suas respostas.</p></section>';
    h += '<p><button class="btn" id="reset">Restaurar dados de exemplo</button></p>';
    return h;
  }

  /* ---------- Roteador ---------- */
  function render() {
    var hash = location.hash.replace(/^#\//, '') || 'painel';
    var p = hash.split('/'), r = p[0], h;
    if (r === 'painel') h = vPainel();
    else if (r === 'agenda') h = vAgenda();
    else if (r === 'clientes') h = vClientes();
    else if (r === 'cliente') h = vCliente(parseInt(p[1], 10));
    else if (r === 'financeiro') h = vFin();
    else if (r === 'feedback') h = vFeedback();
    else { h = '<div class="vazio">Página não encontrada. <a class="link" href="#/painel">Ir ao painel</a></div>'; }
    main.innerHTML = h;
    var ativo = r === 'cliente' ? 'clientes' : r;
    document.querySelectorAll('#menu a').forEach(function (a) { if (a.dataset.r === ativo) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    ligar(r);
  }
  function ligar(r) {
    function on(id, fn) { var el = document.getElementById(id); if (el) el.onclick = fn; }
    if (r === 'agenda') {
      on('novo', function () { abrirForm(agendaEstado.sel); });
      on('novo-dia', function () { abrirForm(agendaEstado.sel); });
      on('ant', function () { agendaEstado.mes--; if (agendaEstado.mes < 0) { agendaEstado.mes = 11; agendaEstado.ano--; } render(); });
      on('prox', function () { agendaEstado.mes++; if (agendaEstado.mes > 11) { agendaEstado.mes = 0; agendaEstado.ano++; } render(); });
      document.querySelectorAll('[data-modo]').forEach(function (b) { b.onclick = function () { agendaEstado.modo = b.dataset.modo; render(); }; });
      document.querySelectorAll('[data-dia]').forEach(function (b) { b.onclick = function () { agendaEstado.sel = b.dataset.dia; render(); var x = document.querySelector('[data-dia="' + agendaEstado.sel + '"]'); if (x) x.focus(); }; });
    }
    if (r === 'clientes') {
      var q = document.getElementById('q'), st = document.getElementById('st');
      q.oninput = function () { filtro.q = q.value; document.getElementById('res-cli').innerHTML = listaClientes(); };
      st.onchange = function () { filtro.st = st.value; document.getElementById('res-cli').innerHTML = listaClientes(); };
      on('novo-cli', function () { toast('Cadastro de cliente não faz parte desta demonstração.'); });
    }
    if (r === 'cliente') {
      on('anexar', function (e) {
        var c = cli(parseInt(e.target.dataset.id, 10));
        c.anexos.push('contrato-assinado-' + (c.anexos.length + 1) + '.pdf'); salvar(); toast('Anexo simulado adicionado.'); render();
      });
    }
    if (r === 'financeiro') {
      var l = cobrancas();
      document.querySelectorAll('.tg').forEach(function (b) {
        b.onclick = function () {
          var c = l[+b.dataset.i];
          if (c.tipo === 'm') S.mensalidades[c.ref] = !c.pago;
          else S.compromissos.forEach(function (p) { if (p.id === c.ref) p.pago = !c.pago; });
          salvar(); var y = window.scrollY; render(); window.scrollTo(0, y);
          var nb = document.querySelector('.tg[data-i="' + b.dataset.i + '"]'); if (nb) nb.focus();
        };
      });
    }
    if (r === 'feedback') on('reset', function () { S = JSON.parse(JSON.stringify(window.DADOS_INICIAIS)); salvar(); toast('Dados de exemplo restaurados.'); render(); });
  }
  window.addEventListener('hashchange', function () { render(); main.focus({ preventScroll: true }); window.scrollTo(0, 0); });
  render();
})();

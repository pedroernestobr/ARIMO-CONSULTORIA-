(function () {
  // Cases: clique abre o detalhe
  var CASES = {
    viver: {
      tag: 'Educação em IA · B2B', title: 'Viver de IA', num: 'R$ 3 milhões em 10 meses no one-to-one',
      desafio: 'Vender programas de educação em IA de alto valor, com ticket médio de R$ 45 mil, para empresários e líderes.',
      feito: 'Conduzi cada negociação do diagnóstico ao fechamento, com venda consultiva, SPIN Selling e gestão de pipeline no CRM.',
      resultado: 'R$ 3 milhões vendidos sozinho em 10 meses, com 20% de conversão, e R$ 1 milhão em um único mês no lançamento em parceria com o G4.'
    },
    vae: {
      tag: 'Consultoria B2C · Brasil e EUA', title: 'Vá e Vença', num: 'De melhor closer a Head Comercial',
      desafio: 'Escalar as vendas de uma consultoria em plena expansão para os Estados Unidos.',
      feito: 'Como closer, fui eleito 6 vezes seguidas o melhor da operação. Promovido a Head Comercial, liderei um time de 8 pessoas e automatizei o agendamento do inbound com IA, N8N e Make.',
      resultado: 'R$ 2 milhões em contratos em 6 meses como closer, a operação saindo de 15 para 30 reuniões por dia e a empresa chegando a R$ 6 milhões por ano, com metade da receita em dólar.'
    },
    caporale: {
      tag: 'Direito empresarial', title: 'Caporale Advogados', num: '7 a 10 contratos por mês',
      desafio: 'Transformar empresários interessados em clientes de um escritório de direito empresarial, em uma venda de alta confiança.',
      feito: 'Reuniões de diagnóstico, tradução do risco jurídico em impacto no negócio, negociação de honorários e organização do pipeline e do CRM.',
      resultado: 'Média de 7 a 10 contratos fechados por mês.'
    },
    eixo: {
      tag: 'Marcas e patentes', title: 'Eixo Propriedade Intelectual', num: 'De SDR a closer',
      desafio: 'Gerar e converter demanda para registro de marcas e patentes junto ao INPI.',
      feito: 'Como SDR, prospectei, qualifiquei e recuperei leads com no-show. Promovido a closer, passei a conduzir as vendas one-to-one.',
      resultado: 'De 4 a 6 reuniões agendadas por dia como SDR e média de 8 contratos fechados por mês como closer.'
    },
    bluetec: {
      tag: 'Software · Outbound', title: 'Blue Tec', num: '15 contratos em 8 meses',
      desafio: 'Vender software de gestão para supermercados partindo de listas frias, sem demanda pronta.',
      feito: 'Prospecção ativa, abordagem e condução da venda até o fechamento.',
      resultado: '15 contratos fechados em 8 meses, no primeiro emprego em vendas.'
    }
  };
  var modal = document.getElementById('case-modal');
  if (modal) {
    document.querySelectorAll('[data-case]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var c = CASES[btn.dataset.case];
        document.getElementById('cm-tag').textContent = c.tag;
        document.getElementById('cm-title').textContent = c.title;
        document.getElementById('cm-num').textContent = c.num;
        document.getElementById('cm-desafio').textContent = c.desafio;
        document.getElementById('cm-feito').textContent = c.feito;
        document.getElementById('cm-resultado').textContent = c.resultado;
        modal.showModal();
      });
    });
    modal.querySelector('.modal__close').addEventListener('click', function () { modal.close(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });
    modal.querySelectorAll('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function () { modal.close(); }); });
  }

  var form = document.getElementById('lead-form');
  var status = form.querySelector('.form__status');
  var button = form.querySelector('button[type="submit"]');

  // Botões "Quero uma consultoria" / "Contratar palestra" já marcam o interesse no formulário
  document.querySelectorAll('[data-interesse]').forEach(function (el) {
    el.addEventListener('click', function () {
      var radio = form.querySelector('input[name="interesse"][value="' + el.dataset.interesse + '"]');
      if (radio) radio.checked = true;
      setTimeout(function () { form.querySelector('input[name="nome"]').focus({ preventScroll: true }); }, 400);
    });
  });

  // Máscara simples de telefone BR
  var tel = form.querySelector('input[name="whatsapp"]');
  tel.addEventListener('input', function () {
    var d = tel.value.replace(/\D/g, '').slice(0, 11);
    if (d.length > 6) tel.value = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
    else if (d.length > 2) tel.value = '(' + d.slice(0, 2) + ') ' + d.slice(2);
    else tel.value = d;
  });

  function setStatus(msg, kind) {
    status.textContent = msg;
    status.className = 'form__status' + (kind ? ' ' + kind : '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = Object.fromEntries(new FormData(form).entries());
    var nome = form.elements.nome, whats = form.elements.whatsapp;
    nome.setAttribute('aria-invalid', String(!data.nome.trim()));
    whats.setAttribute('aria-invalid', String(data.whatsapp.replace(/\D/g, '').length < 10));
    if (!data.nome.trim() || data.whatsapp.replace(/\D/g, '').length < 10) {
      setStatus('Preencha seu nome e um WhatsApp válido.', 'err');
      return;
    }
    if (data.site) return; // robô

    button.disabled = true;
    setStatus('Enviando…');
    data.origem = location.href;

    fetch(window.ARIMO_CONFIG.leadEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      form.reset();
      setStatus('Recebido! Vou te chamar no WhatsApp em breve.', 'ok');
    }).catch(function () {
      setStatus('Não foi possível enviar agora. Me chame direto no WhatsApp: (11) 92791-6052.', 'err');
    }).finally(function () {
      button.disabled = false;
    });
  });
})();

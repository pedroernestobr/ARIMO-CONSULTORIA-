(function () {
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

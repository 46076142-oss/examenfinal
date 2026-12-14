/* ==========================================================================
   Facultad de Ciencias Sociales – Comportamiento del sitio
   - Año actual en el pie de página
   - Botón "volver arriba"
   - Pausa/reanudación del carrusel (WCAG 2.2.2)
   - Validación del formulario con mensajes claros y retroalimentación accesible
   ========================================================================== */
(function () {
  'use strict';

  /* --- Año del pie --- */
  var anio = document.getElementById('anio');
  if (anio) anio.textContent = new Date().getFullYear();

  /* --- Botón volver arriba --- */
  var btnTop = document.getElementById('btnTop');
  if (btnTop) {
    window.addEventListener('scroll', function () {
      btnTop.classList.toggle('show', window.scrollY > 500);
    }, { passive: true });
    btnTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      var main = document.getElementById('contenido');
      if (main) main.focus({ preventScroll: true });   // el foco sigue al usuario
    });
  }

  /* --- Carrusel: botón pausar / reanudar --- */
  var carruselEl = document.getElementById('carruselHero');
  var btnPausa = document.getElementById('btnPausa');
  if (carruselEl && btnPausa && window.bootstrap) {
    var carrusel = bootstrap.Carousel.getOrCreateInstance(carruselEl);
    var reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var enPausa = false;

    function fijarPausa(valor) {
      enPausa = valor;
      if (enPausa) { carrusel.pause(); } else { carrusel.cycle(); }
      btnPausa.setAttribute('aria-pressed', String(enPausa));
      btnPausa.textContent = enPausa ? 'Reanudar animación' : 'Pausar animación';
    }
    if (reducirMovimiento) { fijarPausa(true); }   // respeta la preferencia del sistema
    btnPausa.addEventListener('click', function () { fijarPausa(!enPausa); });
  }

  /* --- Formulario de contacto --- */
  var form = document.getElementById('formContacto');
  if (!form) return;

  var estado = document.getElementById('estadoForm');
  var mensaje = document.getElementById('mensaje');
  var contador = document.getElementById('contador');

  if (mensaje && contador) {
    mensaje.addEventListener('input', function () {
      contador.textContent = mensaje.value.length + ' / ' + mensaje.maxLength + ' caracteres';
    });
  }

  // Solo números en el teléfono
  var tel = document.getElementById('telefono');
  if (tel) {
    tel.addEventListener('input', function () { tel.value = tel.value.replace(/\D/g, '').slice(0, 9); });
  }

  // Marca cada campo como válido/inválido y sincroniza aria-invalid (lectores de pantalla)
  function marcar(campo) {
    if (campo.type === 'radio' || campo.type === 'reset' || campo.type === 'submit') return;
    var ok = campo.checkValidity();
    if (campo.id === 'nombre' && ok) { ok = campo.value.trim().length >= 5; }
    campo.classList.toggle('is-invalid', !ok);
    campo.classList.toggle('is-valid', ok && campo.required);
    campo.setAttribute('aria-invalid', String(!ok));
  }

  // Validación en vivo al salir del campo y al corregir
  Array.prototype.forEach.call(form.elements, function (campo) {
    campo.addEventListener('blur', function () { if (campo.value !== '' || campo.classList.contains('is-invalid')) marcar(campo); });
    campo.addEventListener('input', function () { if (campo.classList.contains('is-invalid')) marcar(campo); });
    campo.addEventListener('change', function () { marcar(campo); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    estado.innerHTML = '';
    var invalidos = [];
    Array.prototype.forEach.call(form.elements, function (campo) {
      if (!campo.willValidate) return;
      marcar(campo);
      if (campo.classList.contains('is-invalid')) invalidos.push(campo);
    });

    if (invalidos.length) {
      // Resumen de errores anunciado a lectores de pantalla + foco en el primer error
      var etiqueta = function (c) {
        var l = form.querySelector('label[for="' + c.id + '"]');
        return l ? l.textContent.replace('*', '').trim() : c.name;
      };
      estado.innerHTML = '<div class="alert alert-danger" role="alert" tabindex="-1" id="resumenErrores">' +
        '<strong>Revisa el formulario:</strong> hay ' + invalidos.length + (invalidos.length === 1 ? ' campo' : ' campos') +
        ' por corregir (' + invalidos.map(etiqueta).join(', ') + ').</div>';
      invalidos[0].focus();
      return;
    }

    // Éxito (simulado: en un sitio real aquí se enviaría la información al servidor)
    var nombre = document.getElementById('nombre').value.trim().split(/\s+/)[0];
    form.reset();   // (el evento reset limpia el estado, por eso el mensaje se escribe después)
    estado.innerHTML = '<div class="alert alert-success d-flex justify-content-between align-items-start gap-3" role="alert" tabindex="-1" id="exito">' +
      '<div><strong>¡Gracias, ' + nombre.replace(/[<>&"]/g, '') + '!</strong> Recibimos tu solicitud. Un asesor te contactará en menos de 48 horas hábiles.</div>' +
      '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar mensaje"></button></div>';
    Array.prototype.forEach.call(form.elements, function (c) { c.classList.remove('is-valid', 'is-invalid'); c.removeAttribute('aria-invalid'); });
    if (contador) contador.textContent = '0 / ' + mensaje.maxLength + ' caracteres';
    document.getElementById('exito').focus();
  });

  form.addEventListener('reset', function () {
    estado.innerHTML = '';
    Array.prototype.forEach.call(form.elements, function (c) { c.classList.remove('is-valid', 'is-invalid'); c.removeAttribute('aria-invalid'); });
    if (contador) contador.textContent = '0 / ' + mensaje.maxLength + ' caracteres';
  });
})();

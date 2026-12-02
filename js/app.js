/**
 * CERO DESPERDICIO - Inicializador Principal de la Aplicación
 * Conecta los eventos del DOM, controles de demostración y formularios.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Inicializar UI
  window.appUi.init();

  // 2. Control del Selector de Demostración Rápida
  const demoSelector = document.getElementById('demo-user-selector');
  if (demoSelector) {
    demoSelector.addEventListener('change', (e) => {
      const val = e.target.value;
      if (val === 'guest:none') {
        window.appState.switchUser(null, null);
        window.appUi.toast('Modo visitante activado.', 'info');
        window.appUi.navigate('landing');
      } else {
        const [tipo, id] = val.split(':');
        window.appState.switchUser(tipo, id);
        window.appUi.toast(`Cambiado a: ${tipo === 'negocio' ? 'Negocio' : 'Comedor'}`, 'success');
        if (tipo === 'negocio') {
          window.appUi.navigate('dashboard-negocio');
        } else if (tipo === 'comedor') {
          window.appUi.navigate('dashboard-comedor');
        }
      }
    });
  }

  // 3. Botón de Reiniciar Datos Iniciales
  const resetBtn = document.getElementById('demo-reset-data-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm('¿Deseas reiniciar los datos de prueba a su estado original? Esto restablecerá los 5 negocios, 4 comedores y publicaciones de Managua.')) {
        window.appState.resetToDefaults();
        window.appUi.toast('¡Datos restablecidos con éxito!', 'success');
        window.appUi.navigate('dashboard-negocio');
      }
    });
  }

  // 4. Botón de Guía de Exposición
  const guideBtn = document.getElementById('demo-guide-btn');
  if (guideBtn) {
    guideBtn.addEventListener('click', () => {
      window.appUi.showDemoGuideModal();
    });
  }

  // 5. Formulario de Publicar Excedente
  const publishForm = document.getElementById('form-publicar-excedente');
  if (publishForm) {
    publishForm.addEventListener('submit', (e) => {
      window.appUi.handlePublishSubmit(e);
    });
  }

  // 6. Formulario de Inicio de Sesión
  const loginForm = document.getElementById('form-login');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const accountVal = document.getElementById('login-account-select').value;
      if (!accountVal) {
        window.appUi.toast('Selecciona una cuenta para ingresar.', 'warning');
        return;
      }
      const [tipo, id] = accountVal.split(':');
      window.appState.switchUser(tipo, id);
      window.appUi.toast('Inicio de sesión exitoso.', 'success');
      if (tipo === 'negocio') {
        window.appUi.navigate('dashboard-negocio');
      } else {
        window.appUi.navigate('dashboard-comedor');
      }
    });
  }

  // 7. Formulario de Registro
  const regForm = document.getElementById('form-registro');
  if (regForm) {
    regForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const tipo = document.querySelector('input[name="regTipo"]:checked')?.value || 'negocio';
      const nombre = document.getElementById('reg-nombre').value.trim();
      const direccion = document.getElementById('reg-direccion').value.trim();
      const telefono = document.getElementById('reg-telefono').value.trim();
      const lat = document.getElementById('reg-lat')?.value;
      const lng = document.getElementById('reg-lng')?.value;
      const ubicacionAproximada = (document.getElementById('reg-ubicacion-aprox')?.value || 'true') === 'true';

      if (!nombre || !direccion) {
        window.appUi.toast('Por favor completa el nombre y la dirección.', 'error');
        return;
      }

      if (tipo === 'negocio') {
        const tipoNegocio = document.getElementById('reg-biz-tipo').value;
        const newBiz = window.appState.addBusiness({
          nombre,
          tipo: tipoNegocio,
          direccion,
          telefono,
          lat: lat || undefined,
          lng: lng || undefined,
          ubicacionAproximada
        });
        window.appState.switchUser('negocio', newBiz.id);
        window.appUi.toast(`¡Bienvenido! Negocio registrado correctamente.`, 'success');
        window.appUi.navigate('dashboard-negocio');
      } else {
        const necesidad = document.getElementById('reg-dining-necesidad').value;
        const cap = parseFloat(document.getElementById('reg-dining-cap').value) || 25;
        const newRoom = window.appState.addDiningRoom({
          nombre,
          necesidad,
          capacidadDisponibleKg: cap,
          capacidadMaxKg: cap + 15,
          direccion,
          telefono,
          lat: lat || undefined,
          lng: lng || undefined,
          ubicacionAproximada
        });
        window.appState.switchUser('comedor', newRoom.id);
        window.appUi.toast(`¡Bienvenido! Comedor comunitario registrado correctamente.`, 'success');
        window.appUi.navigate('dashboard-comedor');
      }
    });
  }

  // Cambio de pestañas en formulario de registro
  const regTypeRadios = document.querySelectorAll('input[name="regTipo"]');
  regTypeRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      const bizFields = document.getElementById('reg-biz-fields');
      const diningFields = document.getElementById('reg-dining-fields');
      if (e.target.value === 'negocio') {
        if (bizFields) bizFields.style.display = 'block';
        if (diningFields) diningFields.style.display = 'none';
      } else {
        if (bizFields) bizFields.style.display = 'none';
        if (diningFields) diningFields.style.display = 'block';
      }
    });
  });

  // 7b. Geolocalización opcional en Registro
  const geoBtn = document.getElementById('reg-use-geo-btn');
  if (geoBtn) {
    geoBtn.addEventListener('click', () => {
      const geoStatus = document.getElementById('reg-geo-status');
      const latInput = document.getElementById('reg-lat');
      const lngInput = document.getElementById('reg-lng');
      const aproxInput = document.getElementById('reg-ubicacion-aprox');

      if (!navigator.geolocation) {
        if (geoStatus) {
          geoStatus.textContent = 'Tu navegador no soporta geolocalización. Se usará una ubicación aproximada en Managua.';
        }
        window.appUi.toast('Geolocalización no disponible en este navegador.', 'warning');
        return;
      }

      geoBtn.disabled = true;
      if (geoStatus) geoStatus.textContent = 'Solicitando permiso de ubicación al navegador...';

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(5);
          const lng = pos.coords.longitude.toFixed(5);
          if (latInput) latInput.value = lat;
          if (lngInput) lngInput.value = lng;
          if (aproxInput) aproxInput.value = 'false';
          if (geoStatus) {
            geoStatus.textContent = `✅ Ubicación detectada (${lat}, ${lng}).`;
            geoStatus.className = 'form-hint geo-status-text geo-ok';
          }
          geoBtn.disabled = false;
          window.appUi.toast('Ubicación actual capturada correctamente.', 'success');
        },
        (err) => {
          if (latInput) latInput.value = '';
          if (lngInput) lngInput.value = '';
          if (aproxInput) aproxInput.value = 'true';
          let msg = 'Permiso denegado o no disponible. Se usará una ubicación de referencia en Managua.';
          if (err && err.code === 1) {
            msg = 'Permiso de ubicación rechazado. No hay problema: se usará una ubicación de referencia en Managua.';
          }
          if (geoStatus) {
            geoStatus.textContent = msg;
            geoStatus.className = 'form-hint geo-status-text';
          }
          geoBtn.disabled = false;
          window.appUi.toast('No se obtuvo la ubicación; se usará la referencia predeterminada.', 'info');
        },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
      );
    });
  }

  // Limpiar error de declaración de inocuidad al marcar el checkbox
  const declCheck = document.getElementById('pub-declaracion-inocuidad');
  if (declCheck) {
    declCheck.addEventListener('change', () => {
      if (declCheck.checked) {
        const err = document.getElementById('pub-declaracion-error');
        const box = document.getElementById('pub-declaracion-box');
        if (err) err.style.display = 'none';
        if (box) box.classList.remove('has-error');
      }
    });
  }

  // 8. Filtros de Historial
  const historySearch = document.getElementById('history-search-input');
  const historyFilter = document.getElementById('history-status-filter');
  if (historySearch) {
    historySearch.addEventListener('input', () => window.appUi.renderHistoryView());
  }
  if (historyFilter) {
    historyFilter.addEventListener('change', () => window.appUi.renderHistoryView());
  }

  // 9. Filtros de Mapa
  const filterBiz = document.getElementById('map-filter-biz');
  const filterDining = document.getElementById('map-filter-dining');
  const filterSurplus = document.getElementById('map-filter-surplus');

  if (filterBiz) {
    filterBiz.addEventListener('change', (e) => {
      if (window.appUi.mapInstance) window.appUi.mapInstance.setFilter('showBusinesses', e.target.checked);
    });
  }
  if (filterDining) {
    filterDining.addEventListener('change', (e) => {
      if (window.appUi.mapInstance) window.appUi.mapInstance.setFilter('showDiningRooms', e.target.checked);
    });
  }
  if (filterSurplus) {
    filterSurplus.addEventListener('change', (e) => {
      if (window.appUi.mapInstance) window.appUi.mapInstance.setFilter('showAvailableSurplus', e.target.checked);
    });
  }

  // 10. Modal generico: cerrar con tecla Escape o clic fuera
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.appUi.closeModal();
    }
  });

  const modalOverlay = document.getElementById('app-modal-generic');
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        window.appUi.closeModal();
      }
    });
  }
});

/**
 * CERO DESPERDICIO - Controlador de Interfaz de Usuario (UI & Router)
 * Renderizado de vistas, modales, toasts y flujo de donación paso a paso.
 */

class AppUI {
  constructor() {
    this.currentView = 'landing';
    this.mapInstance = null;
    this.countdownInterval = null;
    this.selectedDonationForResults = null;
  }

  init() {
    // Escuchar cambios de estado para reactividad
    window.appState.subscribe((event, data) => {
      this.handleStateChange(event, data);
    });

    // Iniciar temporizador para actualizar cuentas regresivas cada 30 segundos
    this.startCountdownTicker();

    // Actualizar barra de sesión demo
    this.updateDemoBar();

    // Iniciar en la vista adecuada según sesión
    const user = window.appState.getCurrentUser();
    if (user && user.tipo === 'negocio') {
      this.navigate('dashboard-negocio');
    } else if (user && user.tipo === 'comedor') {
      this.navigate('dashboard-comedor');
    } else {
      this.navigate('landing');
    }
  }

  handleStateChange(event, data) {
    this.updateDemoBar();
    
    // Si la vista actual es un dashboard, refrescarlo
    if (this.currentView === 'dashboard-negocio') {
      this.renderBusinessDashboard();
    } else if (this.currentView === 'dashboard-comedor') {
      this.renderDiningDashboard();
    } else if (this.currentView === 'impacto') {
      this.renderImpactDashboard();
    } else if (this.currentView === 'historial') {
      this.renderHistoryView();
    } else if (this.currentView === 'landing') {
      this.renderLandingStats();
    } else if (this.currentView === 'mapa' && this.mapInstance) {
      this.mapInstance.renderMarkers();
    }
  }

  // --- ENRUTADOR DE VISTAS (SPA) ---
  navigate(viewName, params = {}) {
    this.currentView = viewName;

    // Ocultar todas las vistas
    const views = document.querySelectorAll('.app-view');
    views.forEach(v => v.classList.remove('active'));

    // Mostrar vista objetivo
    const target = document.getElementById(`view-${viewName}`);
    if (target) {
      target.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Actualizar enlaces de navegación activa
    document.querySelectorAll('.nav-link').forEach(link => {
      if (link.dataset.view === viewName) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Inicializaciones específicas por vista
    switch (viewName) {
      case 'landing':
        this.renderLandingStats();
        break;
      case 'dashboard-negocio':
        this.renderBusinessDashboard();
        break;
      case 'dashboard-comedor':
        this.renderDiningDashboard();
        break;
      case 'publicar':
        this.renderPublishForm();
        break;
      case 'recomendaciones':
        this.renderRecommendationsView(params.donationId);
        break;
      case 'mapa':
        this.renderMapView();
        break;
      case 'impacto':
        this.renderImpactDashboard();
        break;
      case 'educacion':
        this.renderEducationView();
        break;
      case 'historial':
        this.renderHistoryView();
        break;
      case 'acerca':
        this.renderAboutView();
        break;
      case 'login':
        this.renderLoginView();
        break;
      case 'registro':
        this.renderRegisterView();
        break;
    }
  }

  // --- BARRA DEMO DE ROL RÁPIDO ---
  updateDemoBar() {
    const user = window.appState.getCurrentUser();
    const badge = document.getElementById('demo-current-user-badge');
    const select = document.getElementById('demo-user-selector');
    
    if (badge) {
      if (user) {
        const icon = user.tipo === 'negocio' ? '🏪' : '🍲';
        badge.innerHTML = `<span class="demo-role-tag ${user.tipo}">${icon} <strong>${user.nombre}</strong> (${user.tipo.toUpperCase()})</span>`;
      } else {
        badge.innerHTML = `<span class="demo-role-tag guest">🌐 Modo Visitante / Público</span>`;
      }
    }

    if (select) {
      this.populateAccountSelect(select, true);
      if (user) {
        select.value = `${user.tipo}:${user.id}`;
      } else {
        select.value = 'guest:none';
      }
    }

    // Actualizar botones de login/perfil en la barra de navegación principal
    const authActions = document.getElementById('navbar-auth-actions');
    if (authActions) {
      if (user) {
        authActions.innerHTML = `
          <div class="user-profile-menu">
            <span class="user-avatar-badge">${user.tipo === 'negocio' ? '🏪' : '🍲'}</span>
            <span class="user-name-text">${user.nombre}</span>
            <button class="btn btn-sm btn-outline-danger" onclick="window.appUi.logout()">Salir</button>
          </div>
        `;
      } else {
        authActions.innerHTML = `
          <button class="btn btn-sm btn-outline-light" onclick="window.appUi.navigate('login')">Ingresar</button>
          <button class="btn btn-sm btn-accent" onclick="window.appUi.navigate('registro')">Registrarse</button>
        `;
      }
    }
  }

  // --- 1. LANDING PAGE ---
  renderLandingStats() {
    const metrics = window.appState.getEnvironmentalMetrics();
    
    const setElem = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.innerText = val;
    };

    setElem('landing-kg-rescued', `${metrics.totalKgRecuperados} kg`);
    setElem('landing-portions', `${metrics.porcionesAprovechadas}`);
    setElem('landing-rescues-count', `${metrics.totalDonacionesRealizadas}`);
    setElem('landing-businesses-count', `${metrics.negociosParticipantes}`);
  }

  // --- 5. DASHBOARD NEGOCIO ---
  renderBusinessDashboard() {
    const user = window.appState.getCurrentUser();
    if (!user || user.tipo !== 'negocio') {
      this.toast('Acceso redirigido: Inicia sesión como negocio para ver este panel.', 'warning');
      this.navigate('login');
      return;
    }

    const business = window.appState.getBusinessById(user.id);
    const donations = window.appState.getDonations().filter(d => d.negocioId === user.id);
    const metrics = window.appState.getEnvironmentalMetrics(user.id, null);

    // Encabezado
    const headerEl = document.getElementById('biz-dashboard-header');
    if (headerEl && business) {
      headerEl.innerHTML = `
        <div class="biz-profile-banner">
          <div class="biz-avatar">${business.icono || '🏪'}</div>
          <div>
            <div class="biz-sub-tag">${business.tipo} &bull; ${business.direccion}</div>
            <h2>${business.nombre}</h2>
            <p class="text-muted">Propietario/a: <strong>${business.propietario}</strong> &bull; Tel: ${business.telefono}</p>
          </div>
          <div class="biz-header-actions">
            <button class="btn btn-primary btn-lg shadow-sm" onclick="window.appUi.navigate('publicar')">
              <span class="icon">+</span> Publicar Nuevo Excedente
            </button>
          </div>
        </div>
      `;
    }

    // Tarjetas de Métricas del Negocio
    const statsContainer = document.getElementById('biz-metrics-row');
    if (statsContainer) {
      statsContainer.innerHTML = `
        <div class="metric-card bg-emerald-light">
          <div class="metric-icon">⚖️</div>
          <div class="metric-data">
            <span class="metric-number">${metrics.totalKgRecuperados} kg</span>
            <span class="metric-label">Alimentos recuperados</span>
          </div>
        </div>
        <div class="metric-card bg-amber-light">
          <div class="metric-icon">🍽️</div>
          <div class="metric-data">
            <span class="metric-number">${metrics.porcionesAprovechadas}</span>
            <span class="metric-label">Porciones aprovechadas</span>
          </div>
        </div>
        <div class="metric-card bg-teal-light">
          <div class="metric-icon">🤝</div>
          <div class="metric-data">
            <span class="metric-number">${metrics.totalDonacionesRealizadas}</span>
            <span class="metric-label">Rescates completados</span>
          </div>
        </div>
        <div class="metric-card bg-green-light">
          <div class="metric-icon">🌱</div>
          <div class="metric-data">
            <span class="metric-number">${metrics.kgResiduosDesviados} kg</span>
            <span class="metric-label">Desviados de vertedero</span>
          </div>
        </div>
      `;
    }

    // Lista de Excedentes Activos / Historial del Negocio
    const tableBody = document.getElementById('biz-donations-list');
    if (tableBody) {
      if (donations.length === 0) {
        tableBody.innerHTML = `
          <div class="empty-state">
            <span class="empty-icon">🥖</span>
            <h3>No tienes excedentes registrados aún</h3>
            <p>Comienza a rescatar alimentos aptos publicando el primer excedente de tu cocina o mostrador.</p>
            <button class="btn btn-primary" onclick="window.appUi.navigate('publicar')">Publicar Primer Excedente</button>
          </div>
        `;
      } else {
        let html = '<div class="donations-grid">';
        donations.forEach(don => {
          const timeInfo = window.PriorityAlgorithm.calculateTimeRemaining(don.horaLimite);
          const badgeClass = this.getStatusBadgeClass(don.estado);
          const assignedRoom = don.comedorId ? window.appState.getDiningRoomById(don.comedorId) : null;

          html += `
            <div class="donation-card ${don.estado.toLowerCase()}">
              <div class="card-top">
                <span class="badge ${badgeClass}">${don.estado}</span>
                <span class="time-remaining ${timeInfo.expired ? 'expired-tag' : ''}">
                  ⏱️ ${timeInfo.text}
                </span>
              </div>
              <h3 class="card-title">${don.producto}</h3>
              <div class="card-meta">
                <span>📦 <strong>${don.cantidad}</strong> (${don.pesoKg} kg)</span>
                <span>🏷️ ${don.categoria}</span>
              </div>
              <p class="card-desc">${don.descripcion}</p>
              
              <div class="card-safety-pills">
                ${don.preparadoHoy ? '<span class="pill pill-safe">✓ Preparado hoy</span>' : ''}
                ${don.empacado ? '<span class="pill pill-safe">✓ Empacado</span>' : ''}
                ${don.requiereRefrigeracion ? '<span class="pill pill-cold">❄️ Requiere frío</span>' : '<span class="pill">Ambiente</span>'}
              </div>

              ${assignedRoom ? `
                <div class="assigned-dining-box">
                  <span class="label">Comedor Asignado:</span>
                  <strong>${assignedRoom.nombre}</strong> (Resp: ${assignedRoom.responsable})
                </div>
              ` : ''}

              <div class="card-actions">
                <button class="btn btn-sm btn-outline-primary" onclick="window.appUi.showDonationDetail('${don.id}')">
                  Ver Ficha Completa
                </button>
                ${don.estado === 'Disponible' ? `
                  <button class="btn btn-sm btn-accent" onclick="window.appUi.navigate('recomendaciones', { donationId: '${don.id}' })">
                    🎯 Ver Comedores Recomendados
                  </button>
                ` : ''}
                ${don.estado === 'Reservado' ? `
                  <button class="btn btn-sm btn-success" onclick="window.appUi.confirmDispatch('${don.id}')">
                    🚚 Confirmar Entrega / Despacho
                  </button>
                ` : ''}
              </div>
            </div>
          `;
        });
        html += '</div>';
        tableBody.innerHTML = html;
      }
    }
  }

  // --- 6. FORMULARIO PUBLICAR EXCEDENTE ---
  renderPublishForm() {
    const user = window.appState.getCurrentUser();
    const bizSelect = document.getElementById('pub-negocio-id');
    const businesses = window.appState.getBusinesses();

    if (bizSelect) {
      bizSelect.innerHTML = businesses.map(b => `
        <option value="${b.id}" ${user && user.id === b.id ? 'selected' : ''}>
          ${b.nombre} (${b.tipo}) - ${b.direccion}
        </option>
      `).join('');
    }

    // Establecer hora límite por defecto: 4 horas adelante
    const deadlineInput = document.getElementById('pub-hora-limite');
    if (deadlineInput) {
      const future = new Date(Date.now() + 4 * 60 * 60 * 1000);
      const localIso = new Date(future.getTime() - future.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      deadlineInput.value = localIso;
    }

    // Reiniciar confirmación obligatoria de inocuidad
    const declCheck = document.getElementById('pub-declaracion-inocuidad');
    const declErr = document.getElementById('pub-declaracion-error');
    const declBox = document.getElementById('pub-declaracion-box');
    if (declCheck) declCheck.checked = false;
    if (declErr) declErr.style.display = 'none';
    if (declBox) declBox.classList.remove('has-error');
  }

  handlePublishSubmit(event) {
    event.preventDefault();
    const form = event.target;

    const negocioId = form.negocioId.value;
    const producto = form.producto.value.trim();
    const categoria = form.categoria.value;
    const cantidad = form.cantidad.value.trim();
    const pesoKg = parseFloat(form.pesoKg.value);
    const horaLimite = form.horaLimite.value;
    const descripcion = form.descripcion.value.trim();
    const preparadoHoy = form.preparadoHoy.checked;
    const empacado = form.empacado.checked;
    const requiereRefrigeracion = form.requiereRefrigeracion.checked;
    const declaracionEl = document.getElementById('pub-declaracion-inocuidad');
    const declaracionAceptada = declaracionEl ? declaracionEl.checked : false;

    const declErr = document.getElementById('pub-declaracion-error');
    const declBox = document.getElementById('pub-declaracion-box');

    if (!declaracionAceptada) {
      if (declErr) declErr.style.display = 'block';
      if (declBox) declBox.classList.add('has-error');
      this.toast('Falta confirmar la declaración de inocuidad alimentaria antes de publicar.', 'error');
      if (declaracionEl) declaracionEl.focus();
      return;
    }

    if (declErr) declErr.style.display = 'none';
    if (declBox) declBox.classList.remove('has-error');

    if (!producto || !cantidad || isNaN(pesoKg) || pesoKg <= 0) {
      this.toast('Por favor completa los campos obligatorios del alimento y su peso.', 'error');
      return;
    }

    const limitDate = new Date(horaLimite);
    if (!horaLimite || isNaN(limitDate.getTime()) || limitDate <= new Date()) {
      this.toast('La hora límite de retiro debe ser posterior a la hora actual.', 'error');
      return;
    }

    // Crear la donación en el estado
    const newDonation = window.appState.createDonation({
      negocioId,
      producto,
      categoria,
      cantidad,
      pesoKg,
      horaLimite: limitDate.toISOString(),
      descripcion,
      preparadoHoy,
      empacado,
      requiereRefrigeracion
    });

    this.toast('¡Excedente publicado con éxito! Calculando comedores elegibles recomendados...', 'success');

    // Redirigir directamente a la pantalla de comedores recomendados
    this.navigate('recomendaciones', { donationId: newDonation.id });
  }

  // --- 7. PÁGINA DE RESULTADOS CON COMEDORES RECOMENDADOS ---
  renderRecommendationsView(donationId) {
    window.appState.checkExpirations();

    let donation = null;
    if (donationId) {
      donation = window.appState.getDonationById(donationId);
    } else {
      // Buscar primera donación disponible
      donation = window.appState.getDonations().find(d => d.estado === 'Disponible');
    }

    const container = document.getElementById('recommendations-container');
    if (!container) return;

    if (!donation) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">🔍</span>
          <h3>No se seleccionó ningún excedente activo</h3>
          <p>Publica un excedente o selecciona una publicación disponible desde tu panel.</p>
          <button class="btn btn-primary" onclick="window.appUi.navigate('publicar')">Publicar Excedente</button>
        </div>
      `;
      return;
    }

    const business = window.appState.getBusinessById(donation.negocioId);
    const diningRooms = window.appState.getDiningRooms();

    // Ejecutar el algoritmo multicriterio con filtro previo de elegibilidad
    const ranked = window.PriorityAlgorithm.rankDiningRoomsForDonation(business, donation, diningRooms);
    const eligibleCount = ranked.filter(item => item.esElegible).length;
    const timeRemaining = window.PriorityAlgorithm.calculateTimeRemaining(donation.horaLimite);
    const isExpiredOrClosed = timeRemaining.expired || donation.estado !== 'Disponible';

    let html = `
      <div class="recommendation-header-box">
        <div class="pub-badge-info">
          <span class="badge ${this.getStatusBadgeClass(donation.estado)}">${donation.estado}</span>
          <span class="text-muted">Publicado por <strong>${business ? business.nombre : 'Negocio'}</strong></span>
        </div>
        <h2>${donation.producto}</h2>
        <div class="rec-summary-row">
          <span>📦 Cantidad: <strong>${donation.cantidad}</strong></span>
          <span>⚖️ Peso: <strong>${donation.pesoKg} kg</strong></span>
          <span>⏱️ Ventana de rescate restante: <strong>${timeRemaining.text}</strong></span>
          <span>📍 Ubicación origen: <strong>${business ? business.direccion : 'Managua'}</strong></span>
        </div>
        <div class="algorithm-badge-banner">
          <span class="icon">💡</span>
          <div>
            <strong>Evaluación Multicriterio de Prioridad (0 a 100%):</strong>
            <p>Primero se verifica la elegibilidad (comedor activo, capacidad suficiente para los <strong>${donation.pesoKg} kg</strong> y ventana vigente). Luego se ponderan <em>cercanía</em> (40%), <em>necesidad</em> (30%), <em>capacidad</em> (20%) y <em>tiempo</em> (10%).</p>
          </div>
          <button class="btn btn-sm btn-outline-primary" onclick="window.appUi.showAlgorithmInfoModal()">
            📖 Explicación para la Exposición
          </button>
        </div>
      </div>
    `;

    if (isExpiredOrClosed) {
      html += `
        <div class="alert alert-warning mb-4">
          ⚠️ <strong>Publicación no disponible para asignar:</strong> Esta donación se encuentra en estado <strong>${donation.estado}</strong> (${timeRemaining.expired ? 'ventana de rescate vencida' : 'ya gestionada'}).
        </div>
      `;
    } else if (eligibleCount === 0) {
      html += `
        <div class="no-eligible-banner mb-4">
          <span class="icon">⚠️</span>
          <div>
            <h4>Ningún comedor comunitario resulta elegible en este momento</h4>
            <p>Ningún comedor activo dispone de capacidad suficiente para recibir los <strong>${donation.pesoKg} kg</strong> completos de esta donación. No se emitirá una recomendación principal para evitar sobrecargar a los comedores.</p>
          </div>
        </div>
      `;
    }

    html += `<div class="ranked-dining-list">`;

    ranked.forEach((item, index) => {
      const com = item.comedor;
      const isTop = item.esRecomendado === true;
      const isEligible = item.esElegible === true;
      const needClass = com.necesidad === 'Alta' ? 'badge-high' : (com.necesidad === 'Media' ? 'badge-med' : 'badge-low');

      html += `
        <div class="dining-rank-card ${isTop ? 'highlight-recommended' : ''} ${!isEligible ? 'not-eligible-card' : ''}">
          ${isTop ? `
            <div class="top-recommended-ribbon">
              <span>⭐ RECOMENDADO POR EL SISTEMA</span>
            </div>
          ` : ''}

          <div class="rank-card-main">
            <div class="rank-number-circle">#${index + 1}</div>
            <div class="rank-info">
              <div class="rank-title-row">
                <h3>${com.nombre}</h3>
                <span class="badge ${needClass}">Necesidad ${com.necesidad}</span>
                ${!isEligible ? `<span class="badge badge-danger">${item.motivoNoElegible && item.motivoNoElegible.includes('Capacidad') ? 'Capacidad insuficiente' : 'No elegible'}</span>` : ''}
              </div>
              <p class="rank-address">📍 ${com.direccion} &bull; <strong>${item.distanceKm} km</strong> de distancia</p>
              <div class="rank-features-grid">
                <div>Capacidad disponible: <strong class="${!isEligible ? 'text-danger' : ''}">${com.capacidadDisponibleKg} kg</strong></div>
                <div>Beneficiarios diarios: <strong>${com.beneficiariosDiarios} personas</strong></div>
                <div>Responsable: <strong>${com.responsable}</strong> (${com.telefono})</div>
              </div>
              ${!isEligible ? `<p class="ineligible-reason-note">⛔ ${item.motivoNoElegible}. No puede ser recomendado ni asignado.</p>` : ''}
            </div>

            <div class="rank-score-box">
              <div class="score-circle ${isTop ? 'score-top' : ''} ${!isEligible ? 'score-ineligible' : ''}">
                <span class="score-val">${isEligible ? item.totalScore + '%' : 'N/E'}</span>
                <span class="score-label">${isEligible ? 'Prioridad' : 'No elegible'}</span>
              </div>
              <button class="btn btn-sm btn-link" onclick="window.appUi.showScoreDetailModal('${com.id}', '${donation.id}')">
                🔍 Ver desglose
              </button>
            </div>
          </div>

          <div class="rank-card-footer">
            <div class="score-breakdown-bar">
              <div class="mini-bar-item" title="Distancia: ${item.breakdown.distanceScore}/40 pts">
                <span class="mini-bar-label">Distancia:</span>
                <div class="progress-track"><div class="progress-fill fill-blue" style="width: ${(item.breakdown.distanceScore / 40) * 100}%;"></div></div>
                <span class="mini-bar-pts">${item.breakdown.distanceScore} pts</span>
              </div>
              <div class="mini-bar-item" title="Necesidad: ${item.breakdown.needScore}/30 pts">
                <span class="mini-bar-label">Necesidad:</span>
                <div class="progress-track"><div class="progress-fill fill-amber" style="width: ${(item.breakdown.needScore / 30) * 100}%;"></div></div>
                <span class="mini-bar-pts">${item.breakdown.needScore} pts</span>
              </div>
              <div class="mini-bar-item" title="Capacidad: ${item.breakdown.capacityScore}/20 pts">
                <span class="mini-bar-label">Capacidad:</span>
                <div class="progress-track"><div class="progress-fill fill-green" style="width: ${(item.breakdown.capacityScore / 20) * 100}%;"></div></div>
                <span class="mini-bar-pts">${item.breakdown.capacityScore} pts</span>
              </div>
              <div class="mini-bar-item" title="Ventana de tiempo: ${item.breakdown.timeScore}/10 pts">
                <span class="mini-bar-label">Tiempo:</span>
                <div class="progress-track"><div class="progress-fill fill-purple" style="width: ${(item.breakdown.timeScore / 10) * 100}%;"></div></div>
                <span class="mini-bar-pts">${item.breakdown.timeScore} pts</span>
              </div>
            </div>

            <div class="rank-btn-actions">
              ${business ? `
                <button class="btn btn-outline-secondary btn-sm" onclick="window.appUi.showMapRoute('${business.id}', '${com.id}')">
                  🗺️ Ver en Mapa
                </button>
              ` : ''}
              ${isEligible && !isExpiredOrClosed ? `
                <button class="btn ${isTop ? 'btn-primary' : 'btn-outline-primary'} btn-sm" onclick="window.appUi.assignDonationToDining('${donation.id}', '${com.id}')">
                  ${isTop ? '✨ Asignar / Enviar a este Comedor' : 'Asignar a este Comedor'}
                </button>
              ` : `
                <button class="btn btn-outline-secondary btn-sm" disabled title="${!isEligible ? item.motivoNoElegible : 'Publicación no disponible'}">
                  🚫 ${!isEligible ? 'No elegible' : 'No disponible'}
                </button>
              `}
            </div>
          </div>
        </div>
      `;
    });

    html += '</div>';
    container.innerHTML = html;
  }

  // --- 8. MAPA DE RESCATE ---
  renderMapView() {
    setTimeout(() => {
      if (!this.mapInstance) {
        this.mapInstance = new RescueMap('rescue-map');
      }
      this.mapInstance.init();
    }, 80);
  }

  retryMapInit() {
    if (this.mapInstance) {
      this.mapInstance.map = null;
    } else {
      this.mapInstance = new RescueMap('rescue-map');
    }
    this.mapInstance.init();
  }

  retryMapTiles() {
    if (this.mapInstance && this.mapInstance.map) {
      this.mapInstance.addBaseLayer(0);
    } else {
      this.retryMapInit();
    }
  }

  showMapRoute(negocioId, comedorId) {
    this.navigate('mapa');
    setTimeout(() => {
      const b = window.appState.getBusinessById(negocioId);
      const c = window.appState.getDiningRoomById(comedorId);
      if (b && c && this.mapInstance) {
        if (!this.mapInstance.map) {
          this.mapInstance.init();
        }
        if (this.mapInstance.map) {
          const dist = window.PriorityAlgorithm.calculateDistanceKm(b.lat, b.lng, c.lat, c.lng);
          this.mapInstance.drawRescueRoute(b.lat, b.lng, c.lat, c.lng, {
            text: `Ruta de rescate: ${b.nombre} ➔ ${c.nombre} (${dist} km)`
          });
          this.mapInstance.scheduleInvalidateSize();
        }
      }
    }, 220);
  }

  // --- 9. DASHBOARD DEL COMEDOR ---
  renderDiningDashboard() {
    const user = window.appState.getCurrentUser();
    if (!user || user.tipo !== 'comedor') {
      this.toast('Acceso redirigido: Inicia sesión como comedor comunitario.', 'warning');
      this.navigate('login');
      return;
    }

    const diningRoom = window.appState.getDiningRoomById(user.id);
    const allDonations = window.appState.getDonations();
    const metrics = window.appState.getEnvironmentalMetrics(null, user.id);

    // Donaciones disponibles en la ciudad
    const availableInCity = allDonations.filter(d => d.estado === 'Disponible');

    // Donaciones asignadas/reservadas por este comedor
    const myDonations = allDonations.filter(d => d.comedorId === user.id);

    // Encabezado
    const headerEl = document.getElementById('dining-dashboard-header');
    if (headerEl && diningRoom) {
      headerEl.innerHTML = `
        <div class="dining-profile-banner">
          <div class="dining-avatar">🍲</div>
          <div>
            <div class="dining-sub-tag">Comedor Comunitario &bull; Necesidad: <span class="badge ${diningRoom.necesidad === 'Alta' ? 'badge-high' : 'badge-med'}">${diningRoom.necesidad}</span></div>
            <h2>${diningRoom.nombre}</h2>
            <p class="text-muted">Responsable: <strong>${diningRoom.responsable}</strong> &bull; ${diningRoom.direccion} &bull; ${diningRoom.beneficiariosDiarios} beneficiarios diarios</p>
          </div>
          <div class="dining-header-stats">
            <div class="dining-cap-pill">
              <span>Capacidad libre:</span>
              <strong>${diningRoom.capacidadDisponibleKg} / ${diningRoom.capacidadMaxKg} kg</strong>
            </div>
          </div>
        </div>
      `;
    }

    // Métricas del comedor
    const metricsEl = document.getElementById('dining-metrics-row');
    if (metricsEl) {
      metricsEl.innerHTML = `
        <div class="metric-card bg-emerald-light">
          <div class="metric-icon">⚖️</div>
          <div class="metric-data">
            <span class="metric-number">${metrics.totalKgRecuperados} kg</span>
            <span class="metric-label">Alimentos recibidos</span>
          </div>
        </div>
        <div class="metric-card bg-amber-light">
          <div class="metric-icon">🍽️</div>
          <div class="metric-data">
            <span class="metric-number">${metrics.porcionesAprovechadas}</span>
            <span class="metric-label">Porciones servidas</span>
          </div>
        </div>
        <div class="metric-card bg-teal-light">
          <div class="metric-icon">🤝</div>
          <div class="metric-data">
            <span class="metric-number">${metrics.totalDonacionesRealizadas}</span>
            <span class="metric-label">Rescates completados</span>
          </div>
        </div>
        <div class="metric-card bg-purple-light">
          <div class="metric-icon">✨</div>
          <div class="metric-data">
            <span class="metric-number">${availableInCity.length}</span>
            <span class="metric-label">Excedentes disponibles ahora</span>
          </div>
        </div>
      `;
    }

    // 1. Excedentes Cercanos Disponibles para Aceptar
    const availableContainer = document.getElementById('dining-available-surplus-list');
    if (availableContainer) {
      if (availableInCity.length === 0) {
        availableContainer.innerHTML = `
          <div class="empty-state-sm">
            <p>No hay excedentes activos en este momento. Las publicaciones aparecerán aquí apenas los negocios las registren.</p>
          </div>
        `;
      } else {
        let html = '<div class="donations-grid">';
        availableInCity.forEach(don => {
          const biz = window.appState.getBusinessById(don.negocioId);
          const dist = diningRoom ? window.PriorityAlgorithm.calculateDistanceKm(diningRoom.lat, diningRoom.lng, biz.lat, biz.lng) : 0;
          const timeInfo = window.PriorityAlgorithm.calculateTimeRemaining(don.horaLimite);

          html += `
            <div class="donation-card available">
              <div class="card-top">
                <span class="badge badge-success">Disponible</span>
                <span class="time-remaining">⏱️ ${timeInfo.text}</span>
              </div>
              <h3 class="card-title">${don.producto}</h3>
              <p class="card-donor">De: <strong>${biz.nombre}</strong> (${dist} km de distancia)</p>
              <div class="card-meta">
                <span>📦 <strong>${don.cantidad}</strong> (${don.pesoKg} kg)</span>
                <span>🏷️ ${don.categoria}</span>
              </div>
              <p class="card-desc">${don.descripcion}</p>
              
              <div class="card-safety-pills">
                ${don.preparadoHoy ? '<span class="pill pill-safe">✓ Preparado hoy</span>' : ''}
                ${don.empacado ? '<span class="pill pill-safe">✓ Empacado</span>' : ''}
                ${don.requiereRefrigeracion ? '<span class="pill pill-cold">❄️ Requiere frío</span>' : ''}
              </div>

              <div class="card-actions">
                <button class="btn btn-sm btn-outline-primary" onclick="window.appUi.showDonationDetail('${don.id}')">
                  Ver Detalles
                </button>
                ${diningRoom && diningRoom.capacidadDisponibleKg >= don.pesoKg ? `
                  <button class="btn btn-sm btn-primary" onclick="window.appUi.acceptDonationByDining('${don.id}', '${diningRoom.id}')">
                    ✋ Aceptar Donación
                  </button>
                ` : `
                  <button class="btn btn-sm btn-outline-secondary" disabled title="Tu capacidad disponible (${diningRoom ? diningRoom.capacidadDisponibleKg : 0} kg) es menor que el peso (${don.pesoKg} kg)">
                    ⛔ Capacidad insuficiente
                  </button>
                `}
              </div>
            </div>
          `;
        });
        html += '</div>';
        availableContainer.innerHTML = html;
      }
    }

    // 2. Mis Donaciones en Curso y Recibidas
    const myDonationsContainer = document.getElementById('dining-my-donations-list');
    if (myDonationsContainer) {
      if (myDonations.length === 0) {
        myDonationsContainer.innerHTML = `
          <div class="empty-state-sm">
            <p>Aún no has reservado o recibido donaciones. Haz clic en "Aceptar Donación" arriba para coordinar el retiro.</p>
          </div>
        `;
      } else {
        let html = '<div class="donations-grid">';
        myDonations.forEach(don => {
          const biz = window.appState.getBusinessById(don.negocioId);
          const badgeClass = this.getStatusBadgeClass(don.estado);

          html += `
            <div class="donation-card ${don.estado.toLowerCase()}">
              <div class="card-top">
                <span class="badge ${badgeClass}">${don.estado}</span>
                <span class="card-donor">Origen: <strong>${biz.nombre}</strong></span>
              </div>
              <h3 class="card-title">${don.producto}</h3>
              <div class="card-meta">
                <span>📦 <strong>${don.cantidad}</strong> (${don.pesoKg} kg)</span>
                <span>📍 ${biz.direccion}</span>
              </div>

              <div class="step-guide-box">
                ${don.estado === 'Reservado' ? `
                  <div class="step-alert step-alert-warning">
                    <span>⏳ Donación reservada. El negocio está alistando el paquete para entrega.</span>
                  </div>
                ` : ''}
                ${don.estado === 'Entregado' ? `
                  <div class="step-alert step-alert-info">
                    <span>🚚 ¡El negocio ya despachó los alimentos! Por favor confirma cuando los tengas en tus manos.</span>
                  </div>
                ` : ''}
                ${don.estado === 'Completado' ? `
                  <div class="step-alert step-alert-success">
                    <span>🎉 ¡Rescate completado con éxito! Impacto ambiental sumado.</span>
                  </div>
                ` : ''}
              </div>

              <div class="card-actions">
                <button class="btn btn-sm btn-outline-primary" onclick="window.appUi.showDonationDetail('${don.id}')">
                  Ver Historial
                </button>
                ${don.estado === 'Reservado' ? `
                  <button class="btn btn-sm btn-outline-danger" onclick="window.appUi.cancelReservationUI('${don.id}')">
                    ❌ Liberar Reserva
                  </button>
                ` : ''}
                ${don.estado === 'Entregado' ? `
                  <button class="btn btn-sm btn-success" onclick="window.appUi.confirmReception('${don.id}')">
                    ✅ Confirmar Recepción (Cerrar Rescate)
                  </button>
                ` : ''}
              </div>
            </div>
          `;
        });
        html += '</div>';
        myDonationsContainer.innerHTML = html;
      }
    }
  }

  // --- 10. DETALLE DE DONACIÓN (MODAL / VISTA) ---
  showDonationDetail(donationId) {
    window.appState.checkExpirations();
    const don = window.appState.getDonationById(donationId);
    if (!don) return;
    this.selectedDonationForResults = don;

    const biz = window.appState.getBusinessById(don.negocioId);
    const dining = don.comedorId ? window.appState.getDiningRoomById(don.comedorId) : null;
    const timeInfo = window.PriorityAlgorithm.calculateTimeRemaining(don.horaLimite);
    const user = window.appState.getCurrentUser();

    const modalBody = document.getElementById('modal-generic-body');
    const modalTitle = document.getElementById('modal-generic-title');

    if (modalTitle) modalTitle.innerText = `Ficha de Rescate: ${don.producto}`;

    let timelineHtml = '<div class="rescue-timeline">';
    if (don.historialEstados && don.historialEstados.length > 0) {
      don.historialEstados.forEach((h, i) => {
        const dateStr = new Date(h.fecha).toLocaleTimeString('es-NI', { hour: '2-digit', minute: '2-digit' });
        timelineHtml += `
          <div class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="timeline-content">
              <strong>${h.estado}</strong> <span class="text-muted">(${dateStr})</span>
              <p>${h.nota}</p>
            </div>
          </div>
        `;
      });
    }
    timelineHtml += '</div>';

    if (modalBody) {
      modalBody.innerHTML = `
        <div class="donation-modal-detail">
          <div class="detail-banner">
            <div>
              <span class="badge ${this.getStatusBadgeClass(don.estado)}">${don.estado}</span>
              <h3>${don.producto}</h3>
              <p class="text-muted">${don.categoria} &bull; Publicado por <strong>${biz.nombre}</strong></p>
            </div>
            <div class="countdown-big-badge ${timeInfo.expired ? 'expired' : ''}">
              <span class="sub">Ventana de rescate</span>
              <strong id="modal-countdown-val">${timeInfo.text}</strong>
            </div>
          </div>

          <div class="detail-specs-grid">
            <div class="spec-cell">
              <span class="label">Cantidad:</span>
              <strong>${don.cantidad}</strong>
            </div>
            <div class="spec-cell">
              <span class="label">Peso estimado:</span>
              <strong>${don.pesoKg} kg</strong> (~${Math.round(don.pesoKg * 2)} porciones)
            </div>
            <div class="spec-cell">
              <span class="label">Hora Límite:</span>
              <strong>${new Date(don.horaLimite).toLocaleTimeString('es-NI', { hour: '2-digit', minute: '2-digit' })}</strong>
            </div>
            <div class="spec-cell">
              <span class="label">Ubicación del Negocio:</span>
              <strong>${biz.direccion}</strong>
            </div>
          </div>

          <div class="detail-desc-box">
            <h4>Descripción y Notas de Preparación</h4>
            <p>${don.descripcion || 'Sin observaciones adicionales.'}</p>
          </div>

          <div class="detail-safety-box">
            <h4>🛡️ Protocolo de Seguridad e Inocuidad</h4>
            <div class="safety-checks-list">
              <div class="safety-check ${don.preparadoHoy ? 'ok' : 'neutral'}">
                <span>${don.preparadoHoy ? '✅' : 'ℹ️'}</span> Preparado hoy en cocina
              </div>
              <div class="safety-check ${don.empacado ? 'ok' : 'neutral'}">
                <span>${don.empacado ? '✅' : 'ℹ️'}</span> Almacenado y empacado herméticamente
              </div>
              <div class="safety-check ${don.requiereRefrigeracion ? 'cold' : 'neutral'}">
                <span>${don.requiereRefrigeracion ? '❄️' : '☀️'}</span> ${don.requiereRefrigeracion ? 'Cadena de frío requerida' : 'Temperatura ambiente'}
              </div>
            </div>
            <p class="safety-legal-note">
              <em>"Solo deben publicarse alimentos que todavía sean considerados aptos para consumo y que hayan sido manipulados adecuadamente."</em>
            </p>
          </div>

          ${dining ? `
            <div class="detail-assigned-box">
              <h4>Comedor Comunitario Receptor</h4>
              <p><strong>${dining.nombre}</strong> &bull; Responsable: ${dining.responsable} &bull; Tel: ${dining.telefono}</p>
              <p class="text-muted">Dirección: ${dining.direccion}</p>
            </div>
          ` : ''}

          <div class="detail-timeline-section">
            <h4>Historial y Trazabilidad del Rescate</h4>
            ${timelineHtml}
          </div>

          <div class="modal-workflow-actions">
            ${don.estado === 'Disponible' ? `
              <button class="btn btn-outline-primary" onclick="window.appUi.closeModal(); window.appUi.navigate('recomendaciones', { donationId: '${don.id}' })">
                🎯 Ver Comedores Recomendados
              </button>
              <button class="btn btn-primary" onclick="window.appUi.acceptDonationPrompt('${don.id}')">
                ✋ Aceptar esta Donación
              </button>
            ` : ''}

            ${don.estado === 'Reservado' ? `
              <button class="btn btn-success" onclick="window.appUi.confirmDispatch('${don.id}')">
                🚚 Confirmar Despacho / Entrega
              </button>
            ` : ''}

            ${don.estado === 'Entregado' ? `
              <button class="btn btn-success" onclick="window.appUi.confirmReception('${don.id}')">
                ✅ Confirmar Recepción (Completar Donación)
              </button>
            ` : ''}

            ${don.estado === 'Completado' ? `
              <div class="alert alert-success w-100">
                🎉 <strong>¡Donación Completada!</strong> Ha sido recibida y aprovechada por la comunidad. Los indicadores ambientales se han actualizado automáticamente.
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }

    this.openModal();
  }

  // --- ACCIONES DEL FLUJO DE DONACIÓN ---
  // Paso 1: Asignar donación a un comedor desde la lista recomendada
  assignDonationToDining(donationId, diningRoomId) {
    const dining = window.appState.getDiningRoomById(diningRoomId);
    if (!dining) return;

    const res = window.appState.reserveDonation(
      donationId,
      diningRoomId,
      `Reservada para: ${dining.nombre} (Recomendado con alta prioridad). En espera de despacho.`
    );

    if (!res.ok) {
      this.toast(res.error, 'error');
      this.renderRecommendationsView(donationId);
      return;
    }

    this.toast(
      `¡Excelente! Donación reservada para ${dining.nombre}. Capacidad restante del comedor: ${res.diningRoom.capacidadDisponibleKg} kg.`,
      'success'
    );
    this.showDonationDetail(donationId);
  }

  // Paso 2: Comedor acepta la donación
  acceptDonationByDining(donationId, diningRoomId) {
    const dining = window.appState.getDiningRoomById(diningRoomId);
    const res = window.appState.reserveDonation(
      donationId,
      diningRoomId,
      `Aceptada formalmente por ${dining ? dining.nombre : 'Comedor Comunitario'}.`
    );

    if (!res.ok) {
      this.toast(res.error, 'error');
      if (this.currentView === 'dashboard-comedor') this.renderDiningDashboard();
      return;
    }

    this.toast(
      `¡Donación aceptada! Capacidad libre actualizada a ${res.diningRoom.capacidadDisponibleKg} kg.`,
      'success'
    );
    if (this.currentView === 'dashboard-comedor') {
      this.renderDiningDashboard();
    }
  }

  cancelReservationUI(donationId) {
    const res = window.appState.cancelReservation(donationId, 'Reserva liberada por el usuario');
    if (!res.ok) {
      this.toast(res.error, 'warning');
      return;
    }
    this.toast('Reserva cancelada. La capacidad fue devuelta al comedor.', 'info');
    if (this.currentView === 'dashboard-comedor') this.renderDiningDashboard();
    if (this.currentView === 'dashboard-negocio') this.renderBusinessDashboard();
  }

  acceptDonationPrompt(donationId) {
    const diningRooms = window.appState.getDiningRooms();
    const user = window.appState.getCurrentUser();
    let targetDiningId = (user && user.tipo === 'comedor') ? user.id : diningRooms[0].id;

    const don = window.appState.getDonationById(donationId);
    if (!don) return;
    const dining = window.appState.getDiningRoomById(targetDiningId);
    const res = window.appState.reserveDonation(
      donationId,
      targetDiningId,
      `Aceptada formalmente por ${dining ? dining.nombre : 'Comedor Comunitario'}.`
    );

    if (!res.ok) {
      this.toast(res.error, 'error');
      return;
    }

    this.toast(`¡Donación aceptada por ${dining.nombre}! Capacidad libre: ${res.diningRoom.capacidadDisponibleKg} kg.`, 'success');
    this.closeModal();
    this.showDonationDetail(donationId);
  }

  // Paso 3: Negocio confirma entrega física
  confirmDispatch(donationId) {
    const updated = window.appState.updateDonationStatus(donationId, 'Entregado', {
      nota: `El negocio entregó físicamente los alimentos al transporte/voluntario del comedor.`
    });

    if (!updated) {
      this.toast('No se puede marcar como entregada: la donación expiró o cambió de estado.', 'warning');
      this.closeModal();
      if (this.currentView === 'dashboard-negocio') this.renderBusinessDashboard();
      return;
    }

    this.toast(`¡Entrega confirmada! El comedor ahora puede marcar la recepción.`, 'success');
    this.closeModal();
    
    const user = window.appState.getCurrentUser();
    if (user && user.tipo === 'negocio') {
      this.renderBusinessDashboard();
    } else {
      this.showDonationDetail(donationId);
    }
  }

  // Paso 4: Comedor confirma recepción -> DONACIÓN COMPLETADA -> IMPACTO AMBIENTAL ACTUALIZADO
  confirmReception(donationId) {
    const don = window.appState.getDonationById(donationId);
    if (!don) return;

    const updated = window.appState.updateDonationStatus(donationId, 'Completado', {
      nota: `Recepción confirmada con éxito. Alimentos aprovechados. ¡Rescate completado!`
    });

    if (!updated) {
      this.toast('No se puede completar: la donación no está en estado Entregado o ya expiró.', 'warning');
      this.closeModal();
      if (this.currentView === 'dashboard-comedor') this.renderDiningDashboard();
      return;
    }

    this.toast(`🎉 ¡RESCATE COMPLETADO! Se sumaron ${don.pesoKg} kg al impacto ambiental.`, 'success');
    this.closeModal();

    // Redirigir o refrescar vista
    const user = window.appState.getCurrentUser();
    if (user && user.tipo === 'comedor') {
      this.renderDiningDashboard();
    } else if (user && user.tipo === 'negocio') {
      this.renderBusinessDashboard();
    } else {
      this.navigate('impacto');
    }
  }

  // --- 11. HISTORIAL DE DONACIONES ---
  renderHistoryView() {
    const container = document.getElementById('history-table-container');
    const filterStatus = document.getElementById('history-status-filter')?.value || 'todos';
    const searchQuery = document.getElementById('history-search-input')?.value.toLowerCase() || '';

    let donations = window.appState.getDonations();

    if (filterStatus !== 'todos') {
      donations = donations.filter(d => d.estado.toLowerCase() === filterStatus.toLowerCase());
    }

    if (searchQuery) {
      donations = donations.filter(d => {
        const biz = window.appState.getBusinessById(d.negocioId);
        const dining = d.comedorId ? window.appState.getDiningRoomById(d.comedorId) : null;
        return (
          d.producto.toLowerCase().includes(searchQuery) ||
          d.categoria.toLowerCase().includes(searchQuery) ||
          (biz && biz.nombre.toLowerCase().includes(searchQuery)) ||
          (dining && dining.nombre.toLowerCase().includes(searchQuery))
        );
      });
    }

    if (!container) return;

    if (donations.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">📂</span>
          <h3>No se encontraron registros en el historial</h3>
          <p>Prueba ajustando los filtros de búsqueda o estado.</p>
        </div>
      `;
      return;
    }

    let html = `
      <div class="table-responsive">
        <table class="table custom-history-table">
          <thead>
            <tr>
              <th>Estado</th>
              <th>Alimento</th>
              <th>Negocio Donante</th>
              <th>Comedor Receptor</th>
              <th>Cantidad y Peso</th>
              <th>Hora Límite / Cierre</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
    `;

    donations.forEach(d => {
      const biz = window.appState.getBusinessById(d.negocioId);
      const dining = d.comedorId ? window.appState.getDiningRoomById(d.comedorId) : null;
      const badgeClass = this.getStatusBadgeClass(d.estado);
      const limitStr = new Date(d.horaLimite).toLocaleTimeString('es-NI', { hour: '2-digit', minute: '2-digit' });

      html += `
        <tr>
          <td><span class="badge ${badgeClass}">${d.estado}</span></td>
          <td><strong>${d.producto}</strong><br><small class="text-muted">${d.categoria}</small></td>
          <td>${biz ? biz.nombre : 'Negocio'}</td>
          <td>${dining ? dining.nombre : '<em class="text-muted">Por asignar</em>'}</td>
          <td>${d.cantidad} (${d.pesoKg} kg)</td>
          <td>${limitStr}</td>
          <td>
            <button class="btn btn-sm btn-outline-primary" onclick="window.appUi.showDonationDetail('${d.id}')">
              Ver Ficha
            </button>
          </td>
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>
      </div>
    `;

    container.innerHTML = html;
  }

  // --- 12. DASHBOARD DE IMPACTO AMBIENTAL ---
  renderImpactDashboard() {
    const metrics = window.appState.getEnvironmentalMetrics();

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.innerText = val;
    };

    setVal('impact-total-kg', `${metrics.totalKgRecuperados} kg`);
    setVal('impact-total-rescues', `${metrics.totalDonacionesRealizadas}`);
    setVal('impact-portions', `${metrics.porcionesAprovechadas}`);
    setVal('impact-diverted-waste', `${metrics.kgResiduosDesviados} kg`);
    setVal('impact-co2-avoided', `${metrics.co2EvitadoKg} kg CO₂e`);
    setVal('impact-water-saved', `${metrics.aguaProtegidaLitros.toLocaleString()} L`);
    setVal('impact-businesses-count', `${metrics.negociosParticipantes}`);
    setVal('impact-dining-count', `${metrics.comedoresBeneficiados}`);
    setVal('factor-portions-val', `${APP_CONFIG.environmentalFactors.portionsPerKg}`);
    setVal('factor-co2-val', `${APP_CONFIG.environmentalFactors.co2KgPerKgFood}`);
    setVal('factor-water-val', `${APP_CONFIG.environmentalFactors.waterLitersPerKgFood.toLocaleString()}`);

    // Barra de distribución de estados
    const distBar = document.getElementById('impact-distribution-bar');
    if (distBar && metrics.totalPublicaciones > 0) {
      const pctComp = Math.round((metrics.completadas / metrics.totalPublicaciones) * 100);
      const pctDisp = Math.round((metrics.disponibles / metrics.totalPublicaciones) * 100);
      const pctRes = Math.round((metrics.reservadas / metrics.totalPublicaciones) * 100);
      const pctExp = Math.round((metrics.expiradas / metrics.totalPublicaciones) * 100);

      distBar.innerHTML = `
        <div class="progress-segmented">
          <div class="seg-fill fill-green" style="width: ${pctComp}%;" title="Completadas: ${metrics.completadas} (${pctComp}%)"></div>
          <div class="seg-fill fill-blue" style="width: ${pctDisp}%;" title="Disponibles: ${metrics.disponibles} (${pctDisp}%)"></div>
          <div class="seg-fill fill-amber" style="width: ${pctRes}%;" title="En curso: ${metrics.reservadas} (${pctRes}%)"></div>
          <div class="seg-fill fill-red" style="width: ${pctExp}%;" title="Expiradas: ${metrics.expiradas} (${pctExp}%)"></div>
        </div>
        <div class="seg-legend">
          <span><i class="dot dot-green"></i> Completadas (${metrics.completadas})</span>
          <span><i class="dot dot-blue"></i> Disponibles (${metrics.disponibles})</span>
          <span><i class="dot dot-amber"></i> En proceso (${metrics.reservadas})</span>
          <span><i class="dot dot-red"></i> Expiradas (${metrics.expiradas})</span>
        </div>
      `;
    }
  }

  // --- 13. SECCIÓN DE EDUCACIÓN AMBIENTAL: "APRENDE MIENTRAS RESCATAS" ---
  renderEducationView() {
    const grid = document.getElementById('education-cards-grid');
    if (!grid) return;

    let html = '';
    APP_CONFIG.educationalCards.forEach(c => {
      html += `
        <div class="edu-card">
          <div class="edu-card-header">
            <span class="edu-icon">${c.icon}</span>
            <span class="edu-tag">${c.tag}</span>
          </div>
          <h3 class="edu-title">${c.title}</h3>
          <blockquote class="edu-quote">"${c.quote}"</blockquote>
          <p class="edu-detail">${c.detail}</p>
          <div class="edu-card-footer">
            <span class="edu-ods-badge">🎯 ${c.ods}</span>
          </div>
        </div>
      `;
    });

    grid.innerHTML = html;
  }

  // --- 14. ACERCA DEL PROYECTO ---
  renderAboutView() {
    // La vista se rellena en el HTML con contenido académico sólido y estructurado
  }

  // --- VISTAS DE LOGIN Y REGISTRO ---
  populateAccountSelect(selectEl, includeGuest = false) {
    if (!selectEl) return;
    const businesses = window.appState.getBusinesses();
    const diningRooms = window.appState.getDiningRooms();

    let html = '';
    if (includeGuest) {
      html += `
        <optgroup label="Modo Público">
          <option value="guest:none">🌐 Visitante / Landing</option>
        </optgroup>
      `;
    }
    html += `
      <optgroup label="Negocios Donantes">
        ${businesses.map(b => `<option value="negocio:${b.id}">${b.icono || '🏪'} ${b.nombre}</option>`).join('')}
      </optgroup>
      <optgroup label="Comedores Comunitarios">
        ${diningRooms.map(d => `<option value="comedor:${d.id}">🍲 ${d.nombre} (Nec. ${d.necesidad})</option>`).join('')}
      </optgroup>
    `;
    selectEl.innerHTML = html;
  }

  renderLoginView() {
    const loginSelect = document.getElementById('login-account-select');
    this.populateAccountSelect(loginSelect, false);
  }

  renderRegisterView() {
    const geoStatus = document.getElementById('reg-geo-status');
    const latInput = document.getElementById('reg-lat');
    const lngInput = document.getElementById('reg-lng');
    const aproxInput = document.getElementById('reg-ubicacion-aprox');
    if (latInput) latInput.value = '';
    if (lngInput) lngInput.value = '';
    if (aproxInput) aproxInput.value = 'true';
    if (geoStatus) {
      geoStatus.textContent = 'Opcional. Si no se comparte ubicación, se usará un punto de referencia aproximado en Managua (la dirección de texto no se geocodifica automáticamente).';
      geoStatus.className = 'form-hint geo-status-text';
    }
  }

  // --- MODAL DE INFORMACIÓN Y DESGLOSE DE PUNTUACIÓN ---
  showScoreDetailModal(diningId, donationId) {
    const dining = window.appState.getDiningRoomById(diningId);
    const don = window.appState.getDonationById(donationId);
    if (!dining || !don) return;

    const biz = window.appState.getBusinessById(don.negocioId);
    const evalData = window.PriorityAlgorithm.evaluateDiningRoom(dining, biz, don);

    const titleEl = document.getElementById('modal-generic-title');
    const bodyEl = document.getElementById('modal-generic-body');

    if (titleEl) titleEl.innerText = `Desglose de Prioridad: ${dining.nombre}`;

    if (bodyEl) {
      bodyEl.innerHTML = `
        <div class="score-breakdown-modal-content">
          <div class="score-banner-header">
            <div class="score-banner-circle">
              <span class="num">${evalData.totalScore}%</span>
              <span class="lbl">Prioridad Total</span>
            </div>
            <div>
              <h3>${dining.nombre}</h3>
              <p class="text-muted">Cálculo transparente para la donación: <strong>${don.producto}</strong> (${don.pesoKg} kg)</p>
            </div>
          </div>

          <div class="breakdown-details-list">
            <div class="breakdown-item">
              <div class="b-row">
                <span class="b-name">1. Cercanía Geográfica (Fórmula Haversine):</span>
                <span class="b-points"><strong>${evalData.breakdown.distanceScore}</strong> / 40 pts</span>
              </div>
              <p class="b-explanation">Distancia calculada: <strong>${evalData.distanceKm} km</strong>. A menor distancia, se minimiza la huella de carbono del traslado y se preserva la frescura.</p>
            </div>

            <div class="breakdown-item">
              <div class="b-row">
                <span class="b-name">2. Nivel de Necesidad Comunitaria:</span>
                <span class="b-points"><strong>${evalData.breakdown.needScore}</strong> / 30 pts</span>
              </div>
              <p class="b-explanation">Clasificación del comedor: <strong>${dining.necesidad}</strong>. Da prioridad a organizaciones que atienden niñez vulnerable y personas de la tercera edad.</p>
            </div>

            <div class="breakdown-item">
              <div class="b-row">
                <span class="b-name">3. Capacidad de Recepción Disponible:</span>
                <span class="b-points"><strong>${evalData.breakdown.capacityScore}</strong> / 20 pts</span>
              </div>
              <p class="b-explanation">Capacidad libre del comedor: <strong>${dining.capacidadDisponibleKg} kg</strong> frente a <strong>${don.pesoKg} kg</strong> ofrecidos. Garantiza que el lote sea consumido sin generar residuos secundarios.</p>
            </div>

            <div class="breakdown-item">
              <div class="b-row">
                <span class="b-name">4. Ventana de Rescate / Margen Operativo:</span>
                <span class="b-points"><strong>${evalData.breakdown.timeScore}</strong> / 10 pts</span>
              </div>
              <p class="b-explanation">Tiempo restante: <strong>${evalData.timeRemaining.text}</strong>. Premia la factibilidad de retiro antes del vencimiento sanitario.</p>
            </div>
          </div>

          <div class="score-summary-callout">
            <strong>Fórmula resumida:</strong>
            <code>${evalData.formulaExplanation}</code>
          </div>
        </div>
      `;
    }

    this.openModal();
  }

  showAlgorithmInfoModal() {
    const titleEl = document.getElementById('modal-generic-title');
    const bodyEl = document.getElementById('modal-generic-body');

    if (titleEl) titleEl.innerText = `Fórmula del Sistema de Prioridad (0 - 100%)`;

    if (bodyEl) {
      bodyEl.innerHTML = `
        <div class="algorithm-guide-content">
          <p class="lead">Para fines de la asignatura de Educación Ambiental, el sistema implementa una función de decisión multicriterio transparente, sin requerir modelos opacos ni costes de API.</p>
          
          <table class="table table-bordered">
            <thead class="bg-light">
              <tr>
                <th>Criterio</th>
                <th>Ponderación</th>
                <th>Justificación Ambiental y Logística</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>1. Cercanía (Distancia GPS)</strong></td>
                <td><strong>40% (0-40 pts)</strong></td>
                <td>Calculada por Haversine. Reduce emisiones de CO₂ por transporte y garantiza que el alimento se mantenga en condiciones higiénicas óptimas.</td>
              </tr>
              <tr>
                <td><strong>2. Necesidad Social</strong></td>
                <td><strong>30% (0-30 pts)</strong></td>
                <td>Alta = 30 pts, Media = 20 pts, Baja = 10 pts. Prioriza la equidad y el impacto en sectores de mayor vulnerabilidad alimentaria.</td>
              </tr>
              <tr>
                <td><strong>3. Capacidad de Recepción</strong></td>
                <td><strong>20% (0-20 pts)</strong></td>
                <td>Verifica que el comedor cuente con espacio para almacenar el peso donado, evitando saturación y descomposición de excedentes.</td>
              </tr>
              <tr>
                <td><strong>4. Ventana de Rescate</strong></td>
                <td><strong>10% (0-10 pts)</strong></td>
                <td>Evalúa las horas disponibles antes de que expire la donación para asegurar un retiro oportuno.</td>
              </tr>
            </tbody>
          </table>

          <div class="alert alert-info">
            <strong>Regla de Decisión:</strong> El comedor con el mayor puntaje resultante es distinguido automáticamente como <strong>"RECOMENDADO"</strong>.
          </div>
        </div>
      `;
    }

    this.openModal();
  }

  showDemoGuideModal() {
    const titleEl = document.getElementById('modal-generic-title');
    const bodyEl = document.getElementById('modal-generic-body');

    if (titleEl) titleEl.innerText = `Guía de Demostración para la Exposición (10 Pasos)`;

    if (bodyEl) {
      bodyEl.innerHTML = `
        <div class="demo-guide-timeline">
          <ol class="demo-steps-list">
            <li><strong>Entrar como Negocio:</strong> Selecciona en la barra superior "Panadería El Trigal" o "Restaurante Los Balcones".</li>
            <li><strong>Publicar Excedente:</strong> Pulsa en "+ Publicar Nuevo Excedente", llena el formulario (alimento, peso en kg, hora límite y protocolos de inocuidad).</li>
            <li><strong>Ver Comedores Cercanos:</strong> El sistema redirige automáticamente a la lista evaluada con mapa y distancias de Managua.</li>
            <li><strong>Explicar el Cálculo de Prioridad:</strong> Pulsa en "Ver desglose" para mostrarle a la profesora los 4 componentes (distancia, necesidad, capacidad y tiempo).</li>
            <li><strong>Recomendar Comedor:</strong> Observa la insignia "⭐ RECOMENDADO" en el comedor de mayor puntaje y pulsa "Asignar / Enviar a este Comedor".</li>
            <li><strong>Entrar como Comedor:</strong> Cambia el rol en la barra superior a "Comedor Infantil Esperanza".</li>
            <li><strong>Aceptar Donación:</strong> Visualiza el excedente reservado y confirma la coordinación.</li>
            <li><strong>Despacho y Recepción:</strong> Simula el despacho físico por el negocio y la confirmación de recepción en el comedor.</li>
            <li><strong>Completar el Rescate:</strong> Al confirmar recepción, la donación pasa a estado "Completado".</li>
            <li><strong>Ver el Impacto Ambiental:</strong> Navega al "Dashboard de Impacto" para ver cómo aumentaron en vivo los kilogramos recuperados, porciones y emisiones de CO₂ evitadas.</li>
          </ol>
        </div>
      `;
    }

    this.openModal();
  }

  // --- MODAL Y TOAST UTILITIES ---
  openModal() {
    const modal = document.getElementById('app-modal-generic');
    if (modal) {
      modal.classList.add('show');
      modal.style.display = 'flex';
    }
  }

  closeModal() {
    const modal = document.getElementById('app-modal-generic');
    if (modal) {
      modal.classList.remove('show');
      modal.style.display = 'none';
    }
  }

  toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `custom-toast toast-${type} animate-slide-in`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '⚠️';
    if (type === 'warning') icon = '🔔';

    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-msg">${message}</span>
      <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 400);
    }, 4500);
  }

  getStatusBadgeClass(status) {
    switch (status) {
      case 'Disponible': return 'badge-success';
      case 'Reservado': return 'badge-warning';
      case 'Entregado': return 'badge-info';
      case 'Completado': return 'badge-emerald';
      case 'Expirada': return 'badge-danger';
      default: return 'badge-secondary';
    }
  }

  showBusinessSurplus(bizId) {
    const biz = window.appState.getBusinessById(bizId);
    if (!biz) return;
    const donations = window.appState.getDonations().filter(d => d.negocioId === bizId);

    const titleEl = document.getElementById('modal-generic-title');
    const bodyEl = document.getElementById('modal-generic-body');
    if (titleEl) titleEl.innerText = `${biz.icono || '🏪'} ${biz.nombre}`;

    let donationsHtml = '';
    if (donations.length === 0) {
      donationsHtml = '<p class="text-muted">No tiene donaciones registradas en este momento.</p>';
    } else {
      donationsHtml = '<div class="donations-grid mt-3">';
      donations.forEach(don => {
        const time = window.PriorityAlgorithm.calculateTimeRemaining(don.horaLimite);
        donationsHtml += `
          <div class="donation-card ${don.estado.toLowerCase()}">
            <div class="card-top">
              <span class="badge ${this.getStatusBadgeClass(don.estado)}">${don.estado}</span>
              <span class="time-remaining">⏱️ ${time.text}</span>
            </div>
            <h4 class="card-title">${don.producto}</h4>
            <p class="card-meta"><span>📦 ${don.cantidad} (${don.pesoKg} kg)</span></p>
            <div class="card-actions">
              <button class="btn btn-sm btn-outline-primary" onclick="window.appUi.showDonationDetail('${don.id}')">Ver Detalle</button>
              ${don.estado === 'Disponible' ? `<button class="btn btn-sm btn-accent" onclick="window.appUi.closeModal(); window.appUi.navigate('recomendaciones', { donationId: '${don.id}' })">🎯 Ver Recomendaciones</button>` : ''}
            </div>
          </div>
        `;
      });
      donationsHtml += '</div>';
    }

    if (bodyEl) {
      bodyEl.innerHTML = `
        <div class="biz-detail-modal">
          <div class="biz-profile-banner mb-3">
            <div>
              <span class="badge badge-success">${biz.tipo}</span>
              <p class="text-muted mt-1">📍 ${biz.direccion} &bull; Tel: ${biz.telefono}</p>
              <p><em>${biz.resumen}</em></p>
            </div>
          </div>
          <h4 class="mt-3">Excedentes y Donaciones del Establecimiento:</h4>
          ${donationsHtml}
        </div>
      `;
    }
    this.openModal();
  }

  showDiningRoomDetail(diningId) {
    const d = window.appState.getDiningRoomById(diningId);
    if (!d) return;

    const titleEl = document.getElementById('modal-generic-title');
    const bodyEl = document.getElementById('modal-generic-body');
    if (titleEl) titleEl.innerText = `🍲 ${d.nombre}`;

    const needClass = d.necesidad === 'Alta' ? 'badge-high' : (d.necesidad === 'Media' ? 'badge-med' : 'badge-low');
    const myDonations = window.appState.getDonations().filter(item => item.comedorId === diningId);

    if (bodyEl) {
      bodyEl.innerHTML = `
        <div class="dining-detail-modal">
          <div class="mb-3">
            <span class="badge ${needClass}">Nivel de Necesidad: ${d.necesidad}</span>
            <p class="text-muted mt-1">📍 ${d.direccion} &bull; Tel: ${d.telefono}</p>
            <p>Responsable: <strong>${d.responsable}</strong> &bull; Horario: ${d.horarioAtencion}</p>
          </div>

          <div class="detail-specs-grid">
            <div class="spec-cell">
              <span class="label">Capacidad de recepción:</span>
              <strong>${d.capacidadDisponibleKg} kg disponibles</strong> (Máx: ${d.capacidadMaxKg} kg)
            </div>
            <div class="spec-cell">
              <span class="label">Población atendida:</span>
              <strong>${d.beneficiariosDiarios} raciones diarias</strong> (${d.poblacion})
            </div>
          </div>

          <h4 class="mt-3">Rescates coordinados por este comedor (${myDonations.length}):</h4>
          <ul class="role-benefits-list">
            ${myDonations.length === 0 ? '<li class="text-muted">Aún no ha completado donaciones registradas.</li>' : myDonations.map(don => `<li>✓ <strong>${don.producto}</strong> (${don.pesoKg} kg) - Estado: <span class="badge ${this.getStatusBadgeClass(don.estado)}">${don.estado}</span></li>`).join('')}
          </ul>
        </div>
      `;
    }
    this.openModal();
  }

  // Cerrar sesión
  logout() {
    window.appState.switchUser(null, null);
    this.toast('Has salido de la sesión activa.', 'info');
    this.navigate('landing');
  }

  // Reloj de cuenta regresiva
  startCountdownTicker() {
    if (this.countdownInterval) clearInterval(this.countdownInterval);
    this.countdownInterval = setInterval(() => {
      window.appState.checkExpirations();
      
      // Actualizar texto si hay un modal abierto
      const modalCount = document.getElementById('modal-countdown-val');
      if (modalCount && this.selectedDonationForResults) {
        const time = window.PriorityAlgorithm.calculateTimeRemaining(this.selectedDonationForResults.horaLimite);
        modalCount.innerText = time.text;
      }
    }, 30000);
  }
}

window.appUi = new AppUI();

/**
 * CERO DESPERDICIO - Módulo de Mapa Interactivo (Leaflet + OpenStreetMap)
 * Georreferenciación de Negocios, Comedores y Excedentes en Managua, Nicaragua.
 */

class RescueMap {
  constructor(containerId = 'rescue-map') {
    this.containerId = containerId;
    this.map = null;
    this.markersLayer = null;
    this.linesLayer = null;
    this.currentFilters = {
      showBusinesses: true,
      showDiningRooms: true,
      showAvailableSurplus: true
    };
  }

  init() {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    if (this.map) {
      this.map.remove();
      this.map = null;
    }

    // Inicializar mapa centrado en Managua
    this.map = L.map(this.containerId, {
      center: APP_CONFIG.mapDefaultCenter,
      zoom: APP_CONFIG.mapDefaultZoom,
      zoomControl: true
    });

    // Capa base con datos de OpenStreetMap (gratuita, sin API Keys).
    // NOTA: Los servidores oficiales tile.openstreetmap.org bloquean (403) las
    // solicitudes sin cabecera "Referer", como ocurre al abrir index.html con
    // doble clic (file://). Por eso usamos CARTO Voyager (mismos datos de OSM)
    // y, si fallara, se cambia automáticamente a un proveedor alternativo.
    this.addBaseLayer();

    this.markersLayer = L.layerGroup().addTo(this.map);
    this.linesLayer = L.layerGroup().addTo(this.map);

    this.renderMarkers();

    // Invalidar tamaño si el contenedor cambió de dimensiones o pestaña
    setTimeout(() => {
      if (this.map) this.map.invalidateSize();
    }, 250);
  }

  // Proveedores de mapa base gratuitos (todos basados en datos de OpenStreetMap)
  getTileProviders() {
    const osmCredit = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contribuyentes';
    return [
      {
        name: 'CARTO Voyager',
        url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        options: {
          attribution: `${osmCredit} &copy; <a href="https://carto.com/attributions">CARTO</a> | Cero Desperdicio`,
          subdomains: 'abcd',
          maxZoom: 19
        }
      },
      {
        name: 'Esri World Street Map',
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        options: {
          attribution: 'Tiles &copy; Esri &mdash; Fuentes: Esri, HERE, Garmin, &copy; OpenStreetMap contribuyentes | Cero Desperdicio',
          maxZoom: 19
        }
      },
      {
        name: 'OpenStreetMap',
        url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
        options: {
          attribution: `${osmCredit} | Cero Desperdicio`,
          maxZoom: 19,
          referrerPolicy: 'strict-origin-when-cross-origin'
        }
      }
    ];
  }

  // Agrega la capa base y cambia al siguiente proveedor si hay errores de carga
  addBaseLayer(index = 0) {
    const providers = this.getTileProviders();
    if (index >= providers.length || !this.map) return;

    if (this.baseLayer) {
      this.map.removeLayer(this.baseLayer);
    }

    const provider = providers[index];
    let errorCount = 0;
    let loadedCount = 0;

    this.baseLayer = L.tileLayer(provider.url, provider.options);

    this.baseLayer.on('tileload', () => { loadedCount++; });
    this.baseLayer.on('tileerror', () => {
      errorCount++;
      // Si fallan varias teselas sin que ninguna cargue, probar el siguiente proveedor
      if (errorCount >= 4 && loadedCount === 0) {
        this.baseLayer.off();
        console.warn(`Mapa base "${provider.name}" no disponible. Probando alternativa...`);
        this.addBaseLayer(index + 1);
      }
    });

    this.baseLayer.addTo(this.map);
    this.baseLayer.bringToBack();
  }

  // Generador de iconos HTML con diseño moderno y colores ambientales
  createCustomIcon(tipo, options = {}) {
    let iconClass = 'map-marker-pin';
    let iconContent = '';
    let badgeClass = '';

    if (tipo === 'negocio') {
      iconClass += ' marker-business';
      iconContent = options.iconText || '🏪';
    } else if (tipo === 'comedor') {
      iconClass += ' marker-dining';
      iconContent = '🍲';
    } else if (tipo === 'excedente') {
      iconClass += ' marker-surplus pulse-glow';
      iconContent = '✨';
      badgeClass = 'marker-badge';
    }

    const html = `
      <div class="${iconClass}">
        <div class="marker-bubble">
          <span class="marker-emoji">${iconContent}</span>
        </div>
        <div class="marker-arrow"></div>
      </div>
    `;

    return L.divIcon({
      html: html,
      className: 'custom-leaflet-icon',
      iconSize: [38, 46],
      iconAnchor: [19, 44],
      popupAnchor: [0, -42]
    });
  }

  renderMarkers() {
    if (!this.map || !this.markersLayer) return;
    this.markersLayer.clearLayers();
    this.linesLayer.clearLayers();

    const businesses = window.appState.getBusinesses();
    const diningRooms = window.appState.getDiningRooms();
    const donations = window.appState.getDonations();

    // 1. Negocios Donantes
    if (this.currentFilters.showBusinesses) {
      businesses.forEach(b => {
        const activeDonations = donations.filter(d => d.negocioId === b.id && d.estado === 'Disponible');
        const icon = this.createCustomIcon('negocio', { iconText: b.icono || '🏪' });

        const popupHtml = `
          <div class="map-popup-card">
            <div class="map-popup-header business-header">
              <span class="popup-tag">Negocio Donante</span>
              <h4>${b.nombre}</h4>
              <p class="popup-sub">${b.tipo} &bull; ${b.propietario}</p>
            </div>
            <div class="map-popup-body">
              <p class="popup-address"><i class="icon-pin">📍</i> ${b.direccion}</p>
              <div class="popup-stats">
                <span class="stat-pill">Excedentes disponibles: <strong>${activeDonations.length}</strong></span>
              </div>
              <div class="popup-actions">
                <button class="btn btn-sm btn-outline-primary" onclick="window.appUi.showBusinessSurplus('${b.id}')">
                  Ver Donaciones
                </button>
              </div>
            </div>
          </div>
        `;

        const marker = L.marker([b.lat, b.lng], { icon }).bindPopup(popupHtml);
        this.markersLayer.addLayer(marker);
      });
    }

    // 2. Comedores Comunitarios
    if (this.currentFilters.showDiningRooms) {
      diningRooms.forEach(d => {
        const icon = this.createCustomIcon('comedor');
        const needBadgeColor = d.necesidad === 'Alta' ? 'badge-high' : (d.necesidad === 'Media' ? 'badge-med' : 'badge-low');

        const popupHtml = `
          <div class="map-popup-card">
            <div class="map-popup-header dining-header">
              <div class="popup-badges">
                <span class="popup-tag">Comedor Comunitario</span>
                <span class="badge ${needBadgeColor}">Necesidad ${d.necesidad}</span>
              </div>
              <h4>${d.nombre}</h4>
              <p class="popup-sub">Resp: ${d.responsable}</p>
            </div>
            <div class="map-popup-body">
              <p class="popup-address"><i class="icon-pin">📍</i> ${d.direccion}</p>
              <div class="popup-grid">
                <div>Capacidad disponible: <strong>${d.capacidadDisponibleKg} kg</strong></div>
                <div>Beneficiarios diarios: <strong>${d.beneficiariosDiarios} personas</strong></div>
              </div>
              <p class="popup-poblacion"><em>${d.poblacion}</em></p>
              <div class="popup-actions">
                <button class="btn btn-sm btn-outline-success" onclick="window.appUi.showDiningRoomDetail('${d.id}')">
                  Ver Perfil
                </button>
              </div>
            </div>
          </div>
        `;

        const marker = L.marker([d.lat, d.lng], { icon }).bindPopup(popupHtml);
        this.markersLayer.addLayer(marker);
      });
    }

    // 3. Excedentes Disponibles (Ubicados en el negocio donante con destaque visual)
    if (this.currentFilters.showAvailableSurplus) {
      const availableDonations = donations.filter(d => d.estado === 'Disponible');
      availableDonations.forEach(don => {
        const b = businesses.find(item => item.id === don.negocioId);
        if (!b) return;

        // Desplazamiento leve para no solapar con el marcador del negocio
        const offsetLat = b.lat + 0.0008;
        const offsetLng = b.lng + 0.0008;

        const timeInfo = window.PriorityAlgorithm.calculateTimeRemaining(don.horaLimite);
        const icon = this.createCustomIcon('excedente');

        const popupHtml = `
          <div class="map-popup-card">
            <div class="map-popup-header surplus-header">
              <span class="popup-tag surplus-tag">✨ Excedente Disponible</span>
              <h4>${don.producto}</h4>
              <p class="popup-sub">De: <strong>${b.nombre}</strong></p>
            </div>
            <div class="map-popup-body">
              <div class="surplus-specs">
                <span>📦 <strong>${don.cantidad}</strong> (${don.pesoKg} kg)</span>
                <span>⏱️ Ventana: <strong>${timeInfo.text}</strong></span>
              </div>
              <p class="popup-desc">${don.descripcion}</p>
              <div class="popup-actions">
                <button class="btn btn-sm btn-primary w-100" onclick="window.appUi.showDonationDetail('${don.id}')">
                  Gestionar Rescate
                </button>
              </div>
            </div>
          </div>
        `;

        const marker = L.marker([offsetLat, offsetLng], { icon }).bindPopup(popupHtml);
        this.markersLayer.addLayer(marker);
      });
    }
  }

  // Trazar línea de rescate sugerida entre un negocio y el comedor recomendado
  drawRescueRoute(negocioLat, negocioLng, comedorLat, comedorLng, info = {}) {
    if (!this.map || !this.linesLayer) return;
    this.linesLayer.clearLayers();

    const latlngs = [
      [negocioLat, negocioLng],
      [comedorLat, comedorLng]
    ];

    const polyline = L.polyline(latlngs, {
      color: '#15803d',
      weight: 4,
      dashArray: '8, 8',
      opacity: 0.85
    }).addTo(this.linesLayer);

    if (info.text) {
      polyline.bindTooltip(info.text, { permanent: true, direction: 'center', className: 'route-tooltip' }).openTooltip();
    }

    this.map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
  }

  clearRoutes() {
    if (this.linesLayer) {
      this.linesLayer.clearLayers();
    }
  }

  setFilter(filterName, value) {
    if (this.currentFilters.hasOwnProperty(filterName)) {
      this.currentFilters[filterName] = value;
      this.renderMarkers();
    }
  }

  focusLocation(lat, lng, zoom = 15) {
    if (!this.map) return;
    this.map.setView([lat, lng], zoom, { animate: true });
  }

  resize() {
    if (this.map) {
      this.map.invalidateSize();
    }
  }
}

window.RescueMap = RescueMap;

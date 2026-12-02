/**
 * CERO DESPERDICIO - Gestor de Estado Local (LocalStorage)
 * Administra persistencia, sesión activa, mutaciones y métricas ambientales.
 */

const STORAGE_KEYS = {
  BUSINESSES: 'cero_desperdicio_businesses_v1',
  DINING_ROOMS: 'cero_desperdicio_dining_rooms_v1',
  DONATIONS: 'cero_desperdicio_donations_v1',
  CURRENT_USER: 'cero_desperdicio_user_v1',
};

class StateManager {
  constructor() {
    this.subscribers = [];
    this.init();
  }

  init() {
    // Si no existen datos en localStorage, inicializar con los seed data de config.js
    if (!localStorage.getItem(STORAGE_KEYS.BUSINESSES)) {
      this.resetToDefaults();
    } else {
      this.migrateLegacyData();
      // Verificar expiraciones de ventanas de rescate al cargar
      this.checkExpirations();
    }
  }

  migrateLegacyData() {
    let diningChanged = false;
    const diningRooms = this.getDiningRooms().map(d => {
      const updated = { ...d };
      if (typeof updated.activo === 'undefined') {
        updated.activo = true;
        diningChanged = true;
      }
      const cap = parseFloat(updated.capacidadDisponibleKg);
      if (isNaN(cap) || cap < 0) {
        updated.capacidadDisponibleKg = 0;
        diningChanged = true;
      }
      return updated;
    });
    if (diningChanged) {
      localStorage.setItem(STORAGE_KEYS.DINING_ROOMS, JSON.stringify(diningRooms));
    }

    let donChanged = false;
    const donations = this.getDonations().map(don => {
      const updated = { ...don };
      if (updated.estado === 'Reservado' && typeof updated.capacidadDescontada === 'undefined') {
        updated.capacidadDescontada = true;
        updated.capacidadDescontadaKg = parseFloat(updated.pesoKg) || 0;
        donChanged = true;
      }
      return updated;
    });
    if (donChanged) {
      localStorage.setItem(STORAGE_KEYS.DONATIONS, JSON.stringify(donations));
    }
  }

  resetToDefaults() {
    localStorage.setItem(STORAGE_KEYS.BUSINESSES, JSON.stringify(APP_CONFIG.seedBusinesses));
    localStorage.setItem(STORAGE_KEYS.DINING_ROOMS, JSON.stringify(APP_CONFIG.seedDiningRooms));
    localStorage.setItem(STORAGE_KEYS.DONATIONS, JSON.stringify(APP_CONFIG.seedDonations));
    
    // Usuario inicial por defecto: Panadería El Trigal (Negocio) para agilizar demostración
    const defaultUser = {
      tipo: 'negocio',
      id: 'neg-1',
      nombre: 'Panadería El Trigal',
      subtitulo: 'Negocio Donante'
    };
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(defaultUser));
    
    this.notifySubscribers('state_reset');
  }

  // Suscriptores reactivos
  subscribe(callback) {
    this.subscribers.push(callback);
  }

  notifySubscribers(event, data = {}) {
    this.subscribers.forEach(cb => {
      try {
        cb(event, data);
      } catch (err) {
        console.error('Error en suscriptor de estado:', err);
      }
    });
  }

  // --- GETTERS ---
  getBusinesses() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.BUSINESSES)) || [];
    } catch {
      return [];
    }
  }

  getDiningRooms() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.DINING_ROOMS)) || [];
    } catch {
      return [];
    }
  }

  getDonations() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.DONATIONS)) || [];
    } catch {
      return [];
    }
  }

  getCurrentUser() {
    try {
      const u = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  }

  getBusinessById(id) {
    return this.getBusinesses().find(b => b.id === id) || null;
  }

  getDiningRoomById(id) {
    return this.getDiningRooms().find(d => d.id === id) || null;
  }

  getDonationById(id) {
    return this.getDonations().find(d => d.id === id) || null;
  }

  // --- MUTACIONES DE SESIÓN ---
  setCurrentUser(user) {
    if (!user) {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    } else {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    }
    this.notifySubscribers('user_changed', user);
  }

  // Acceso directo rápido para demostración
  switchUser(tipo, id) {
    if (tipo === 'negocio') {
      const b = this.getBusinessById(id);
      if (b) {
        this.setCurrentUser({
          tipo: 'negocio',
          id: b.id,
          nombre: b.nombre,
          subtitulo: `Negocio: ${b.tipo}`
        });
      }
    } else if (tipo === 'comedor') {
      const d = this.getDiningRoomById(id);
      if (d) {
        this.setCurrentUser({
          tipo: 'comedor',
          id: d.id,
          nombre: d.nombre,
          subtitulo: `Comedor (Necesidad ${d.necesidad})`
        });
      }
    } else {
      this.setCurrentUser(null);
    }
  }

  // --- MUTACIONES DE NEGOCIOS Y COMEDORES ---
  addBusiness(data) {
    const list = this.getBusinesses();
    const newBiz = {
      id: 'neg-' + Date.now(),
      nombre: data.nombre,
      tipo: data.tipo || 'Restaurante',
      propietario: data.propietario || 'Propietario',
      telefono: data.telefono || '+505 8888-0000',
      direccion: data.direccion || 'Managua, Nicaragua',
      lat: parseFloat(data.lat) || 12.1250,
      lng: parseFloat(data.lng) || -86.2550,
      ubicacionAproximada: Boolean(data.ubicacionAproximada),
      icono: data.tipo === 'Panadería' ? '🥖' : (data.tipo === 'Supermercado' ? '🛒' : '🍲'),
      resumen: data.resumen || 'Establecimiento donante comprometido con la reducción de residuos.',
      foto: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=80'
    };
    list.push(newBiz);
    localStorage.setItem(STORAGE_KEYS.BUSINESSES, JSON.stringify(list));
    this.notifySubscribers('business_added', newBiz);
    return newBiz;
  }

  addDiningRoom(data) {
    const list = this.getDiningRooms();
    const newRoom = {
      id: 'com-' + Date.now(),
      nombre: data.nombre,
      responsable: data.responsable || 'Encargado/a Comunitario',
      telefono: data.telefono || '+505 8777-1111',
      direccion: data.direccion || 'Managua, Nicaragua',
      lat: parseFloat(data.lat) || 12.1350,
      lng: parseFloat(data.lng) || -86.2450,
      ubicacionAproximada: Boolean(data.ubicacionAproximada),
      activo: true,
      necesidad: data.necesidad || 'Media',
      capacidadMaxKg: parseFloat(data.capacidadMaxKg) || 30,
      capacidadDisponibleKg: Math.max(0, parseFloat(data.capacidadDisponibleKg) || 20),
      beneficiariosDiarios: parseInt(data.beneficiariosDiarios) || 60,
      poblacion: data.poblacion || 'Familias de la comunidad',
      horarioAtencion: data.horarioAtencion || '11:00 AM - 3:00 PM',
      foto: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=600&auto=format&fit=crop&q=80'
    };
    list.push(newRoom);
    localStorage.setItem(STORAGE_KEYS.DINING_ROOMS, JSON.stringify(list));
    this.notifySubscribers('dining_room_added', newRoom);
    return newRoom;
  }

  // --- GESTIÓN DE DONACIONES ---
  createDonation(data) {
    const list = this.getDonations();
    const now = new Date();
    
    // Si no se proporcionó fecha límite, asignar 4 horas a partir de ahora por defecto
    let horaLimite = data.horaLimite;
    if (!horaLimite) {
      const defaultLimit = new Date(now.getTime() + 4 * 60 * 60 * 1000);
      horaLimite = defaultLimit.toISOString();
    }

    const newDonation = {
      id: 'don-' + Date.now(),
      negocioId: data.negocioId,
      comedorId: data.comedorId || null,
      comedorRecomendadoId: data.comedorRecomendadoId || null,
      producto: data.producto,
      categoria: data.categoria || 'Alimentos Generales',
      cantidad: data.cantidad,
      pesoKg: parseFloat(data.pesoKg) || 1.0,
      descripcion: data.descripcion || '',
      preparadoHoy: Boolean(data.preparadoHoy),
      empacado: Boolean(data.empacado),
      requiereRefrigeracion: Boolean(data.requiereRefrigeracion),
      horaPublicacion: now.toISOString(),
      horaLimite: horaLimite,
      estado: 'Disponible', // Disponible | Reservado | Entregado | Completado | Expirado
      historialEstados: [
        {
          estado: 'Disponible',
          fecha: now.toISOString(),
          nota: 'Excedente registrado y publicado en la plataforma'
        }
      ]
    };

    list.unshift(newDonation);
    localStorage.setItem(STORAGE_KEYS.DONATIONS, JSON.stringify(list));
    this.notifySubscribers('donation_created', newDonation);
    return newDonation;
  }

  // Reservar donación descontando capacidad real del comedor (idempotente, sin dobles descuentos)
  reserveDonation(donationId, diningRoomId, customNote = null) {
    this.checkExpirations();

    const donations = this.getDonations();
    const diningRooms = this.getDiningRooms();
    const donIdx = donations.findIndex(d => d.id === donationId);
    const roomIdx = diningRooms.findIndex(r => r.id === diningRoomId);

    if (donIdx === -1) {
      return { ok: false, error: 'Donación no encontrada.' };
    }
    if (roomIdx === -1) {
      return { ok: false, error: 'Comedor comunitario no encontrado.' };
    }

    const don = donations[donIdx];
    const room = diningRooms[roomIdx];

    if (don.estado !== 'Disponible') {
      return { ok: false, error: `Esta donación ya no está disponible (estado actual: ${don.estado}).` };
    }

    if (new Date() > new Date(don.horaLimite)) {
      this.checkExpirations();
      return { ok: false, error: 'La ventana de rescate de esta donación ya expiró.' };
    }

    if (room.activo === false) {
      return { ok: false, error: 'Este comedor comunitario no se encuentra activo.' };
    }

    const peso = parseFloat(don.pesoKg) || 0;
    const capActual = parseFloat(room.capacidadDisponibleKg) || 0;

    if (capActual < peso) {
      return {
        ok: false,
        error: `Capacidad insuficiente: ${room.nombre} tiene ${capActual} kg disponibles y la donación pesa ${peso} kg.`
      };
    }

    // Descontar capacidad solo una vez
    if (!don.capacidadDescontada) {
      room.capacidadDisponibleKg = Math.max(0, Math.round((capActual - peso) * 10) / 10);
      don.capacidadDescontada = true;
      don.capacidadDescontadaKg = peso;
    }

    don.estado = 'Reservado';
    don.comedorId = diningRoomId;
    if (!don.historialEstados) don.historialEstados = [];
    don.historialEstados.push({
      estado: 'Reservado',
      fecha: new Date().toISOString(),
      nota: customNote || `Reservada por ${room.nombre}. Capacidad descontada: ${peso} kg (restante: ${room.capacidadDisponibleKg} kg).`
    });

    diningRooms[roomIdx] = room;
    donations[donIdx] = don;
    localStorage.setItem(STORAGE_KEYS.DINING_ROOMS, JSON.stringify(diningRooms));
    localStorage.setItem(STORAGE_KEYS.DONATIONS, JSON.stringify(donations));
    this.notifySubscribers('donation_status_changed', don);
    return { ok: true, donation: don, diningRoom: room };
  }

  // Cancelar una reserva y devolver la capacidad al comedor
  cancelReservation(donationId, reason = 'Reserva cancelada') {
    const donations = this.getDonations();
    const diningRooms = this.getDiningRooms();
    const donIdx = donations.findIndex(d => d.id === donationId);
    if (donIdx === -1) return { ok: false, error: 'Donación no encontrada.' };

    const don = donations[donIdx];
    if (don.estado !== 'Reservado') {
      return { ok: false, error: 'Solo se pueden cancelar donaciones en estado Reservado.' };
    }

    if (don.capacidadDescontada && don.comedorId) {
      const roomIdx = diningRooms.findIndex(r => r.id === don.comedorId);
      if (roomIdx !== -1) {
        const devuelto = parseFloat(don.capacidadDescontadaKg || don.pesoKg) || 0;
        const capActual = parseFloat(diningRooms[roomIdx].capacidadDisponibleKg) || 0;
        diningRooms[roomIdx].capacidadDisponibleKg = Math.round((capActual + devuelto) * 10) / 10;
      }
      don.capacidadDescontada = false;
      don.capacidadDescontadaKg = 0;
    }

    don.estado = 'Disponible';
    don.comedorId = null;
    if (!don.historialEstados) don.historialEstados = [];
    don.historialEstados.push({
      estado: 'Disponible',
      fecha: new Date().toISOString(),
      nota: `${reason}. Capacidad devuelta al comedor.`
    });

    donations[donIdx] = don;
    localStorage.setItem(STORAGE_KEYS.DINING_ROOMS, JSON.stringify(diningRooms));
    localStorage.setItem(STORAGE_KEYS.DONATIONS, JSON.stringify(donations));
    this.checkExpirations();
    this.notifySubscribers('donation_status_changed', don);
    return { ok: true, donation: don };
  }

  // Cambiar estado de donación en el flujo paso a paso
  updateDonationStatus(donationId, nuevoEstado, extraData = {}) {
    if (nuevoEstado === 'Reservado') {
      const res = this.reserveDonation(donationId, extraData.comedorId, extraData.nota);
      return res.ok ? res.donation : null;
    }

    this.checkExpirations();

    const list = this.getDonations();
    const index = list.findIndex(d => d.id === donationId);
    if (index === -1) return null;

    const don = list[index];

    // Impedir avanzar una donación expirada o completada
    if (don.estado === 'Expirada') {
      return null;
    }
    if (nuevoEstado === 'Entregado' && don.estado !== 'Reservado') {
      return null;
    }
    if (nuevoEstado === 'Completado' && don.estado !== 'Entregado') {
      return null;
    }

    const now = new Date().toISOString();
    don.estado = nuevoEstado;

    if (extraData.comedorId) {
      don.comedorId = extraData.comedorId;
    }

    if (!don.historialEstados) don.historialEstados = [];
    
    let defaultNota = `Estado actualizado a ${nuevoEstado}`;
    if (nuevoEstado === 'Entregado') defaultNota = `El negocio donante confirmó el despacho físico`;
    if (nuevoEstado === 'Completado') defaultNota = `El comedor confirmó recepción íntegra. ¡Rescate completado!`;
    if (nuevoEstado === 'Expirada') defaultNota = `Expiró por superar la ventana límite de rescate`;

    don.historialEstados.push({
      estado: nuevoEstado,
      fecha: now,
      nota: extraData.nota || defaultNota
    });

    list[index] = don;
    localStorage.setItem(STORAGE_KEYS.DONATIONS, JSON.stringify(list));
    this.notifySubscribers('donation_status_changed', don);
    return don;
  }

  // Comprobar expiraciones de la ventana de rescate (Disponible y Reservado)
  checkExpirations() {
    const list = this.getDonations();
    const diningRooms = this.getDiningRooms();
    const now = new Date();
    let hasChanges = false;
    let diningChanged = false;

    list.forEach(don => {
      if (don.estado === 'Disponible' || don.estado === 'Reservado') {
        const limitDate = new Date(don.horaLimite);
        if (now > limitDate) {
          const wasReserved = don.estado === 'Reservado';
          let notaExp = 'Expiró automáticamente al superarse la hora límite de rescate.';

          // Si estaba reservada, liberar la capacidad descontada al comedor
          if (wasReserved && don.capacidadDescontada && don.comedorId) {
            const roomIdx = diningRooms.findIndex(r => r.id === don.comedorId);
            const pesoDevuelto = parseFloat(don.capacidadDescontadaKg || don.pesoKg) || 0;
            if (roomIdx !== -1 && pesoDevuelto > 0) {
              const capActual = parseFloat(diningRooms[roomIdx].capacidadDisponibleKg) || 0;
              diningRooms[roomIdx].capacidadDisponibleKg = Math.round((capActual + pesoDevuelto) * 10) / 10;
              diningChanged = true;
              notaExp = `Reserva vencida al superar la hora límite. Se devolvieron ${pesoDevuelto} kg de capacidad a ${diningRooms[roomIdx].nombre}.`;
            }
            don.capacidadDescontada = false;
            don.capacidadDescontadaKg = 0;
          }

          don.estado = 'Expirada';
          if (!don.historialEstados) don.historialEstados = [];
          don.historialEstados.push({
            estado: 'Expirada',
            fecha: now.toISOString(),
            nota: notaExp
          });
          hasChanges = true;
        }
      }
    });

    if (diningChanged) {
      localStorage.setItem(STORAGE_KEYS.DINING_ROOMS, JSON.stringify(diningRooms));
    }
    if (hasChanges) {
      localStorage.setItem(STORAGE_KEYS.DONATIONS, JSON.stringify(list));
      this.notifySubscribers('expirations_updated');
    }
  }

  // --- CÁLCULO DE MÉTRICAS AMBIENTALES Y SOCIALES ---
  getEnvironmentalMetrics(filterNegocioId = null, filterComedorId = null) {
    const donations = this.getDonations();
    const businesses = this.getBusinesses();
    const diningRooms = this.getDiningRooms();

    // Donaciones completadas
    let completed = donations.filter(d => d.estado === 'Completado');
    let allFiltered = donations;

    if (filterNegocioId) {
      completed = completed.filter(d => d.negocioId === filterNegocioId);
      allFiltered = allFiltered.filter(d => d.negocioId === filterNegocioId);
    } else if (filterComedorId) {
      completed = completed.filter(d => d.comedorId === filterComedorId);
      allFiltered = allFiltered.filter(d => d.comedorId === filterComedorId);
    }

    const totalKgRecuperados = completed.reduce((sum, d) => sum + (parseFloat(d.pesoKg) || 0), 0);
    const totalDonacionesRealizadas = completed.length;
    
    // Fórmulas educativas estimadas
    const porcionesAprovechadas = Math.round(totalKgRecuperados * APP_CONFIG.environmentalFactors.portionsPerKg);
    const kgResiduosDesviados = parseFloat(totalKgRecuperados.toFixed(1));
    const co2EvitadoKg = parseFloat((totalKgRecuperados * APP_CONFIG.environmentalFactors.co2KgPerKgFood).toFixed(1));
    const aguaProtegidaLitros = Math.round(totalKgRecuperados * APP_CONFIG.environmentalFactors.waterLitersPerKgFood);

    // Negocios y comedores participantes
    const negociosParticipantes = new Set(donations.map(d => d.negocioId)).size;
    const comedoresBeneficiados = new Set(completed.filter(d => d.comedorId).map(d => d.comedorId)).size;

    return {
      totalKgRecuperados: parseFloat(totalKgRecuperados.toFixed(1)),
      totalDonacionesRealizadas,
      porcionesAprovechadas,
      kgResiduosDesviados,
      co2EvitadoKg,
      aguaProtegidaLitros,
      negociosParticipantes: negociosParticipantes || businesses.length,
      comedoresBeneficiados: comedoresBeneficiados || diningRooms.length,
      totalPublicaciones: allFiltered.length,
      disponibles: allFiltered.filter(d => d.estado === 'Disponible').length,
      reservadas: allFiltered.filter(d => d.estado === 'Reservado').length,
      entregadas: allFiltered.filter(d => d.estado === 'Entregado').length,
      completadas: completed.length,
      expiradas: allFiltered.filter(d => d.estado === 'Expirada').length,
    };
  }
}

// Instancia global
window.appState = new StateManager();

/**
 * CERO DESPERDICIO - Algoritmo de Georreferenciación y Priorización de Comedores
 * Proyecto de Educación Ambiental - Managua, Nicaragua
 * 
 * ============================================================================
 * EXPLICACIÓN PARA LA PRESENTACIÓN UNIVERSITARIA:
 * 
 * El objetivo de este algoritmo es determinar qué comedor comunitario es el
 * receptor óptimo ("RECOMENDADO") para un lote de excedentes alimentarios.
 * 
 * En lugar de usar una caja negra de IA compleja, el sistema aplica una función
 * de utilidad multicriterio transparente con una puntuación entre 0 y 100 puntos,
 * basada en 4 pilares fundamentales de la educación ambiental y logística comunitaria:
 * 
 * 1. CERCANÍA / DISTANCIA (Hasta 40 puntos):
 *    Calculada con la fórmula del semiverseno (Haversine) entre coordenadas GPS.
 *    Minimizar el trayecto reduce emisiones de transporte, reduce costos para el comedor
 *    y asegura que los alimentos perecederos lleguen frescos antes de deteriorarse.
 * 
 * 2. NIVEL DE NECESIDAD SOCIAL (Hasta 30 puntos):
 *    Prioriza comedores con población en alta vulnerabilidad (niñez, adultos mayores).
 *    Alta = 30 pts, Media = 20 pts, Baja = 10 pts.
 * 
 * 3. CAPACIDAD DE ALMACENAMIENTO Y RECEPCIÓN (Hasta 20 puntos):
 *    Verifica que el comedor tenga espacio físico para recibir los kilogramos donados.
 *    Esto evita un "segundo desperdicio" dentro del comedor por sobreacumulación.
 * 
 * 4. VENTANA DE RESCATE / TIEMPO RESTANTE (Hasta 10 puntos):
 *    Premia la viabilidad logística en función del tiempo restante antes de la hora límite.
 * ============================================================================
 */

const PriorityAlgorithm = {
  /**
   * Calcula la distancia ortodrómica en kilómetros entre dos coordenadas GPS (Lat/Lng)
   * utilizando la Fórmula de Haversine.
   */
  calculateDistanceKm(lat1, lon1, lat2, lon2) {
    if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
    
    const R = 6371; // Radio medio de la Tierra en kilómetros
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
      
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    // Retornar redondeado a un decimal (ej. 1.2 km)
    return Math.round(distance * 10) / 10;
  },

  deg2rad(deg) {
    return deg * (Math.PI / 180);
  },

  /**
   * Calcula el tiempo restante en horas y minutos respecto a la hora límite de rescate.
   */
  calculateTimeRemaining(horaLimiteStr) {
    const limit = new Date(horaLimiteStr).getTime();
    const now = Date.now();
    const diffMs = limit - now;
    
    if (diffMs <= 0) {
      return { expired: true, hours: 0, minutes: 0, text: 'Expirada', totalHours: 0 };
    }

    const totalMinutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const totalHours = totalMinutes / 60;

    return {
      expired: false,
      hours,
      minutes,
      text: `${hours} h ${minutes} min`,
      totalHours
    };
  },

  /**
   * PUNTUACIÓN DE CERCANÍA (0 a 40 puntos):
   * A menor distancia geográfica, mayor puntuación.
   * - Si está a menos de 1 km: ~36 a 40 puntos.
   * - Si está a 3 km: ~26 puntos.
   * - Más de 7 km: puntaje mínimo residual de 5 puntos.
   */
  scoreDistance(distanceKm) {
    const maxScore = 40;
    const penaltyPerKm = 4.8; // Penalización gradual por cada kilómetro recorrido
    const calculated = maxScore - (distanceKm * penaltyPerKm);
    return Math.max(5, Math.min(maxScore, Math.round(calculated * 10) / 10));
  },

  /**
   * PUNTUACIÓN DE NECESIDAD (0 a 30 puntos):
   * Basada en el nivel de urgencia social reportado por el comedor comunitario.
   */
  scoreNeed(necesidad) {
    switch ((necesidad || '').toLowerCase()) {
      case 'alta':
        return 30;
      case 'media':
        return 20;
      case 'baja':
      default:
        return 10;
    }
  },

  /**
   * PUNTUACIÓN DE CAPACIDAD (0 a 20 puntos):
   * Evalúa si el comedor tiene cupo suficiente en kilogramos para recibir el lote ofrecido.
   */
  scoreCapacity(capacidadDisponibleKg, pesoDonacionKg) {
    const cap = parseFloat(capacidadDisponibleKg) || 0;
    const peso = parseFloat(pesoDonacionKg) || 1;

    if (cap >= peso) {
      // Tiene suficiente capacidad para albergar la donación completa
      return 20;
    } else if (cap > 0) {
      // Tiene capacidad parcial; puntaje proporcional
      const ratio = cap / peso;
      return Math.max(5, Math.round(ratio * 20));
    } else {
      // Sin capacidad disponible
      return 0;
    }
  },

  /**
   * PUNTUACIÓN DE TIEMPO / URGENCIA (0 a 10 puntos):
   * Evalúa el margen operativo antes de que el alimento expire.
   */
  scoreTime(timeObj) {
    if (timeObj.expired) return 0;
    if (timeObj.totalHours >= 3.0) return 10; // Margen óptimo
    if (timeObj.totalHours >= 1.5) return 8;  // Margen adecuado
    if (timeObj.totalHours >= 0.5) return 6;  // Margen estrecho
    return 3; // Menos de 30 minutos, rescate urgente
  },

  /**
   * FILTRO PREVIO DE ELEGIBILIDAD:
   * Antes de recomendar un comedor, verifica que:
   * 1. Esté activo.
   * 2. La donación siga dentro de su ventana de tiempo válida y disponible.
   * 3. Tenga capacidad disponible suficiente para recibir TODA la donación.
   */
  checkEligibility(comedor, donacion) {
    if (!comedor || comedor.activo === false) {
      return { eligible: false, reason: 'No elegible (comedor inactivo)' };
    }

    const timeObj = this.calculateTimeRemaining(donacion.horaLimite);
    if (timeObj.expired || (donacion.estado && donacion.estado !== 'Disponible' && donacion.estado !== 'Reservado')) {
      return { eligible: false, reason: 'No elegible (fuera de tiempo válido)' };
    }

    const cap = parseFloat(comedor.capacidadDisponibleKg) || 0;
    const peso = parseFloat(donacion.pesoKg) || 0;
    if (cap < peso) {
      return {
        eligible: false,
        reason: `Capacidad insuficiente (${cap} kg disponibles < ${peso} kg requeridos)`
      };
    }

    return { eligible: true, reason: 'Elegible' };
  },

  /**
   * EVALUACIÓN COMPLETA DE UN COMEDOR PARA UNA DONACIÓN DADA
   * Retorna el puntaje total (0-100), elegibilidad y el desglose detallado.
   */
  evaluateDiningRoom(comedor, negocio, donacion) {
    const eligibility = this.checkEligibility(comedor, donacion);

    // 1. Distancia
    const distanceKm = this.calculateDistanceKm(
      negocio.lat, negocio.lng,
      comedor.lat, comedor.lng
    );
    const scoreDist = this.scoreDistance(distanceKm);

    // 2. Necesidad
    const scoreNeed = this.scoreNeed(comedor.necesidad);

    // 3. Capacidad
    const scoreCap = this.scoreCapacity(comedor.capacidadDisponibleKg, donacion.pesoKg);

    // 4. Tiempo restante
    const timeObj = this.calculateTimeRemaining(donacion.horaLimite);
    const scoreTime = this.scoreTime(timeObj);

    // Suma ponderada total
    const totalScore = Math.min(100, Math.max(0, Math.round(scoreDist + scoreNeed + scoreCap + scoreTime)));

    return {
      comedor,
      negocio,
      donacion,
      distanceKm,
      timeRemaining: timeObj,
      totalScore,
      esElegible: eligibility.eligible,
      motivoNoElegible: eligibility.eligible ? null : eligibility.reason,
      esRecomendado: false,
      breakdown: {
        distanceScore: scoreDist,
        maxDistanceScore: 40,
        needScore: scoreNeed,
        maxNeedScore: 30,
        capacityScore: scoreCap,
        maxCapacityScore: 20,
        timeScore: scoreTime,
        maxTimeScore: 10
      },
      formulaExplanation: `Puntaje Total = Distancia (${scoreDist}/40) + Necesidad (${scoreNeed}/30) + Capacidad (${scoreCap}/20) + Ventana de Rescate (${scoreTime}/10) = ${totalScore}%`
    };
  },

  /**
   * EVALÚA Y CLASIFICA TODOS LOS COMEDORES PARA UN NEGOCIO Y DONACIÓN
   * Aplica primero el filtro de elegibilidad y luego ordena por prioridad.
   * Solo un comedor elegible puede recibir 'esRecomendado: true'.
   */
  rankDiningRoomsForDonation(negocio, donacion, listaComedores = null) {
    const comedores = listaComedores || window.appState.getDiningRooms();
    
    const evaluated = comedores.map(com => this.evaluateDiningRoom(com, negocio, donacion));
    
    const eligible = evaluated.filter(item => item.esElegible);
    const ineligible = evaluated.filter(item => !item.esElegible);

    // Ordenar descendente por puntuación cada grupo
    eligible.sort((a, b) => b.totalScore - a.totalScore);
    ineligible.sort((a, b) => b.totalScore - a.totalScore);

    // Marcar el primer lugar elegible como "Recomendado"
    if (eligible.length > 0) {
      eligible[0].esRecomendado = true;
    }

    return [...eligible, ...ineligible];
  }
};

window.PriorityAlgorithm = PriorityAlgorithm;

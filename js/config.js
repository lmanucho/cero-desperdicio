/**
 * CERO DESPERDICIO - Configuración y Datos Iniciales (Seed Data)
 * Proyecto de Educación Ambiental - Managua, Nicaragua
 */

const APP_CONFIG = {
  appName: 'Cero Desperdicio',
  tagline: 'Conectamos excedentes con quienes pueden aprovecharlos',
  subtagline: 'Una red digital de rescate alimentario que convierte excedentes comerciales en recursos comunitarios antes de que se transformen en residuos.',
  city: 'Managua, Nicaragua',
  mapDefaultCenter: [12.1328, -86.2504], // Managua centro (zona Metrocentro / Altamira)
  mapDefaultZoom: 13,
  
  // Factores de Impacto Ambiental (Estimaciones académicas)
  environmentalFactors: {
    portionsPerKg: 2.0,            // 1 kg = aprox 2 porciones alimenticias
    co2KgPerKgFood: 2.5,           // 1 kg evitado = 2.5 kg CO2e evitado (descomposición en vertedero)
    waterLitersPerKgFood: 1200,    // 1 kg alimento promedio = 1,200 L agua virtual protegida
  },

  // Tarjetas de Educación Ambiental: "Aprende mientras rescatas"
  educationalCards: [
    {
      id: 'edu-1',
      tag: 'Recursos Invertidos',
      icon: '🌱',
      title: 'El costo oculto de producir alimentos',
      quote: 'Cuando un alimento se desperdicia, también se desperdician los recursos utilizados para producirlo, transportarlo y prepararlo.',
      detail: 'La agricultura y ganadería consumen más del 70% del agua dulce del planeta y generan una cuarta parte de los gases de efecto invernadero globales. Salvar un alimento es salvar toda la energía detrás de él.',
      ods: 'ODS 12: Producción y Consumo Responsable'
    },
    {
      id: 'edu-2',
      tag: 'Economía Circular',
      icon: '🔄',
      title: 'Cerrando el ciclo de los alimentos',
      quote: 'La economía circular busca mantener los recursos en uso durante el mayor tiempo posible.',
      detail: 'En lugar del modelo lineal "extraer, producir, usar y desechar", redistribuir excedentes garantiza que el alimento cumpla su función biológica y social primordial: nutrir a personas.',
      ods: 'ODS 12: Meta 12.3'
    },
    {
      id: 'edu-3',
      tag: 'Seguridad e Inocuidad',
      icon: '🛡️',
      title: 'Separación preventiva en origen',
      quote: 'Separar los alimentos aptos para donación antes de mezclarlos con residuos aumenta las posibilidades de recuperación.',
      detail: 'Una correcta manipulación, empacado y control de temperatura en el propio negocio marca la diferencia entre un alimento digno y seguro, versus un residuo inservible.',
      ods: 'Seguridad Alimentaria'
    },
    {
      id: 'edu-4',
      tag: 'Mitigación Climática',
      icon: '🌍',
      title: 'Menos residuos en los vertederos',
      quote: 'Reducir el desperdicio alimentario también contribuye a disminuir la cantidad de residuos enviados a vertederos.',
      detail: 'En los vertederos a cielo abierto, la comida se descompone anaeróbicamente generando gas metano (CH₄), un gas con un potencial de calentamiento 25 veces mayor que el dióxido de carbono.',
      ods: 'ODS 13: Acción por el Clima'
    },
    {
      id: 'edu-5',
      tag: 'Huella Hídrica',
      icon: '💧',
      title: 'El agua que no vemos en cada bocado',
      quote: 'Producir un solo kilogramo de pan requiere cerca de 1,600 litros de agua; una vianda de comida supera los 2,000 litros.',
      detail: 'Al evitar que 10 kg de alimentos terminen en la basura, estamos preservando un volumen hídrico equivalente a ducharse durante más de tres meses seguidos.',
      ods: 'ODS 6: Agua Limpia y Saneamiento'
    },
    {
      id: 'edu-6',
      tag: 'Impacto Social',
      icon: '🤝',
      title: 'Solidaridad y Cero Hambre',
      quote: 'Ningún alimento en buen estado debería ir a la basura mientras existan familias y niños con inseguridad alimentaria.',
      detail: 'La articulación entre el sector privado y las redes de apoyo comunitario dignifica la alimentación y fortalece el tejido social de nuestros barrios.',
      ods: 'ODS 2: Hambre Cero'
    }
  ],

  // 5 Negocios Ficticios en Managua
  seedBusinesses: [
    {
      id: 'neg-1',
      nombre: 'Panadería El Trigal',
      tipo: 'Panadería',
      propietario: 'Don Roberto Calero',
      telefono: '+505 8890-1122',
      direccion: 'Colonia Centroamérica, del Colegio Cristo Rey 2 c. al sur',
      lat: 12.1158,
      lng: -86.2514,
      icono: '🥖',
      resumen: 'Especialistas en pan artesanal, repostería y panes de caja.',
      foto: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80'
    },
    {
      id: 'neg-2',
      nombre: 'Restaurante Los Balcones',
      tipo: 'Restaurante',
      propietario: 'Chef Martha Gutiérrez',
      telefono: '+505 8456-7890',
      direccion: 'Altamira D\'Este, de la Vicky 1 c. abajo, 75 vrs al lago',
      lat: 12.1245,
      lng: -86.2570,
      icono: '🍲',
      resumen: 'Comida típica nicaragüense y buffets ejecutivos diarios.',
      foto: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80'
    },
    {
      id: 'neg-3',
      nombre: 'Supermercado La Colonia Express',
      tipo: 'Supermercado Pequeño',
      propietario: 'Lic. Javier Zelaya',
      telefono: '+505 8234-5678',
      direccion: 'Plaza España, frente a la rotonda El Güegüense',
      lat: 12.1320,
      lng: -86.2750,
      icono: '🛒',
      resumen: 'Frutas, verduras frescas, abarrotes y productos lácteos.',
      foto: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=80'
    },
    {
      id: 'neg-4',
      nombre: 'Cafetería Aroma & Canela',
      tipo: 'Cafetería',
      propietario: 'Sofía Montiel',
      telefono: '+505 8765-4321',
      direccion: 'Los Robles, costado oeste del Hotel Intercontinental Metrocentro',
      lat: 12.1280,
      lng: -86.2625,
      icono: '☕',
      resumen: 'Café de especialidad, sandwiches fríos, wraps y pastelería.',
      foto: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&auto=format&fit=crop&q=80'
    },
    {
      id: 'neg-5',
      nombre: 'Pulpería Doña Mary',
      tipo: 'Pulpería',
      propietario: 'Doña María Auxiliadora',
      telefono: '+505 8912-3456',
      direccion: 'Bello Horizonte, Rotonda 1 c. al este, 1/2 c. al norte',
      lat: 12.1450,
      lng: -86.2380,
      icono: '🏪',
      resumen: 'Comercio barrial con abarrotes, lácteos y productos de canasta básica.',
      foto: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=600&auto=format&fit=crop&q=80'
    }
  ],

  // 4 Comedores Comunitarios Ficticios en Managua
  seedDiningRooms: [
    {
      id: 'com-1',
      nombre: 'Comedor Infantil Esperanza',
      responsable: 'Hna. María Elena Orozco',
      telefono: '+505 8820-9911',
      direccion: 'Barrio Riguero, de los semáforos 2 c. al este',
      lat: 12.1205,
      lng: -86.2550,
      necesidad: 'Alta', // Alta, Media, Baja
      capacidadMaxKg: 35,
      capacidadDisponibleKg: 25,
      beneficiariosDiarios: 85,
      poblacion: 'Niños y adultos mayores en situación de vulnerabilidad',
      horarioAtencion: '11:00 AM - 3:00 PM',
      foto: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=600&auto=format&fit=crop&q=80'
    },
    {
      id: 'com-2',
      nombre: 'Comedor Comunitario San José',
      responsable: 'Don Carlos Mendoza',
      telefono: '+505 8633-4455',
      direccion: 'Ciudad Jardín, de la Óptica Nicaragüense 1 c. al sur',
      lat: 12.1410,
      lng: -86.2620,
      necesidad: 'Media',
      capacidadMaxKg: 45,
      capacidadDisponibleKg: 30,
      beneficiariosDiarios: 110,
      poblacion: 'Trabajadores informales y familias del sector',
      horarioAtencion: '11:30 AM - 2:30 PM',
      foto: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=600&auto=format&fit=crop&q=80'
    },
    {
      id: 'com-3',
      nombre: 'Comedor Comunitario Santa Rosa',
      responsable: 'Doña Flor de María Vivas',
      telefono: '+505 8711-2233',
      direccion: 'Barrio Santa Rosa, de la Shell Waspán 3 c. abajo',
      lat: 12.1510,
      lng: -86.2310,
      necesidad: 'Alta',
      capacidadMaxKg: 30,
      capacidadDisponibleKg: 20,
      beneficiariosDiarios: 90,
      poblacion: 'Madres solteras y niñez en edad escolar',
      horarioAtencion: '10:30 AM - 2:00 PM',
      foto: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80'
    },
    {
      id: 'com-4',
      nombre: 'Centro Nutricional Divino Niño',
      responsable: 'Lic. Andrea Morales',
      telefono: '+505 8599-7788',
      direccion: 'Villa Fontana, del Club Terraza 2 c. al norte',
      lat: 12.1080,
      lng: -86.2680,
      necesidad: 'Baja',
      capacidadMaxKg: 25,
      capacidadDisponibleKg: 15,
      beneficiariosDiarios: 50,
      poblacion: 'Pacientes de rehabilitación y programa nutricional ambulatorio',
      horarioAtencion: '12:00 MD - 4:00 PM',
      foto: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?w=600&auto=format&fit=crop&q=80'
    }
  ],

  // 8 Donaciones Semilla iniciales (diferentes estados y tipos de alimentos)
  seedDonations: [
    {
      id: 'don-1',
      negocioId: 'neg-1', // Panadería El Trigal
      comedorId: null,
      producto: 'Pan del día surtido (baguettes y bollos dulces)',
      categoria: 'Panadería',
      cantidad: '40 unidades',
      pesoKg: 8.0,
      descripcion: 'Excedente de pan francés y bollos horneados hoy por la mañana. Empacado en bolsas de papel kraft limpias y apto para consumo inmediato.',
      preparadoHoy: true,
      empacado: true,
      requiereRefrigeracion: false,
      horaPublicacion: new Date(Date.now() - 60 * 60 * 1000).toISOString(), // Hace 1 hora
      horaLimite: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),   // Expira en 4 horas
      estado: 'Disponible', // Disponible | Reservado | Entregado | Completado | Expirado
      historialEstados: [
        { estado: 'Disponible', fecha: new Date(Date.now() - 60 * 60 * 1000).toISOString(), nota: 'Publicado por Panadería El Trigal' }
      ]
    },
    {
      id: 'don-2',
      negocioId: 'neg-2', // Restaurante Los Balcones
      comedorId: null,
      producto: 'Almuerzos ejecutivos empacados (Pollo con verduras y arroz)',
      categoria: 'Comida Preparada',
      cantidad: '18 viandas',
      pesoKg: 7.2,
      descripcion: 'Viandas individuales selladas herméticamente. Preparadas en el servicio de almuerzo y conservadas bajo refrigeración adecuada.',
      preparadoHoy: true,
      empacado: true,
      requiereRefrigeracion: true,
      horaPublicacion: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      horaLimite: new Date(Date.now() + 3.5 * 60 * 60 * 1000).toISOString(),
      estado: 'Disponible',
      historialEstados: [
        { estado: 'Disponible', fecha: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), nota: 'Publicado por Restaurante Los Balcones' }
      ]
    },
    {
      id: 'don-3',
      negocioId: 'neg-3', // Supermercado La Colonia Express
      comedorId: null,
      producto: 'Cajillas de plátanos maduros y frutas de temporada',
      categoria: 'Frutas y Verduras',
      cantidad: '2 cajillas',
      pesoKg: 15.0,
      descripcion: 'Fruta madura seleccionada de alta calidad, ideal para jugos o consumo en el día. En cajas limpias.',
      preparadoHoy: false,
      empacado: true,
      requiereRefrigeracion: false,
      horaPublicacion: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      horaLimite: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
      estado: 'Disponible',
      historialEstados: [
        { estado: 'Disponible', fecha: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), nota: 'Publicado por Supermercado La Colonia Express' }
      ]
    },
    {
      id: 'don-4',
      negocioId: 'neg-4', // Cafetería Aroma & Canela
      comedorId: 'com-1', // Reservado por Comedor Infantil Esperanza
      producto: 'Sandwiches gourmet fríos y wraps vegetarianos',
      categoria: 'Cafetería',
      cantidad: '25 unidades',
      pesoKg: 5.5,
      descripcion: 'Sandwiches envueltos en film transparente con etiqueta de ingredientes. Conservados en vitrina refrigerada.',
      preparadoHoy: true,
      empacado: true,
      requiereRefrigeracion: true,
      horaPublicacion: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      horaLimite: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      estado: 'Reservado',
      capacidadDescontada: true,
      capacidadDescontadaKg: 5.5,
      historialEstados: [
        { estado: 'Disponible', fecha: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), nota: 'Publicación creada' },
        { estado: 'Reservado', fecha: new Date(Date.now() - 30 * 60 * 1000).toISOString(), nota: 'Aceptado por Comedor Infantil Esperanza' }
      ]
    },
    {
      id: 'don-5',
      negocioId: 'neg-5', // Pulpería Doña Mary
      comedorId: 'com-3', // Comedor Comunitario Santa Rosa
      producto: 'Yogures y quesillos empacados (Consumo en 48 hrs)',
      categoria: 'Lácteos',
      cantidad: '24 paquetes',
      pesoKg: 6.0,
      descripcion: 'Productos lácteos en lote sellado de fábrica con fecha próxima. El negocio ya despachó y coordinó el retiro.',
      preparadoHoy: false,
      empacado: true,
      requiereRefrigeracion: true,
      horaPublicacion: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      horaLimite: new Date(Date.now() + 1.5 * 60 * 60 * 1000).toISOString(),
      estado: 'Entregado',
      historialEstados: [
        { estado: 'Disponible', fecha: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), nota: 'Publicación creada' },
        { estado: 'Reservado', fecha: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), nota: 'Reservado por Comedor Santa Rosa' },
        { estado: 'Entregado', fecha: new Date(Date.now() - 45 * 60 * 1000).toISOString(), nota: 'Negocio confirmó despacho. Pendiente confirmación de comedor.' }
      ]
    },
    {
      id: 'don-6',
      negocioId: 'neg-1', // Panadería El Trigal
      comedorId: 'com-1', // Comedor Esperanza
      producto: 'Repostería dulce y trenzas de canela',
      categoria: 'Panadería',
      cantidad: '35 piezas',
      pesoKg: 7.0,
      descripcion: 'Trenzas de canela y panes dulces del turno matutino. Entregados y recibidos con éxito.',
      preparadoHoy: true,
      empacado: true,
      requiereRefrigeracion: false,
      horaPublicacion: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(), // Ayer
      horaLimite: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
      estado: 'Completado',
      historialEstados: [
        { estado: 'Disponible', fecha: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(), nota: 'Publicación creada' },
        { estado: 'Reservado', fecha: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(), nota: 'Aceptado por Comedor Esperanza' },
        { estado: 'Entregado', fecha: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString(), nota: 'Entregado por Don Roberto' },
        { estado: 'Completado', fecha: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(), nota: 'Recepción confirmada por Hna. María Elena' }
      ]
    },
    {
      id: 'don-7',
      negocioId: 'neg-2', // Restaurante Los Balcones
      comedorId: 'com-2', // Comedor San José
      producto: 'Sopa de res campesina en recipiente térmico',
      categoria: 'Comida Preparada',
      cantidad: '22 raciones',
      pesoKg: 11.0,
      descripcion: 'Olla térmica de sopa nutritiva recién cocinada. Trasladada y servida a los adultos mayores del comedor.',
      preparadoHoy: true,
      empacado: true,
      requiereRefrigeracion: false,
      horaPublicacion: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString(),
      horaLimite: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(),
      estado: 'Completado',
      historialEstados: [
        { estado: 'Disponible', fecha: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString(), nota: 'Publicación creada' },
        { estado: 'Reservado', fecha: new Date(Date.now() - 27 * 60 * 60 * 1000).toISOString(), nota: 'Aceptado por Don Carlos' },
        { estado: 'Entregado', fecha: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(), nota: 'Entregado por Los Balcones' },
        { estado: 'Completado', fecha: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), nota: 'Recepción confirmada por Comedor San José' }
      ]
    },
    {
      id: 'don-8',
      negocioId: 'neg-4', // Cafetería Aroma & Canela
      comedorId: null,
      producto: 'Ensaladas frescas verdes con vinagreta artesanal',
      categoria: 'Perecederos',
      cantidad: '12 tazones',
      pesoKg: 3.6,
      descripcion: 'Ensaladas con lechuga hidropónica y tomates cherry. No alcanzaron a ser retiradas dentro de la ventana de seguridad.',
      preparadoHoy: false,
      empacado: true,
      requiereRefrigeracion: true,
      horaPublicacion: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
      horaLimite: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // Ya expiró hace 2 hrs
      estado: 'Expirada',
      historialEstados: [
        { estado: 'Disponible', fecha: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(), nota: 'Publicación creada' },
        { estado: 'Expirada', fecha: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), nota: 'Expiró automáticamente al superarse la hora límite de retiro' }
      ]
    }
  ]
};

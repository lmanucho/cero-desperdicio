# CERO DESPERDICIO 🌱
### Red Digital de Rescate Alimentario y Georreferenciación Comunitaria
**Proyecto Universitario de Educación Ambiental y Economía Circular**  
*Managua, Nicaragua*

---

## 1. Resumen Ejecutivo del Proyecto

**Cero Desperdicio** es una propuesta tecnológica y social orientada a mitigar el desperdicio alimentario comercial en Managua, conectando en tiempo real a establecimientos donantes (panaderías, restaurantes, cafeterías, supermercados pequeños y pulperías) con comedores comunitarios y centros infantiles que atienden a poblaciones en situación de vulnerabilidad alimentaria.

El sistema transforma excedentes comerciales aptos para consumo en recursos comunitarios antes de que se conviertan en residuos sólidos municipales, reduciendo la generación de gas metano (\(CH_4\)) en vertederos a cielo abierto y promoviendo la **economía circular** y la **educación ambiental**.

---

## 2. Estructura de Archivos del Software

El prototipo ha sido concebido bajo una arquitectura modular y ligera en el lado del cliente (Vanilla ES6+ SPA), garantizando que pueda ser ejecutado en cualquier computadora sin necesidad de instalar entornos complejos ni configurar llaves de pago.

```text
Educacion Ambiental/
│
├── index.html               # Estructura HTML5 con las 14 pantallas y modales
│
├── css/
│   ├── style.css            # Sistema de diseño: paleta ambiental, tarjetas y componentes
│   └── responsive.css       # Adaptabilidad responsive para teléfonos, tablets y computadoras
│
├── js/
│   ├── config.js            # Semilla de datos (5 negocios, 4 comedores en Managua, 8 donaciones)
│   ├── state.js             # Gestor reactivo de estado con persistencia en localStorage
│   ├── algorithm.js         # Algoritmo de prioridad multicriterio (0-100%) y distancia Haversine
│   ├── map.js               # Leaflet + datos OpenStreetMap (teselas CARTO con respaldo Esri/OSM)
│   ├── ui.js                # Enrutador de vistas (SPA), renderizadores DOM, modales y avisos
│   └── app.js               # Inicializador de eventos, barra de demo y formularios
│
└── README.md                # Documentación técnica, justificación y guion de exposición
```

---

## 3. Instrucciones de Ejecución

Para abrir y utilizar el prototipo no se requieren programas de pago ni compiladores:

### Método 1: Apertura Directa (Más Sencillo)
1. Abre el explorador de archivos en la carpeta: `c:\Users\manue\OneDrive\Desktop\Educacion Ambiental`.
2. Haz **doble clic en el archivo `index.html`** (se abrirá automáticamente en Google Chrome, Microsoft Edge, Firefox u Opera).
3. ¡Listo! Todo el sistema cargará inmediatamente con los datos de Managua.

### Método 2: Servidor Local Ligero con Python (Recomendado para simular red)
Si deseas ejecutarlo como un servidor web local:
1. Abre PowerShell o la Terminal en la carpeta del proyecto.
2. Ejecuta el comando:
   ```bash
   python -m http.server 8000
   ```
3. Abre tu navegador web e ingresa a: `http://localhost:8000`

---

## 4. Guía Paso a Paso para la Exposición con la Profesora (10 Pasos)

El prototipo cuenta en su parte superior con una **Barra de Demostración Universitaria** que permite alternar perfiles con un solo clic para demostrar el flujo completo sin fricciones:

| Paso | Acción en la Demostración | Qué Explicar a la Profesora |
| :---: | :--- | :--- |
| **1** | **Entrar como Negocio Donante**<br>Selecciona en la barra superior: *Panadería El Trigal*. | Mostrar el perfil del negocio, su inventario activo y su impacto acumulado (alimentos rescatados y desviados de vertedero). |
| **2** | **Publicar un Excedente**<br>Pulsa en *+ Publicar Nuevo Excedente* y llena los datos:<br>- Alimento: *Pan del día (bollos surtidos)*<br>- Peso: *8 kg* (~16 porciones)<br>- Hora límite: *4 horas adelante* | **Destacar el Aviso de Seguridad Alimentaria:** solo se publican alimentos inocuos, preparados hoy, empacados y con control de temperatura. |
| **3** | **Búsqueda Georreferenciada**<br>Al pulsar *Publicar*, el sistema redirige automáticamente a la pantalla de comedores evaluados. | Explicar cómo el sistema localiza comedores en Managua usando coordenadas GPS y distancia ortodrómica real. |
| **4** | **Demostrar la Fórmula de Prioridad**<br>Pulsa en *Ver desglose* en cualquiera de las tarjetas. | Enseñar a la profesora la puntuación multicriterio (0-100%):<br>1. Distancia Haversine (40 pts)<br>2. Necesidad Social (30 pts)<br>3. Capacidad de recepción (20 pts)<br>4. Margen de tiempo restante (10 pts) |
| **5** | **Comedor Recomendado**<br>Observar la insignia dorada **⭐ RECOMENDADO** en el comedor con mayor puntaje (ej. *Comedor Infantil Esperanza*). | Pulsa *Asignar / Enviar a este Comedor*. El estado de la donación cambia a **Reservado**. |
| **6** | **Cambiar al Rol de Comedor**<br>En la barra superior, cambia el perfil a *Comedor Infantil Esperanza*. | Enseñar el dashboard del comedor, su capacidad libre en kilogramos y las donaciones que tiene asignadas. |
| **7** | **Aceptar y Coordinar Retiro**<br>El comedor visualiza la donación y confirma la coordinación del traslado. | Explicar la ventana de rescate y la urgencia antes de la hora límite. |
| **8** | **Despacho Físico**<br>El negocio donante confirma que entregó el paquete al voluntario/chofer (*Estado: Entregado*). | Demuestra la trazabilidad de la cadena de custodia del alimento. |
| **9** | **Confirmar Recepción y Cerrar Rescate**<br>El comedor pulsa *Confirmar Recepción*. | El estado pasa a **Completado**. Se dispara una alerta de celebración y éxito del rescate. |
| **10** | **Ver Aumento Automático de Métricas**<br>Navega a la pestaña **Impacto Ambiental**. | Demostrar cómo se actualizaron en vivo los kilogramos totales, porciones servidas y emisiones de \(CO_2\) evitadas. |

---

## 5. El Sistema de Prioridad Multicriterio (0 a 100%)

El algoritmo se encuentra implementado y ampliamente comentado en [js/algorithm.js](file:///c:/Users/manue/OneDrive/Desktop/Educacion%20Ambiental/js/algorithm.js):

$$\text{Puntaje Total} = P_{\text{distancia}} + P_{\text{necesidad}} + P_{\text{capacidad}} + P_{\text{tiempo}}$$

### Desglose de Factores:
1. **Cercanía Geográfica (\(0 \text{ a } 40 \text{ pts}\)):**  
   Calculada mediante la fórmula de Haversine:
   $$d = 2R \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta \text{lat}}{2}\right) + \cos(\text{lat}_1)\cos(\text{lat}_2)\sin^2\left(\frac{\Delta \text{lon}}{2}\right)}\right)$$
   A menor distancia, menor emisión de gases por combustible y menor tiempo de transporte, asegurando la frescura del alimento.
2. **Nivel de Necesidad Comunitaria (\(0 \text{ a } 30 \text{ pts}\)):**  
   - Alta vulnerabilidad (niñez, adultos mayores): **30 pts**
   - Media: **20 pts**
   - Baja: **10 pts**
3. **Capacidad de Recepción (\(0 \text{ a } 20 \text{ pts}\)):**  
   Evalúa si el comedor cuenta con suficiente espacio disponible en kilogramos para recibir el lote donado, evitando saturar sus bodegas y provocar un "segundo desperdicio".
4. **Ventana de Rescate (\(0 \text{ a } 10 \text{ pts}\)):**  
   Puntúa el margen operativo respecto a la hora límite para garantizar que el retiro sea viable logísticamente.

---

## 6. Métricas y Factores de Conversión Ambiental

En [js/config.js](file:///c:/Users/manue/OneDrive/Desktop/Educacion%20Ambiental/js/config.js) se integran factores estandarizados de literatura ambiental (FAO y WFP):

* **Porciones Equivalentes:** \(1 \text{ kg} \approx 2.0 \text{ porciones}\) de alimento nutritivo.
* **Emisiones de \(CO_2\) Evitadas:** \(1 \text{ kg} \approx 2.5 \text{ kg } CO_2e\) no emitidos por descomposición anaeróbica y metanogénesis en vertederos.
* **Agua Virtual Preservada:** \(1 \text{ kg} \approx 1,200 \text{ litros}\) de agua dulce que fueron invertidos en su producción agropecuaria original.

---

## 7. Las 14 Pantallas del Sistema

1. **Landing Page:** Presentación del proyecto, indicadores comunitarios en vivo y diagrama de economía circular.
2. **Inicio de Sesión:** Selector rápido con perfiles reales de Managua.
3. **Registro:** Formulario para nuevos comercios o comedores.
4. **Selección de Tipo de Usuario:** Tarjetas interactivas de rol (Negocio vs Comedor).
5. **Dashboard del Negocio:** Indicadores ecológicos particulares, lista de publicaciones y accesos directos.
6. **Formulario "Publicar Excedente":** Captura de peso, hora límite y cláusulas obligatorias de inocuidad.
7. **Página de Resultados con Comedores Recomendados:** Ranking de comedores clasificados por puntuación con desglose de la fórmula.
8. **Mapa de Rescate:** Mapa interactivo con Leaflet y OpenStreetMap centrado en Managua con capas filtrables.
9. **Dashboard del Comedor:** Gestión de donaciones disponibles, reservas y confirmaciones.
10. **Detalle de Donación (Modal/Ficha):** Ficha técnica con trazabilidad, línea de tiempo y protocolos sanitarios.
11. **Historial de Donaciones:** Tabla con búsqueda textual y filtros por estado (*Disponible, Reservado, Entregado, Completado, Expirada*).
12. **Dashboard de Impacto Ambiental:** Panel con métricas de kg salvados, porciones, \(CO_2\) evitado y agua virtual.
13. **Aprende Mientras Rescatas:** 6 tarjetas pedagógicas de educación ambiental, huella hídrica y ODS.
14. **Acerca del Proyecto:** Marco teórico, justificación ambiental y créditos académicos.

---

## 8. Botón de Reinicio Rápido para Pruebas

Si durante la exposición deseas volver a mostrar el flujo desde el principio, pulsa el botón **🔄 Reiniciar Datos** ubicado en la esquina superior derecha de la barra demo. Esto restaurará instantáneamente los 5 negocios, 4 comedores y los 8 estados iniciales sin necesidad de borrar cookies manualmente.

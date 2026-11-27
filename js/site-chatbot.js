/**
 * SELOASA - Chatbot Especializado "Pseudo IA" (Versión Profesional sin Emojis)
 * Asistente virtual especializado en logística farmacéutica, cadena de frío,
 * almacenaje mediante red de aliados, transporte y normativas sanitarias.
 */
(function () {
  'use strict';

  // Prevenir inicialización múltiple
  if (window.seloasaChatbotInitialized) return;
  window.seloasaChatbotInitialized = true;

  const STORAGE_KEY = 'seloasa_chat_history_v1';
  const TEASER_SEEN_KEY = 'seloasa_chat_teaser_seen';

  // Base de Conocimiento Especializada (Knowledge Base sin emojis)
  const KNOWLEDGE_BASE = [
    {
      id: 'greeting',
      patterns: ['hola', 'buenos dias', 'buenas tardes', 'buenas noches', 'que tal', 'saludos', 'hi', 'hello', 'hey', 'inicio'],
      reply: `Hola. Soy el <strong>Asistente Virtual de SELOASA</strong>. Estoy capacitado para orientarle en soluciones de logística farmacéutica, cadena de frío, transporte y normativas sanitarias.<br><br>¿En qué podemos apoyarle el día de hoy?`,
      chips: ['Cadena de Frío', 'Almacenaje (Red de Aliados)', 'Transporte y Flota', 'Cotizar un Servicio']
    },
    {
      id: 'who_are_you',
      patterns: ['quien eres', 'que eres', 'como te llamas', 'que puedes hacer', 'ayuda', 'asistente', 'bot', 'funciones'],
      reply: `Soy el <strong>Asistente Virtual Inteligente de SELOASA</strong>. Puedo orientarle en los siguientes temas clave:<br>
      • Servicios de <strong>transporte especializado, distribución y almacenaje mediante red de aliados estratégicos</strong>.<br>
      • Rangos de <strong>temperatura controlada</strong> (red fría y ambiente controlado).<br>
      • Cumplimiento normativo y certificaciones (<strong>NOM-059-SSA1-2015</strong> y BPAD).<br>
      • Solicitud de <strong>cotizaciones</strong> y contacto directo con un asesor comercial.`,
      chips: ['Cotizar Servicio', 'Rangos de Temperatura', 'Contactar Asesor']
    },
    {
      id: 'cold_chain',
      patterns: ['red fria', 'fria', 'cadena de frio', 'temperatura', 'temperaturas', 'grados', 'refrigeracion', 'refrigerado', 'congelado', 'congelacion', 'termo', 'controlada', 'termo king', 'termoquing'],
      reply: `En <strong>SELOASA</strong> somos especialistas en cadena de frío y operamos bajo las normativas más estrictas de conservación:<br>
      • <strong>Red Fría:</strong> 2°C a 8°C (vacunas, productos biológicos y hemoderivados).<br>
      • <strong>Temperatura Ambiente Controlada:</strong> 15°C a 25°C (medicamentos y dispositivos médicos).<br>
      • <strong>Sin Control de Temperatura:</strong> Insumos secos y materiales auxiliares.<br>
      • <strong>Congelación:</strong> -20°C a -10°C para reactivos y necesidades especiales.<br><br>
      Todas nuestras unidades cuentan con <strong>telemetría y monitoreo térmico activo en tiempo real</strong> mediante dataloggers calibrados.`,
      actions: [
        { label: 'Ver Unidades de Transporte', url: 'transport/' },
        { label: 'Cotizar Transporte en Frío', url: 'contact/' }
      ],
      chips: ['Flota de Transporte', 'Almacenaje (Aliados)', 'Cotizar Ahora']
    },
    {
      id: 'storage',
      patterns: ['almacen', 'almacenaje', 'almacenes', 'bodega', 'bodegas', 'cedis', 'camara fria', 'camaras frias', 'posiciones', 'tarimas', 'pallets', 'wms', 'resguardo', 'fefo', 'fifo', 'almacen propio', 'almacenaje propio', 'tienen almacen', 'tienen bodega', 'aliados', 'red de aliados', 'terceros'],
      reply: `Es importante precisar que en <strong>SELOASA no contamos con almacenaje propio</strong>. Brindamos el servicio de almacenaje especializado a través de una <strong>sólida red de almacenes de terceros y aliados estratégicos autorizados</strong> para la industria farmacéutica y de la salud:<br><br>
      • <strong>Cámaras Frías (2°C a 8°C)</strong> y áreas de <strong>Ambiente Controlado (15°C a 25°C)</strong> en instalaciones de aliados calificados.<br>
      • Cumplimiento riguroso de licencias sanitarias <strong>COFEPRIS</strong> y Buenas Prácticas de Almacenamiento y Distribución (<strong>BPAD</strong>).<br>
      • Trazabilidad y control mediante sistemas <strong>WMS</strong> con gestión por lote, caducidad, FEFO y FIFO.<br>
      • Coordinación logística integral: articulamos el resguardo con nuestra propia flota de transporte y distribución en frío para entregas en última milla.`,
      actions: [
        { label: 'Conoce Almacenaje con Aliados', url: 'storage/' },
        { label: 'Cotizar Almacenaje con Aliados', url: 'contact/' }
      ],
      chips: ['Cadena de Frío', 'Transporte y Flota', 'Cotizar']
    },
    {
      id: 'transport',
      patterns: ['transporte', 'flota', 'camion', 'camiones', 'camioneta', 'camionetas', 'rabon', 'rabones', 'torton', 'tortons', 'trailer', 'cajas refrigeradas', 'unidades', 'gps', 'custodia', 'satelital'],
      reply: `Contamos con una <strong>flota propia y de aliados autorizados</strong> calificada sanitaria y térmicamente:<br>
      • <strong>Camionetas de 1 y 3.5 toneladas</strong> para distribución urbana y última milla.<br>
      • <strong>Rabones y Tortons refrigerados</strong> para traslados foráneos y alto volumen.<br>
      • <strong>Cajas de 48 y 53 pies</strong> multitemperatura para transferencias entre centros de distribución.<br>
      • Monitoreo GPS 24/7, paro de motor remoto, botón de pánico y telemetría de temperatura en tiempo real.`,
      actions: [
        { label: 'Detalles de Transporte', url: 'transport/' }
      ],
      chips: ['Cobertura Nacional', 'Rangos de Temperatura', 'Cotizar Ruta']
    },
    {
      id: 'distribution',
      patterns: ['distribucion', 'cobertura', 'rutas', 'destinos', 'ciudades', 'donde entregan', 'republica', 'nacional', 'hospitales', 'imss', 'issste', 'farmacias', 'entrega', 'ultima milla'],
      reply: `Ofrecemos <strong>cobertura en las 32 entidades federativas</strong> de la República Mexicana:<br>
      • Entregas especializadas en <strong>hospitales de alta especialidad</strong>, clínicas del sector público (IMSS, ISSSTE, IMSS-Bienestar) y sector privado.<br>
      • Abastecimiento a <strong>cadenas farmacéuticas, CEDIS y mayoristas</strong>.<br>
      • Protocolos estrictos de entrega en <strong>última milla</strong>, garantizando que el producto conserve la cadena de frío durante la descarga.<br>
      • Firma digital, control de remisiones y trazabilidad documental.`,
      actions: [
        { label: 'Ver Cobertura y Distribución', url: 'distribution/' }
      ],
      chips: ['Paquetería Especializada', 'Flota y Unidades', 'Contactar Asesor']
    },
    {
      id: 'courier',
      patterns: ['paqueteria', 'paquete', 'aereo', 'terrestre', 'empaque pasivo', 'empaques pasivos', 'gel refrigerante', 'urgente', 'caja termica', 'hielera'],
      reply: `Para envíos urgentes o de menor volumen, contamos con servicio de <strong>Paquetería Especializada Farma</strong>:<br>
      • Envío <strong>aéreo o terrestre exprés</strong> a cualquier destino nacional.<br>
      • Uso de <strong>empaques pasivos calificados</strong> (contenedores de poliuretano de alta densidad y geles térmicos refrigerados) que mantienen la temperatura hasta por 72 horas.<br>
      • Coordinación integral puerta a puerta hasta el destino final.`,
      actions: [
        { label: 'Conoce Paquetería Farma', url: 'paqueteria/' }
      ],
      chips: ['Cadena de Frío', 'Cotizar Envío', 'Hablar con Ventas']
    },
    {
      id: 'quality_nom',
      patterns: ['norma', 'normativa', 'nom', 'nom 059', 'nom-059', '059', 'cofepris', 'calidad', 'bpad', 'buenas practicas', 'iso', 'certificacion', 'certificaciones', 'auditoria', 'qms', 'sgc'],
      reply: `En <strong>SELOASA</strong> la calidad sanitaria es el pilar central de nuestras operaciones:<br>
      • Cumplimiento estricto de la <strong>NOM-059-SSA1-2015</strong> (apartado 16.12.2.1: mantenimiento de condiciones de almacenamiento necesarias durante el transporte según marbete).<br>
      • Buenas Prácticas de Almacenamiento y Distribución (<strong>BPAD</strong>).<br>
      • Sistema de Gestión de Calidad (<strong>QMS</strong>) con auditorías periódicas, perfiles térmicos y calibración anual de sensores.<br>
      • Cumplimiento con la <strong>NORMEX/SGSSMTC/01/2016</strong> en manejo y custodia segura de medicamentos.`,
      actions: [
        { label: 'Ver Estandarizaciones', url: 'standards/' }
      ],
      chips: ['Almacenaje con Aliados', 'Sobre Nosotros y Calidad', 'Cotizar']
    },
    {
      id: 'quote',
      patterns: ['cotizar', 'cotizacion', 'costo', 'costos', 'precio', 'precios', 'tarifa', 'tarifas', 'cuanto cuesta', 'presupuesto', 'contratar'],
      reply: `Con gusto le orientamos en su cotización. Para ofrecerle una propuesta competitiva y ajustada a sus necesidades, requerimos datos como:<br>
      1. <strong>Tipo de servicio:</strong> Almacenaje (red de aliados), Transporte dedicado o Paquetería especializada.<br>
      2. <strong>Rango de temperatura:</strong> Red Fría (2-8°C), Ambiente (15-25°C) o Sin control térmico.<br>
      3. <strong>Origen y destino</strong> (o posiciones requeridas).<br>
      4. <strong>Volumen estimado</strong> (toneladas, tarimas o piezas).<br><br>
      Puede completar el formulario en línea o comunicarse directamente con nuestro equipo comercial:`,
      actions: [
        { label: 'Formulario de Cotización', url: 'contact/' },
        { label: 'WhatsApp Comercial', url: 'https://wa.me/525555761632?text=Hola,%20deseo%20cotizar%20servicios%20logisticos%20con%20SELOASA', isExternal: true, isWhatsApp: true },
        { label: 'Llamar: +52 555 5761 632', url: 'tel:+525555761632', isExternal: true }
      ],
      chips: ['Rangos de Temperatura', 'Almacenaje (Aliados)', 'Transporte']
    },
    {
      id: 'contact_location',
      patterns: ['contacto', 'telefono', 'correo', 'email', 'direccion', 'donde estan', 'ubicacion', 'lerma', 'oficinas', 'llamar', 'whatsapp', 'mapa'],
      reply: `<strong>Ubicación de SELOASA:</strong><br>
      Calle Industria de la Logística No. 9, Piso 1, C.P. 52000, Lerma de Villada, Lerma, Estado de México.<br><br>
      <strong>Teléfonos:</strong><br>
      • <a href="tel:+525555761632">+52 555 5761 632</a><br>
      • <a href="tel:+527282828050">+52 728 282 8050</a><br><br>
      <strong>Correo Electrónico:</strong><br>
      • <a href="mailto:contacto@seloasa.com.mx">contacto@seloasa.com.mx</a><br><br>
      <strong>Horario de atención:</strong> Lunes a Viernes de 8:30 a 18:00 hrs. (Monitoreo de flota activo 24/7).`,
      actions: [
        { label: 'Ver Mapa y Contacto', url: 'contact/' },
        { label: 'Mensaje por WhatsApp', url: 'https://wa.me/525555761632?text=Hola,%20deseo%20informacion%20sobre%20SELOASA', isExternal: true, isWhatsApp: true }
      ],
      chips: ['Cotizar Servicio', 'Sobre Nosotros']
    },
    {
      id: 'about_ralca',
      patterns: ['ralca', 'grupo ralca', 'alsera', 'historia', 'trayectoria', 'quienes son', 'nosotros', 'experiencia', 'años'],
      reply: `<strong>Servicios Logísticos Alsera S.A. de C.V. (“Seloasa”)</strong> es una empresa mexicana especializada en logística y distribución de insumos para la salud.<br><br>
      Formamos parte de <strong><a href="https://ralca.mx/" target="_blank" rel="noopener noreferrer">Grupo RALCA</a></strong>, integrando más de <strong>30 años de experiencia</strong> en el sector farmacéutico con infraestructura calificada y cobertura nacional.<br><br>
      <em>"Manejamos tu producto tan bien como manejamos el nuestro."</em>`,
      actions: [
        { label: 'Conoce Más Sobre Nosotros', url: 'about-us/' },
        { label: 'Visitar Grupo RALCA', url: 'https://ralca.mx/', isExternal: true }
      ],
      chips: ['Cadena de Frío', 'Nuestros Servicios', 'Cotizar']
    },
    {
      id: 'human_advisor',
      patterns: ['humano', 'asesor', 'persona', 'agente', 'ejecutivo', 'ventas', 'alguien', 'representante', 'hablar con alguien'],
      reply: `Con gusto le canalizamos con uno de nuestros ejecutivos comerciales especializados:<br><br>
      • <strong>WhatsApp directo:</strong> Atención personalizada en tiempo real.<br>
      • <strong>Teléfono comercial:</strong> +52 555 5761 632<br>
      • <strong>Correo:</strong> contacto@seloasa.com.mx`,
      actions: [
        { label: 'Chatear por WhatsApp', url: 'https://wa.me/525555761632?text=Hola,%20necesito%20atencion%20personalizada%20con%20un%20asesor%20SELOASA', isExternal: true, isWhatsApp: true },
        { label: 'Llamar por Teléfono', url: 'tel:+525555761632', isExternal: true },
        { label: 'Formulario de Contacto', url: 'contact/' }
      ],
      chips: ['Cotizar Servicio', 'Almacenaje (Aliados)', 'Transporte']
    },
    {
      id: 'thanks',
      patterns: ['gracias', 'muchas gracias', 'excelente', 'perfecto', 'ok', 'vale', 'de acuerdo', 'bien', 'bueno', 'entendido', 'adios', 'bye', 'hasta luego'],
      reply: `Es un placer asistirle. Si tiene alguna otra consulta sobre logística farmacéutica o requiere una cotización, estamos a su disposición.<br><br>Que tenga un excelente día.`,
      chips: ['Cotizar Servicio', 'Contactar Asesor', 'Cadena de Frío']
    }
  ];

  // Normalizador de texto para procesamiento NLP
  function normalizeText(text) {
    if (!text) return '';
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Quita acentos/diacríticos
      .replace(/[¿?¡!.,;:_()\-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Motor Pseudo-IA de Reconocimiento Semántico e Intenciones
  function findBestMatch(userText) {
    const clean = normalizeText(userText);
    if (!clean) {
      return KNOWLEDGE_BASE.find((k) => k.id === 'greeting');
    }

    const words = clean.split(' ');
    let bestMatch = null;
    let highestScore = 0;

    for (const item of KNOWLEDGE_BASE) {
      let score = 0;

      for (const pattern of item.patterns) {
        const cleanPattern = normalizeText(pattern);

        // Coincidencia exacta completa
        if (clean === cleanPattern) {
          score += 15;
        }
        // La frase del usuario contiene el patrón completo
        else if (clean.includes(cleanPattern)) {
          score += 8;
        }

        // Coincidencia por palabras individuales
        const patternWords = cleanPattern.split(' ');
        for (const pw of patternWords) {
          if (pw.length < 3) continue;
          if (words.includes(pw)) {
            score += 2;
          } else if (words.some((w) => w.startsWith(pw) || pw.startsWith(w))) {
            score += 1;
          }
        }
      }

      if (score > highestScore) {
        highestScore = score;
        bestMatch = item;
      }
    }

    // Umbral mínimo de confianza
    if (highestScore >= 2 && bestMatch) {
      return bestMatch;
    }

    // Respuesta inteligente de fallback con IA simulada
    return {
      id: 'fallback',
      reply: `He procesado su consulta sobre <em>"${escapeHtml(userText)}"</em>.<br><br>
      Para brindarle información puntual en logística para la salud, seleccione una de las siguientes opciones o solicite atención con un ejecutivo:`,
      chips: ['Cadena de Frío (2-8°C)', 'Almacenaje (Red de Aliados)', 'Transporte y Flota', 'Cotización de Rutas', 'Hablar con un Asesor'],
      actions: [
        { label: 'Consultar con un Asesor Humano', url: 'https://wa.me/525555761632?text=Hola,%20tengo%20una%20consulta%20especial:%20' + encodeURIComponent(userText), isExternal: true, isWhatsApp: true }
      ]
    };
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function formatTime(date) {
    const d = date || new Date();
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // Estructura del DOM del Chatbot
  function buildChatbotDOM() {
    // 1. Contenedor de Botón Flotante y Teaser
    const launcherWrap = document.createElement('div');
    launcherWrap.id = 'seloasa-chat-launcher-wrap';
    launcherWrap.setAttribute('role', 'region');
    launcherWrap.setAttribute('aria-label', 'Asistente Virtual SELOASA');

    launcherWrap.innerHTML = `
      <div id="seloasa-chat-teaser" class="seloasa-chat-teaser" style="display:none;" role="status">
        <button type="button" class="seloasa-chat-teaser-close" aria-label="Cerrar notificación">&times;</button>
        <strong>¿Tiene dudas o desea cotizar?</strong>
        <span>Consulte a nuestro asistente virtual sobre transporte, cadena de frío o red de almacenaje.</span>
      </div>

      <button id="seloasa-chat-btn" class="seloasa-chat-btn" aria-label="Abrir Asistente Virtual SELOASA" title="Chatear con el Asistente Virtual SELOASA">
        <span class="seloasa-online-badge" title="En línea"></span>
        <span id="seloasa-unread-count" class="seloasa-unread-count" style="display:none;">1</span>
        <i class="fa fa-comments seloasa-chat-btn-icon seloasa-chat-icon-msg" aria-hidden="true"></i>
      </button>
    `;

    // 2. Ventana del Chatbot
    const chatWidget = document.createElement('div');
    chatWidget.id = 'seloasa-chat-widget';
    chatWidget.setAttribute('role', 'dialog');
    chatWidget.setAttribute('aria-labelledby', 'seloasa-chat-title');
    chatWidget.setAttribute('aria-hidden', 'true');

    chatWidget.innerHTML = `
      <!-- Encabezado -->
      <div class="seloasa-chat-header">
        <div class="seloasa-chat-header-info">
          <div class="seloasa-chat-avatar" aria-hidden="true">
            <i class="fa fa-robot"></i>
            <span class="seloasa-avatar-dot" title="En línea"></span>
          </div>
          <div class="seloasa-chat-titles">
            <h4 id="seloasa-chat-title">SELOASA Bot</h4>
            <span><i class="fa fa-circle" style="font-size: 0.55rem; color: #22c55e;"></i> En línea • Asistente Virtual Logístico</span>
          </div>
        </div>
        <div class="seloasa-chat-header-actions">
          <button type="button" id="seloasa-chat-restart" class="seloasa-chat-header-btn" title="Reiniciar conversación" aria-label="Reiniciar conversación">
            <i class="fa fa-redo-alt"></i>
          </button>
          <button type="button" id="seloasa-chat-minimize" class="seloasa-chat-header-btn seloasa-chat-close-btn" title="Cerrar chat" aria-label="Cerrar ventana">
            <i class="fa fa-times"></i>
          </button>
        </div>
      </div>

      <!-- Cuerpo de mensajes -->
      <div id="seloasa-chat-body" class="seloasa-chat-body" role="log" aria-live="polite">
        <div class="seloasa-chat-date-separator">
          <span>Hoy</span>
        </div>
      </div>

      <!-- Pie con entrada de texto -->
      <div class="seloasa-chat-footer">
        <form id="seloasa-chat-form" class="seloasa-chat-input-row" autocomplete="off">
          <input type="text" id="seloasa-chat-input" class="seloasa-chat-input" placeholder="Escriba su consulta aquí..." aria-label="Mensaje para el Asistente Virtual" maxlength="280">
          <button type="submit" id="seloasa-chat-send" class="seloasa-chat-send-btn" aria-label="Enviar mensaje">
            <i class="fa fa-paper-plane" aria-hidden="true"></i>
          </button>
        </form>
        <div class="seloasa-chat-footer-note">
          <i class="fa fa-shield-alt text-primary"></i> <span>Asistente Virtual SELOASA • Grupo RALCA</span>
        </div>
      </div>
    `;

    document.body.appendChild(launcherWrap);
    document.body.appendChild(chatWidget);
  }

  // Controlador de UI y Estado
  class SeloasaChatController {
    constructor() {
      this.launcherWrap = document.getElementById('seloasa-chat-launcher-wrap');
      this.widget = document.getElementById('seloasa-chat-widget');
      this.btn = document.getElementById('seloasa-chat-btn');
      this.teaser = document.getElementById('seloasa-chat-teaser');
      this.unreadBadge = document.getElementById('seloasa-unread-count');
      this.chatBody = document.getElementById('seloasa-chat-body');
      this.chatForm = document.getElementById('seloasa-chat-form');
      this.chatInput = document.getElementById('seloasa-chat-input');
      this.restartBtn = document.getElementById('seloasa-chat-restart');
      this.minimizeBtn = document.getElementById('seloasa-chat-minimize');

      this.isOpen = false;
      this.isTyping = false;
      this.messages = [];

      this.bindEvents();
      this.loadHistory();
      this.initTeaser();
    }

    bindEvents() {
      // Toggle abrir/cerrar
      this.btn.addEventListener('click', () => this.toggleChat());
      this.minimizeBtn.addEventListener('click', () => this.closeChat());

      // Teaser click abre el chat
      this.teaser.addEventListener('click', (e) => {
        if (!e.target.closest('.seloasa-chat-teaser-close')) {
          this.openChat();
        }
      });

      // Cerrar teaser
      const teaserClose = this.teaser.querySelector('.seloasa-chat-teaser-close');
      if (teaserClose) {
        teaserClose.addEventListener('click', (e) => {
          e.stopPropagation();
          this.teaser.style.display = 'none';
          sessionStorage.setItem(TEASER_SEEN_KEY, 'true');
        });
      }

      // Reiniciar conversación
      this.restartBtn.addEventListener('click', () => {
        if (confirm('¿Desea reiniciar la conversación?')) {
          this.clearHistory();
          this.sendGreeting();
        }
      });

      // Envío de formulario
      this.chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = this.chatInput.value.trim();
        if (!text || this.isTyping) return;

        this.chatInput.value = '';
        this.handleUserMessage(text);
      });

      // Cerrar al presionar Escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.isOpen) {
          this.closeChat();
        }
      });
    }

    toggleChat() {
      if (this.isOpen) {
        this.closeChat();
      } else {
        this.openChat();
      }
    }

    openChat() {
      this.isOpen = true;
      this.widget.classList.add('is-open');
      this.widget.setAttribute('aria-hidden', 'false');

      // Ocultar completamente el botón flotante debajo del pop up para que no estorbe
      if (this.launcherWrap) {
        this.launcherWrap.classList.add('is-chat-open');
      }
      if (this.btn) {
        this.btn.style.display = 'none';
      }

      // Ocultar teaser y contador
      if (this.teaser) this.teaser.style.display = 'none';
      if (this.unreadBadge) this.unreadBadge.style.display = 'none';

      // Focus en el input
      setTimeout(() => {
        if (this.chatInput) this.chatInput.focus();
        this.scrollToBottom();
      }, 250);
    }

    closeChat() {
      this.isOpen = false;
      this.widget.classList.remove('is-open');
      this.widget.setAttribute('aria-hidden', 'true');

      // Reaparecer el botón flotante suavemente
      if (this.launcherWrap) {
        this.launcherWrap.classList.remove('is-chat-open');
      }
      if (this.btn) {
        this.btn.style.display = 'flex';
      }
    }

    initTeaser() {
      const seen = sessionStorage.getItem(TEASER_SEEN_KEY);
      if (!seen && !this.isOpen) {
        setTimeout(() => {
          if (!this.isOpen && this.teaser) {
            this.teaser.style.display = 'block';
            if (this.unreadBadge) this.unreadBadge.style.display = 'flex';
          }
        }, 3200);
      }
    }

    scrollToBottom() {
      requestAnimationFrame(() => {
        this.chatBody.scrollTop = this.chatBody.scrollHeight;
      });
    }

    loadHistory() {
      try {
        const stored = sessionStorage.getItem(STORAGE_KEY);
        if (stored) {
          this.messages = JSON.parse(stored);
          this.renderAllMessages();
          return;
        }
      } catch (err) {
        console.warn('Error leyendo historial de chat:', err);
      }

      // Si no hay historial, enviar saludo inicial
      this.sendGreeting();
    }

    saveHistory() {
      try {
        const toSave = this.messages.slice(-25);
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
      } catch (err) {
        console.warn('Error guardando historial de chat:', err);
      }
    }

    clearHistory() {
      this.messages = [];
      sessionStorage.removeItem(STORAGE_KEY);
      this.chatBody.innerHTML = `
        <div class="seloasa-chat-date-separator">
          <span>Hoy</span>
        </div>
      `;
    }

    renderAllMessages() {
      this.chatBody.innerHTML = `
        <div class="seloasa-chat-date-separator">
          <span>Hoy</span>
        </div>
      `;
      for (const msg of this.messages) {
        this.appendMessageElement(msg, false);
      }
      this.scrollToBottom();
    }

    sendGreeting() {
      const greetingItem = KNOWLEDGE_BASE.find((k) => k.id === 'greeting');
      this.appendBotMessage(greetingItem.reply, greetingItem.chips, greetingItem.actions);
    }

    handleUserMessage(text) {
      // 1. Agregar mensaje de usuario
      const userMsg = {
        sender: 'user',
        text: text,
        time: formatTime()
      };
      this.messages.push(userMsg);
      this.appendMessageElement(userMsg, true);
      this.saveHistory();

      // 2. Simular escritura "Pseudo IA"
      this.showTypingIndicator();

      const matched = findBestMatch(text);

      const delay = Math.min(900, Math.max(550, text.length * 20));

      setTimeout(() => {
        this.hideTypingIndicator();
        this.appendBotMessage(matched.reply, matched.chips, matched.actions);
      }, delay);
    }

    showTypingIndicator() {
      this.isTyping = true;
      const indicator = document.createElement('div');
      indicator.id = 'seloasa-typing-bubble';
      indicator.className = 'seloasa-msg-row bot';
      indicator.innerHTML = `
        <div class="seloasa-msg-avatar" aria-hidden="true"><i class="fa fa-robot"></i></div>
        <div class="seloasa-typing-indicator" aria-label="El asistente está redactando">
          <span class="seloasa-typing-dot"></span>
          <span class="seloasa-typing-dot"></span>
          <span class="seloasa-typing-dot"></span>
        </div>
      `;
      this.chatBody.appendChild(indicator);
      this.scrollToBottom();
    }

    hideTypingIndicator() {
      this.isTyping = false;
      const indicator = document.getElementById('seloasa-typing-bubble');
      if (indicator) indicator.remove();
    }

    appendBotMessage(replyHtml, chips, actions) {
      const botMsg = {
        sender: 'bot',
        html: replyHtml,
        chips: chips || null,
        actions: actions || null,
        time: formatTime()
      };
      this.messages.push(botMsg);
      this.appendMessageElement(botMsg, true);
      this.saveHistory();
    }

    appendMessageElement(msg, scroll = true) {
      const row = document.createElement('div');
      row.className = `seloasa-msg-row ${msg.sender}`;

      if (msg.sender === 'bot') {
        let actionsHtml = '';
        if (msg.actions && msg.actions.length > 0) {
          actionsHtml = `
            <div class="seloasa-action-buttons">
              ${msg.actions
                .map((a) => {
                  const target = a.isExternal ? 'target="_blank" rel="noopener noreferrer"' : '';
                  const extraClass = a.isWhatsApp ? 'whatsapp-btn' : '';
                  const icon = a.isWhatsApp ? '<i class="fab fa-whatsapp"></i>' : '<i class="fa fa-arrow-right"></i>';
                  return `<a href="${a.url}" class="seloasa-action-btn ${extraClass}" ${target}>${icon} ${a.label}</a>`;
                })
                .join('')}
            </div>
          `;
        }

        let chipsHtml = '';
        if (msg.chips && msg.chips.length > 0) {
          chipsHtml = `
            <div class="seloasa-quick-chips-wrap">
              ${msg.chips
                .map((c) => `<button type="button" class="seloasa-chip" data-chip="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
                .join('')}
            </div>
          `;
        }

        row.innerHTML = `
          <div class="seloasa-msg-avatar" aria-hidden="true"><i class="fa fa-robot"></i></div>
          <div class="seloasa-msg-content">
            <div class="seloasa-msg-bubble">
              <div>${msg.html}</div>
              ${actionsHtml}
            </div>
            ${chipsHtml}
            <span class="seloasa-msg-time">${msg.time}</span>
          </div>
        `;

        // Eventos en chips de respuesta rápida
        row.querySelectorAll('.seloasa-chip').forEach((btn) => {
          btn.addEventListener('click', () => {
            const query = btn.getAttribute('data-chip').trim();
            this.handleUserMessage(query);
          });
        });
      } else {
        row.innerHTML = `
          <div class="seloasa-msg-content">
            <div class="seloasa-msg-bubble">${escapeHtml(msg.text)}</div>
            <span class="seloasa-msg-time">${msg.time}</span>
          </div>
        `;
      }

      this.chatBody.appendChild(row);
      if (scroll) this.scrollToBottom();
    }
  }

  // Inicialización cuando el DOM esté listo
  function init() {
    buildChatbotDOM();
    window.seloasaChatInstance = new SeloasaChatController();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

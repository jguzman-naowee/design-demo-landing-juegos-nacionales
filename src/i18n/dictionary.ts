import { DEFAULT_LOCALE, type Locale } from "./locales";

/**
 * Textos de interfaz (chrome del sitio: navegación, botones, estados vacíos).
 *
 * Aquí NO va contenido editorial — eso vive en el CMS. Esto es solo lo que un
 * editor nunca va a tocar. La forma es un objeto plano con claves con punto
 * para que migrar a next-intl o a un catálogo del CMS sea un cambio de fuente,
 * no de call sites.
 *
 * El idioma NO se toma de aquí a la ligera: no hay atajo atado a `DEFAULT_LOCALE`,
 * y es deliberado. En el servidor este módulo se comparte entre peticiones, así que
 * un idioma guardado en una variable de módulo lo cambiaría para todos a la vez. El
 * idioma llega por petición: `i18n/server.ts` lo lee de la cookie para los Server
 * Components y `i18n/LocaleProvider.tsx` lo reparte a los Client Components.
 *
 * Queda fuera del diccionario, y hará falta cuando se quiera el sitio entero en
 * inglés: los `metadata` de las páginas de `app/**` y las etiquetas de
 * `navigation.ts`, `footerNavigation.ts` y `config/access.ts`, que son datos de
 * navegación y no marcado. El contenido editorial lo traduce el CMS.
 */
const dictionaries = {
  es: {
    "nav.home": "Inicio",
    "nav.news": "Noticias",
    "nav.calendar": "Calendario",
    "nav.results": "Resultados",
    "nav.medals": "Medallería",
    "nav.about": "Acerca de",

    "action.readMore": "Leer más",
    "action.seeAll": "Ver todo",
    "action.back": "Volver",
    "action.retry": "Reintentar",

    "state.empty": "Aún no hay contenido para mostrar.",
    "state.emptyFiltered": "No hay resultados para los filtros seleccionados.",
    "state.loading": "Cargando…",
    "state.error": "No pudimos cargar esta sección.",

    "error.notFoundTitle": "Página no encontrada",
    "error.notFoundBody": "La página que buscas no existe o fue movida.",

    "footer.rights": "Todos los derechos reservados.",

    // ── Chrome del sitio ────────────────────────────────────────────────────
    "header.govCo": "Portal del Estado colombiano GOV.CO",
    "header.home": "{site} — ir al inicio",
    "header.switchToEn": "Ver este sitio en inglés",
    "header.switchToEs": "Ver este sitio en español",
    "header.nav": "Navegación principal",
    "header.navMobile": "Navegación principal (móvil)",
    "header.menuOpen": "Abrir el menú",
    "header.menuClose": "Cerrar el menú",

    "footer.logo": "Comité Olímpico Colombiano",
    "footer.social": "{network} (se abre en una pestaña nueva)",
    "footer.copyright":
      "© {year} Comité Olímpico Colombiano. Todos los derechos reservados.",

    // El rótulo del primer nivel de la miga de pan. No usa `nav.home`
    // —"Inicio"— porque el diseño lo escribe así y cambiarlo sería tocar la
    // redacción, no traducirla.
    "breadcrumb.home": "Home",

    // ── Barra de accesibilidad ──────────────────────────────────────────────
    "a11y.tools": "Herramientas de accesibilidad",
    "a11y.contrastOn": "Activar alto contraste",
    "a11y.contrastOff": "Desactivar alto contraste",
    "a11y.textSmaller": "Reducir el tamaño del texto",
    "a11y.textLarger": "Aumentar el tamaño del texto",
    "a11y.textSize": "Tamaño del texto: {percent}%",
    "a11y.hide": "Ocultar herramientas de accesibilidad",
    "a11y.show": "Mostrar herramientas de accesibilidad",

    // ── Carrusel ────────────────────────────────────────────────────────────
    "carousel.previous": "Anterior",
    "carousel.next": "Siguiente",
    "carousel.slide": "{index} de {total}",
    "carousel.goTo": "Ir a la posición {index} de {total}",

    // ── Portada ─────────────────────────────────────────────────────────────
    "home.cover": "Portada",
    "home.mascot": "Naki, mascota de los Juegos",
    "home.access.title": "Accesos principales",
    "home.access.body":
      "Encuentra aquí la información y herramientas clave de los Juegos.",
    "home.news.title": "Noticias",
    "home.news.body":
      "Conoce lo que pasa en el transcurso de los juegos a través de nuestras notas.",
    "home.news.cta": "Descubre más noticias",
    "home.news.empty": "Aún no hay noticias publicadas.",
    "home.gallery.title": "Galería multimedia",
    "home.gallery.body": "Explora las imágenes durante las competencias.",
    "home.gallery.cta": "Ver más fotos",
    "home.gallery.empty": "Aún no hay imágenes publicadas.",

    // ── Galería ─────────────────────────────────────────────────────────────
    "gallery.title": "Galería de fotos",
    "gallery.albums": "Álbumes de la galería",
    "gallery.allAlbums": "General",
    "gallery.empty": "Aún no hay fotos publicadas.",
    "gallery.emptyAlbum": "Este álbum aún no tiene fotos.",
    "gallery.enlarge": "Ampliar: {title}",

    // ── Documentos ──────────────────────────────────────────────────────────
    "documents.view": "Ver",
    "documents.open": "Ver {title} (se abre en una pestaña nueva)",

    // ── Secciones sin publicar ──────────────────────────────────────────────
    "comingSoon.label": "Próximamente",

    // ── Acciones y estados compartidos ──────────────────────────────────────
    "action.goHome": "Ir al inicio",
    "action.clearSearch": "Limpiar búsqueda",
    "error.somethingWrong": "Algo salió mal",
    "breadcrumb.label": "Ruta de navegación",
    "pagination.label": "Paginación",
    "pagination.page": "Página",

    // ── Noticias ────────────────────────────────────────────────────────────
    "news.subtitle": "Mantente informado sobre el desarrollo de los juegos.",
    "news.sortByDate": "Ordenar por fecha",
    "news.filterByAuthor": "Filtrar por autor",
    "news.filterByCategory": "Filtrar por categoría",
    "news.category": "Categoría",

    // ── Deportistas ─────────────────────────────────────────────────────────
    "athletes.title": "Lista de Deportistas",
    "athletes.searchByName": "Buscar por nombre",
    "athletes.filterBySex": "Filtrar por sexo",
    "athletes.filterByRegion": "Filtrar por departamento",
    "athletes.filterBySport": "Filtrar por deporte",
    "athletes.empty": "No hay deportistas que coincidan con la búsqueda.",
    "athletes.name": "Nombre",
    "athletes.sex": "Sexo",
    "athletes.region": "Departamento",
    "athletes.sport": "Deporte",

    // ── Documentos ──────────────────────────────────────────────────────────
    "documents.types": "Tipos de documento",

    // ── Galería ─────────────────────────────────────────────────────────────
    "gallery.viewer": "Visor de la galería",

    // ── Soporte ─────────────────────────────────────────────────────────────
    "support.welcome": "Bienvenida al formulario de soporte",
    "support.sections": "Secciones de soporte",
    "support.procedures": "Trámites de soporte técnico",
    "support.intro":
      "Si encuentra algún inconveniente al acceder a la plataforma o requiere asistencia técnica, por favor, no dude en contactarnos a través del formulario proporcionado. Nuestro equipo de soporte estará disponible para atender sus solicitudes de lunes a sábado, en el horario de 8:00 a.m. a 5:00 p.m.",
    "support.tutorials":
      "Recuerda que en nuestros videotutoriales podrás encontrar videos de apoyo para ayudarte en el proceso.",
    "support.tutorialsLink": "Verlos aquí",
    "support.requiredNote":
      "Por favor, asegúrese de completar todos los campos obligatorios (*) en el formulario para que podamos brindarle una asistencia oportuna y eficiente.",
    "support.personalData": "Datos personales del usuario",
    "support.requestsEmpty":
      "La consulta de solicitudes estará disponible próximamente.",
    "support.faqTitle": "Preguntas frecuentes",
    "support.faqBody":
      "Aquí encontrarás respuestas a las dudas más comunes sobre la inscripción, participación y desarrollo de los Juegos.",
    "support.faqSearch": "Buscar en las preguntas frecuentes",
    "support.faqSearchPlaceholder": "Buscar por palabra",
    "support.directoryTitle":
      "Directorio de los XXIII Juegos Deportivos Nacionales y VII Paranacionales",
    "support.directoryAlt":
      "Directorio de contacto de los Juegos, con los teléfonos y correos de cada dependencia",

    // ── Formulario de soporte ───────────────────────────────────────────────
    "form.requestType": "Tipo de solicitud",
    "form.requestTypePlaceholder": "Selecciona un tipo de solicitud",
    "form.email": "Correo electrónico",
    "form.phone": "Teléfono de contacto",
    "form.institution": "Nombre de la institución",
    "form.institutionPlaceholder": "Escriba el nombre de la institución",
    "form.daneCode": "Código DANE de la institución",
    "form.daneCodePlaceholder": "Escriba el código DANE",
    "form.help": "¿Cómo podemos ayudarte?",
    "form.helpPlaceholder": "Cuéntanos qué ocurrió con el mayor detalle posible",
    "form.terms": "Acepto los términos y condiciones",
    "form.privacy": "Acepto la política de privacidad",

    // ── Navegación (datos de `navigation.ts` y `footerNavigation.ts`) ───────
    "nav.games": "Los Juegos",
    "nav.scheduleResults": "Calendario y resultados",
    "nav.enrollmentSchedule": "Cronograma de inscripciones",
    "nav.sports": "Deportes",
    "nav.gamesHistory": "Historia de los juegos",
    "nav.healthManuals": "Manuales de salud",
    "nav.sportsManuals": "Manuales e instructivos de competencia",
    "nav.resolutionsBulletins": "Resoluciones y boletines técnicos",
    "nav.athletes": "Deportistas",
    "nav.support": "Soporte técnico",
    "nav.directory": "Directorio",
    "nav.pqrs": "PQRS",
    // La clave sigue siendo `nav.login` porque el destino no cambió: es la
    // plataforma donde se entra. Diseño pidió el rótulo en clave de
    // preinscripción (2026-08-10).
    "nav.login": "Ingresa aquí",

    "footer.col.committee": "Comité",
    "footer.col.olympism": "Olimpismo",
    "footer.col.programmes": "Programas",
    "footer.col.social": "Redes",
    "footer.committee.general": "Información general",
    "footer.committee.history": "Historia del COC",
    "footer.committee.president": "Presidente",
    "footer.committee.federations": "Federaciones",
    "footer.committee.cycle": "Ciclo Olímpico",
    "footer.olympism.education": "Educación en valores olímpicos",
    "footer.olympism.academy": "Academia Olímpica Colombiana",
    "footer.olympism.coubertin": "Comité Pierre de Coubertín",
    "footer.programmes.athletes": "Atletas",
    "footer.programmes.equity": "Equidad de género en el deporte",
    "footer.programmes.sustainability": "Sostenibilidad y Legado",
    "footer.programmes.values": "Promoción de valores olímpicos",

    // ── Accesos principales (datos de `config/access.ts`) ───────────────────
    "access.history": "Historia de los juegos",
    "access.history.short": "La historia",
    // Rótulos de los accesos destacados, renombrados por diseño (2026-08-10).
    // Las claves y los destinos no cambian: `access.bulletins` sigue llevando a
    // `/boletines`, que es donde viven esos documentos.
    "access.rules": "Reglamentos",
    "access.rules.short": "Reglamentos",
    "access.bulletins": "Resoluciones",
    "access.bulletins.short": "Resoluciones",
    "access.forms": "Formularios de permisos",
    "access.forms.short": "Formularios",
    "access.conduct": "Manual de convivencia",
    "access.conduct.short": "Convivencia",
    "access.schedule": "Cronograma",
    "access.schedule.short": "Cronograma",

    // ── Títulos de página (pestaña del navegador) ──────────────────────────
    "page.news": "Noticias",
    "page.history": "Historia de los juegos",
    "page.athletes": "Deportistas",
    "page.results": "Resultados",
    "page.gallery": "Galería de fotos",
    "page.bulletins": "Resoluciones",
    "page.sportsManuals": "Manuales e instructivos de competencia",
    "page.healthManuals": "Manuales de salud",
    "page.support": "Soporte técnico",
    "page.comingSoon": "Próximamente",
    "page.comingSoonSection": "{section} — Próximamente",
    "page.tutorials": "Videotutoriales",
    "page.schedule": "Cronograma de inscripciones",

    // ── Cronograma ──────────────────────────────────────────────────────────
    "schedule.title": "Programa deportivo",
    // La numeración es la del diseño. El resto del sitio dice XXIII y VII, así
    // que si esto se queda hay que cuadrar los dos.
    "schedule.subtitle":
      "XVIII Juegos Deportivos Nacionales y XV Juegos Paranacionales",
    "schedule.host": "Córdoba - Sucre 2027",
    "schedule.legend": "Cierre de inscripciones",
    "schedule.table.caption":
      "Calendario de cierre de inscripciones por etapa",
    "schedule.table.region": "Calendario de cierre de inscripciones (desplazable)",
    "schedule.table.number": "No.",
    "schedule.table.status": "Estado de la inscripción",
    "schedule.row.intent": "Intención de participación",
    "schedule.row.numeric": "Inscripción numérica",
    "schedule.row.national": "Nacionales",
    "schedule.row.paraNational": "Paranacionales",
    "schedule.group.longList": "Lista larga",
    "schedule.group.nominal": "Inscripción nominal",
    "schedule.month.aug": "Ago",
    "schedule.month.mar": "Mar",
    "schedule.month.may": "May",
    "schedule.month.jun": "Jun",
    "schedule.month.sep": "Sep",
    "schedule.month.oct": "Oct",
    "schedule.filters": "Filtros del programa deportivo",
    "schedule.searchSport": "Buscar por nombre del deporte",
    "schedule.filterBySport": "Filtrar por deporte",
    "schedule.sport": "Seleccionar deporte",
    "schedule.filterByCategory": "Filtrar por categoría",
    "schedule.category": "Seleccionar categoría",
    "schedule.filterByDate": "Filtrar por fecha",
    "schedule.date": "Selecciona una fecha",

    // ── Competencia: estados y pestañas de día ──────────────────────────────
    "competition.status.scheduled": "Programada",
    "competition.status.live": "En juego",
    "competition.status.finished": "Finalizada",
    "competition.days": "Días de la final",
    "competition.day": "Día {day}",
    "competition.today": "Hoy",
    "competition.sessions.one": "{count} sesión",
    "competition.sessions.other": "{count} sesiones",
    "competition.venue": "Escenario",
    "competition.filters": "Filtros de la competencia",
    "competition.filterSport": "Filtrar por deporte",
    "competition.allSports": "Todos los deportes",
    "competition.filterDelegation": "Filtrar por delegación",
    "competition.allDelegations": "Todas las delegaciones",
    "competition.filterStatus": "Filtrar por estado",
    "competition.allStatuses": "Todos los estados",
    "competition.clear": "Limpiar",
    "competition.events.one": "{count} prueba",
    "competition.events.other": "{count} pruebas",
    "competition.expandHint": "Elige un día para ver los deportes en competencia.",
    "competition.noEvents": "sin pruebas",
    "competition.daysSticky": "Cambiar de día",
    "competition.prevDays": "Días anteriores",
    "competition.nextDays": "Días siguientes",
    "competition.filtersTitle": "Filtros",
    "competition.activeFilters.one": "{count} activo",
    "competition.activeFilters.other": "{count} activos",
    "competition.clearFilters": "Limpiar filtros",
    "competition.medal.gold": "{count} oro",
    "competition.medal.silver": "{count} plata",
    "competition.medal.bronze": "{count} bronce",
    "competition.medalName.gold": "Oro",
    "competition.medalName.silver": "Plata",
    "competition.medalName.bronze": "Bronce",
    "competition.position": "Puesto {position}",
    "competition.activities.one": "{count} actividad",
    "competition.activities.other": "{count} actividades",
    "competition.finished.one": "{count} finalizada",
    "competition.finished.other": "{count} finalizadas",
    "competition.sportsCount.one": "{count} deporte",
    "competition.sportsCount.other": "{count} deportes",
    "competition.expandAll": "Expandir todo",
    "competition.collapseAll": "Colapsar todo",
    "competition.label.sport": "Deporte",
    "competition.label.event": "Prueba",
    "competition.label.gender": "Género",
    "competition.label.round": "Ronda",
    "competition.label.delegation": "Delegación",
    "competition.label.status": "Estado",
    "competition.filterEvent": "Filtrar por prueba",
    "competition.allEvents": "Todas las pruebas",
    "competition.filterGender": "Filtrar por género",
    "competition.allGenders": "Todos",
    "competition.filterRound": "Filtrar por ronda",
    "competition.allRounds": "Todas las rondas",
    "competition.gender.femenino": "Femenino",
    "competition.gender.masculino": "Masculino",
    "sports.progress": "{done} de {total} finalizadas",
    "results.eyebrow": "Resultados por jornada",
    "calendar.eyebrow": "Programación y resultados",
    "calendar.title": "Calendario y resultados",
    "calendar.empty": "Aún no hay actividades programadas para esta jornada.",
    "sports.eyebrow": "Deportes",
    "sports.title": "Deportes de la final",
    "sports.subtitle": "Elige un deporte para ver sus pruebas, día por día.",
    "sports.individual": "Individual",
    "sports.team": "Conjunto",
    "sports.paralympic": "Paralímpico",
    "sports.noEvents": "Aún no hay pruebas programadas para este deporte.",
    "sports.all": "Todos los deportes",
    "event.viewFull": "Ver la prueba completa",
    "event.pending": "El resultado se publica al terminar.",
    "event.registered": "Inscritos",
    "event.podium": "Podio",
    "event.rounds": "Rondas",
    "results.emptyFiltered": "No hay resultados para los filtros seleccionados.",
    "results.title": "Resultados",
    "results.subtitle": "Lo último que pasó en la final, día por día.",
    "results.leads": "{name} lidera",
    "results.gold": "Oro: {name}",
    "results.empty": "Aún no hay resultados para este día.",

    // ── Formulario: nombre y envío ──────────────────────────────────────────
    "form.firstName": "Nombres",
    "form.firstNamePlaceholder": "Escribe tus nombres",
    "form.lastName": "Apellidos",
    "form.lastNamePlaceholder": "Escribe tus apellidos",
    "form.submit": "Enviar",
    "form.submitting": "Enviando…",

    // ── Tipos de solicitud de soporte ──────────────────────────────────────
    "support.type.access": "Problemas de acceso a la plataforma",
    "support.type.registration": "Inscripciones y registro",
    "support.type.accreditation": "Acreditaciones",
    "support.type.results": "Resultados y marcadores",
    "support.type.other": "Otro",
    "support.section.technical": "Soporte Técnico",
    "support.tab.create": "Generar solicitud",
    "support.tab.check": "Consultar solicitud",
    "support.faqEmpty": "Aún no hay preguntas publicadas.",
    "support.faqNoMatch": "Ninguna pregunta coincide con la búsqueda.",

    // ── Buscadores y filtros ───────────────────────────────────────────────
    "search.placeholder": "Buscar...",
    "news.search": "Buscar noticias",
    "news.date": "Fecha",
    "news.author": "Autor",
    "athletes.search": "Buscar deportistas",
    "documents.search": "Buscar documentos",

    // ── Documentos: encabezados de página ──────────────────────────────────
    // La sección pasó a llamarse Resoluciones (diseño, 2026-08-11) porque es lo
    // que lista: las resoluciones que reglamentan los Juegos, no boletines. Las
    // claves y la ruta `/boletines` se quedan como están; renombrarlas es un
    // cambio aparte y la ruta pediría además un redirect.
    "documents.bulletins.title": "Resoluciones",
    "documents.bulletins.body":
      "Resoluciones que reglamentan los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027.",
    "documents.bulletins.crumb": "Resoluciones",
    "documents.sportsManuals.title": "Manuales e instructivos de competencia",
    "documents.sportsManuals.body":
      "Instructivos de competencia para cada deporte en los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027.",
    "documents.sportsManuals.crumb": "Manuales e instructivos de competencia",
    "documents.healthManuals.title": "Manuales de salud",
    "documents.healthManuals.body":
      "Documentos y protocolos de salud para los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027.",
    "documents.healthManuals.crumb": "Manuales de salud",

    // ── Varios del chrome ──────────────────────────────────────────────────
    "home.title": "Juegos Nacionales y Paranacionales",
    "access.aside": "Accesos destacados",
    "action.close": "Cerrar",
    "news.newest": "Más recientes",
    "news.oldest": "Más antiguas",
    "documents.all": "Todos",
    "documents.sport.individual": "Deportes individuales",
    "documents.sport.team": "Deportes de conjunto",
    "documents.sport.para": "Para deportes",
    "documents.sport.other": "Otro",
    // /deportes: deportes, pictogramas, manuales y programación en una sola página.
    "sportsHub.title": "Deportes y manuales",
    "sportsHub.body":
      "Cada deporte de los Juegos con su manual de competencia y, si compite en la final, su programación.",
    "sportsHub.view": "Vista",
    "sportsHub.view.sports": "Deportes",
    "sportsHub.view.manuals": "Manuales",
    "sportsHub.filters": "Filtros de deportes",
    "sportsHub.filtersTitle": "Filtrar deportes",
    "sportsHub.activeFilters.one": "{count} activo",
    "sportsHub.activeFilters.other": "{count} activos",
    "sportsHub.label.search": "Buscar",
    "sportsHub.search": "Buscar deporte",
    "sportsHub.label.kind": "Tipo de deporte",
    "sportsHub.kind.all": "Todos",
    "sportsHub.kind.individual": "Individuales",
    "sportsHub.kind.team": "De conjunto",
    "sportsHub.label.show": "Mostrar",
    "sportsHub.withSchedule": "Con programación en la final",
    "sportsHub.paralympicOnly": "Solo paralímpicos",
    "sportsHub.clearFilters": "Limpiar filtros",
    "sportsHub.count.one": "{shown} de {total} deporte",
    "sportsHub.count.other": "{shown} de {total} deportes",
    "sportsHub.manualsCount.one": "{shown} de {total} manual",
    "sportsHub.manualsCount.other": "{shown} de {total} manuales",
    "sportsHub.meta.individual": "Individual",
    "sportsHub.meta.team": "Conjunto",
    "sportsHub.meta.paralympic": "Paralímpico",
    "sportsHub.amendments": "Modificaciones",
    "sportsHub.manual": "Manual",
    "sportsHub.schedule": "Programación",
    "sportsHub.ofSport": "de {sport}",
    "sportsHub.newTab": "se abre en una pestaña nueva",
    "sportsHub.manualKind": "Instructivo de competencia",
    "sportsHub.noManual": "Manual aún no publicado",
    "sportsHub.empty": "Aún no hay deportes publicados.",
    "sportsHub.emptyManuals": "Aún no hay manuales publicados.",
    "sportsHub.pdf": "(PDF)",
  },
  en: {
    "nav.home": "Home",
    "nav.news": "News",
    "nav.calendar": "Schedule",
    "nav.results": "Results",
    "nav.medals": "Medals",
    "nav.about": "About",

    "action.readMore": "Read more",
    "action.seeAll": "See all",
    "action.back": "Back",
    "action.retry": "Retry",

    "state.empty": "There is no content to show yet.",
    "state.emptyFiltered": "No results for the selected filters.",
    "state.loading": "Loading…",
    "state.error": "We could not load this section.",

    "error.notFoundTitle": "Page not found",
    "error.notFoundBody": "The page you are looking for does not exist.",

    "footer.rights": "All rights reserved.",

    // ── Site chrome ─────────────────────────────────────────────────────────
    "header.govCo": "GOV.CO, the Colombian State portal",
    "header.home": "{site} — go to the home page",
    "header.switchToEn": "View this site in English",
    "header.switchToEs": "View this site in Spanish",
    "header.nav": "Main navigation",
    "header.navMobile": "Main navigation (mobile)",
    "header.menuOpen": "Open the menu",
    "header.menuClose": "Close the menu",

    "footer.logo": "Colombian Olympic Committee",
    "footer.social": "{network} (opens in a new tab)",
    "footer.copyright":
      "© {year} Colombian Olympic Committee. All rights reserved.",

    "breadcrumb.home": "Home",

    // ── Accessibility bar ───────────────────────────────────────────────────
    "a11y.tools": "Accessibility tools",
    "a11y.contrastOn": "Turn on high contrast",
    "a11y.contrastOff": "Turn off high contrast",
    "a11y.textSmaller": "Decrease the text size",
    "a11y.textLarger": "Increase the text size",
    "a11y.textSize": "Text size: {percent}%",
    "a11y.hide": "Hide the accessibility tools",
    "a11y.show": "Show the accessibility tools",

    // ── Carousel ────────────────────────────────────────────────────────────
    "carousel.previous": "Previous",
    "carousel.next": "Next",
    "carousel.slide": "{index} of {total}",
    "carousel.goTo": "Go to position {index} of {total}",

    // ── Home ────────────────────────────────────────────────────────────────
    "home.cover": "Cover",
    "home.mascot": "Naki, the Games mascot",
    "home.access.title": "Main sections",
    "home.access.body": "Find the key information and tools for the Games here.",
    "home.news.title": "News",
    "home.news.body": "Follow what happens throughout the Games in our stories.",
    "home.news.cta": "Discover more news",
    "home.news.empty": "No news has been published yet.",
    "home.gallery.title": "Media gallery",
    "home.gallery.body": "Explore the images from the competitions.",
    "home.gallery.cta": "See more photos",
    "home.gallery.empty": "No images have been published yet.",

    // ── Gallery ─────────────────────────────────────────────────────────────
    "gallery.title": "Photo gallery",
    "gallery.albums": "Gallery albums",
    "gallery.allAlbums": "General",
    "gallery.empty": "No photos have been published yet.",
    "gallery.emptyAlbum": "This album has no photos yet.",
    "gallery.enlarge": "Enlarge: {title}",

    // ── Documents ───────────────────────────────────────────────────────────
    "documents.view": "View",
    "documents.open": "View {title} (opens in a new tab)",

    // ── Unpublished sections ────────────────────────────────────────────────
    "comingSoon.label": "Coming soon",

    // ── Shared actions and states ───────────────────────────────────────────
    "action.goHome": "Go to the home page",
    "action.clearSearch": "Clear search",
    "error.somethingWrong": "Something went wrong",
    "breadcrumb.label": "Breadcrumb",
    "pagination.label": "Pagination",
    "pagination.page": "Page",

    // ── News ────────────────────────────────────────────────────────────────
    "news.subtitle": "Keep up with how the Games unfold.",
    "news.sortByDate": "Sort by date",
    "news.filterByAuthor": "Filter by author",
    "news.filterByCategory": "Filter by category",
    "news.category": "Category",

    // ── Athletes ────────────────────────────────────────────────────────────
    "athletes.title": "Athlete list",
    "athletes.searchByName": "Search by name",
    "athletes.filterBySex": "Filter by sex",
    "athletes.filterByRegion": "Filter by department",
    "athletes.filterBySport": "Filter by sport",
    "athletes.empty": "No athletes match this search.",
    "athletes.name": "Name",
    "athletes.sex": "Sex",
    "athletes.region": "Department",
    "athletes.sport": "Sport",

    // ── Documents ───────────────────────────────────────────────────────────
    "documents.types": "Document types",

    // ── Gallery ─────────────────────────────────────────────────────────────
    "gallery.viewer": "Gallery viewer",

    // ── Support ─────────────────────────────────────────────────────────────
    "support.welcome": "Welcome to the support form",
    "support.sections": "Support sections",
    "support.procedures": "Technical support procedures",
    "support.intro":
      "If you run into any trouble accessing the platform or need technical assistance, please get in touch through the form provided. Our support team is available Monday to Saturday, from 8:00 a.m. to 5:00 p.m.",
    "support.tutorials":
      "Remember that our video tutorials include walkthroughs to help you through the process.",
    "support.tutorialsLink": "Watch them here",
    "support.requiredNote":
      "Please fill in every required field (*) in the form so that we can give you prompt and effective assistance.",
    "support.personalData": "Your personal details",
    "support.requestsEmpty": "Request tracking will be available soon.",
    "support.faqTitle": "Frequently asked questions",
    "support.faqBody":
      "Here you will find answers to the most common questions about registration, participation and how the Games run.",
    "support.faqSearch": "Search the frequently asked questions",
    "support.faqSearchPlaceholder": "Search by keyword",
    "support.directoryTitle":
      "Directory of the XXIII National Games and VII Paranational Games",
    "support.directoryAlt":
      "Contact directory for the Games, with the phone numbers and email addresses of each department",

    // ── Support form ────────────────────────────────────────────────────────
    "form.requestType": "Request type",
    "form.requestTypePlaceholder": "Select a request type",
    "form.email": "Email address",
    "form.phone": "Contact phone number",
    "form.institution": "Name of the institution",
    "form.institutionPlaceholder": "Enter the name of the institution",
    "form.daneCode": "DANE code of the institution",
    "form.daneCodePlaceholder": "Enter the DANE code",
    "form.help": "How can we help you?",
    "form.helpPlaceholder": "Tell us what happened in as much detail as you can",
    "form.terms": "I accept the terms and conditions",
    "form.privacy": "I accept the privacy policy",

    // ── Navigation (data from `navigation.ts` and `footerNavigation.ts`) ────
    "nav.games": "The Games",
    "nav.scheduleResults": "Schedule and results",
    "nav.enrollmentSchedule": "Enrollment schedule",
    "nav.sports": "Sports",
    "nav.gamesHistory": "History of the games",
    "nav.healthManuals": "Health manuals",
    "nav.sportsManuals": "Competition manuals and guidelines",
    "nav.resolutionsBulletins": "Resolutions and technical bulletins",
    "nav.athletes": "Athletes",
    "nav.support": "Technical support",
    "nav.directory": "Directory",
    "nav.pqrs": "Requests and complaints",
    "nav.login": "Log in here",

    "footer.col.committee": "Committee",
    "footer.col.olympism": "Olympism",
    "footer.col.programmes": "Programmes",
    "footer.col.social": "Social",
    "footer.committee.general": "General information",
    "footer.committee.history": "History of the COC",
    "footer.committee.president": "President",
    "footer.committee.federations": "Federations",
    "footer.committee.cycle": "Olympic cycle",
    "footer.olympism.education": "Education in Olympic values",
    "footer.olympism.academy": "Colombian Olympic Academy",
    "footer.olympism.coubertin": "Pierre de Coubertin Committee",
    "footer.programmes.athletes": "Athletes",
    "footer.programmes.equity": "Gender equity in sport",
    "footer.programmes.sustainability": "Sustainability and legacy",
    "footer.programmes.values": "Promotion of Olympic values",

    // ── Main sections (data from `config/access.ts`) ────────────────────────
    "access.history": "History of the Games",
    "access.history.short": "History",
    "access.rules": "Regulations",
    "access.rules.short": "Regulations",
    "access.bulletins": "Resolutions",
    "access.bulletins.short": "Resolutions",
    "access.forms": "Permission forms",
    "access.forms.short": "Forms",
    "access.conduct": "Code of conduct",
    "access.conduct.short": "Conduct",
    "access.schedule": "Schedule",
    "access.schedule.short": "Schedule",

    // ── Page titles (browser tab) ──────────────────────────────────────────
    "page.news": "News",
    "page.history": "History of the games",
    "page.athletes": "Athletes",
    "page.results": "Results",
    "page.gallery": "Photo gallery",
    "page.bulletins": "Resolutions",
    "page.sportsManuals": "Competition manuals and guidelines",
    "page.healthManuals": "Health manuals",
    "page.support": "Technical support",
    "page.comingSoon": "Coming soon",
    "page.comingSoonSection": "{section} — Coming soon",
    "page.tutorials": "Video tutorials",
    "page.schedule": "Enrollment schedule",

    // ── Schedule ────────────────────────────────────────────────────────────
    "schedule.title": "Sports programme",
    "schedule.subtitle":
      "XVIII National Games and XV Para National Games",
    "schedule.host": "Córdoba - Sucre 2027",
    "schedule.legend": "Registration deadline",
    "schedule.table.caption": "Registration deadline calendar by stage",
    "schedule.table.region": "Registration deadline calendar (scrollable)",
    "schedule.table.number": "No.",
    "schedule.table.status": "Registration stage",
    "schedule.row.intent": "Intention to participate",
    "schedule.row.numeric": "Numeric registration",
    "schedule.row.national": "National Games",
    "schedule.row.paraNational": "Para National Games",
    "schedule.group.longList": "Long list",
    "schedule.group.nominal": "Nominal registration",
    "schedule.month.aug": "Aug",
    "schedule.month.mar": "Mar",
    "schedule.month.may": "May",
    "schedule.month.jun": "Jun",
    "schedule.month.sep": "Sep",
    "schedule.month.oct": "Oct",
    "schedule.filters": "Sports programme filters",
    "schedule.searchSport": "Search by sport name",
    "schedule.filterBySport": "Filter by sport",
    "schedule.sport": "Select sport",
    "schedule.filterByCategory": "Filter by category",
    "schedule.category": "Select category",
    "schedule.filterByDate": "Filter by date",
    "schedule.date": "Pick a date",

    // ── Competencia: estados y pestañas de día ──────────────────────────────
    "competition.status.scheduled": "Scheduled",
    "competition.status.live": "Live",
    "competition.status.finished": "Finished",
    "competition.days": "Final days",
    "competition.day": "Day {day}",
    "competition.today": "Today",
    "competition.sessions.one": "{count} session",
    "competition.sessions.other": "{count} sessions",
    "competition.venue": "Venue",
    "competition.filters": "Competition filters",
    "competition.filterSport": "Filter by sport",
    "competition.allSports": "All sports",
    "competition.filterDelegation": "Filter by delegation",
    "competition.allDelegations": "All delegations",
    "competition.filterStatus": "Filter by status",
    "competition.allStatuses": "All statuses",
    "competition.clear": "Clear",
    "competition.events.one": "{count} event",
    "competition.events.other": "{count} events",
    "competition.expandHint": "Pick a day to see the sports in competition.",
    "competition.noEvents": "no events",
    "competition.daysSticky": "Change day",
    "competition.prevDays": "Previous days",
    "competition.nextDays": "Next days",
    "competition.filtersTitle": "Filters",
    "competition.activeFilters.one": "{count} active",
    "competition.activeFilters.other": "{count} active",
    "competition.clearFilters": "Clear filters",
    "competition.medal.gold": "{count} gold",
    "competition.medal.silver": "{count} silver",
    "competition.medal.bronze": "{count} bronze",
    "competition.medalName.gold": "Gold",
    "competition.medalName.silver": "Silver",
    "competition.medalName.bronze": "Bronze",
    "competition.position": "Place {position}",
    "competition.activities.one": "{count} activity",
    "competition.activities.other": "{count} activities",
    "competition.finished.one": "{count} finished",
    "competition.finished.other": "{count} finished",
    "competition.sportsCount.one": "{count} sport",
    "competition.sportsCount.other": "{count} sports",
    "competition.expandAll": "Expand all",
    "competition.collapseAll": "Collapse all",
    "competition.label.sport": "Sport",
    "competition.label.event": "Event",
    "competition.label.gender": "Gender",
    "competition.label.round": "Round",
    "competition.label.delegation": "Delegation",
    "competition.label.status": "Status",
    "competition.filterEvent": "Filter by event",
    "competition.allEvents": "All events",
    "competition.filterGender": "Filter by gender",
    "competition.allGenders": "All",
    "competition.filterRound": "Filter by round",
    "competition.allRounds": "All rounds",
    "competition.gender.femenino": "Women",
    "competition.gender.masculino": "Men",
    "sports.progress": "{done} of {total} finished",
    "results.eyebrow": "Results by day",
    "calendar.eyebrow": "Schedule and results",
    "calendar.title": "Schedule and results",
    "calendar.empty": "No activities scheduled for this day yet.",
    "sports.eyebrow": "Sports",
    "sports.title": "Sports of the final",
    "sports.subtitle": "Pick a sport to see its events, day by day.",
    "sports.individual": "Individual",
    "sports.team": "Team",
    "sports.paralympic": "Paralympic",
    "sports.noEvents": "No events scheduled for this sport yet.",
    "sports.all": "All sports",
    "event.viewFull": "View the full event",
    "event.pending": "The result is published when it ends.",
    "event.registered": "Registered",
    "event.podium": "Podium",
    "event.rounds": "Rounds",
    "results.emptyFiltered": "No results for the selected filters.",
    "results.title": "Results",
    "results.subtitle": "The latest from the final, day by day.",
    "results.leads": "{name} leads",
    "results.gold": "Gold: {name}",
    "results.empty": "No results for this day yet.",

    // ── Form: name and submit ──────────────────────────────────────────────
    "form.firstName": "First names",
    "form.firstNamePlaceholder": "Enter your first names",
    "form.lastName": "Surnames",
    "form.lastNamePlaceholder": "Enter your surnames",
    "form.submit": "Send",
    "form.submitting": "Sending…",

    // ── Support request types ───────────────────────────────────────────────
    "support.type.access": "Trouble accessing the platform",
    "support.type.registration": "Registration and sign-up",
    "support.type.accreditation": "Accreditations",
    "support.type.results": "Results and scores",
    "support.type.other": "Other",
    "support.section.technical": "Technical support",
    "support.tab.create": "Create a request",
    "support.tab.check": "Track a request",
    "support.faqEmpty": "No questions have been published yet.",
    "support.faqNoMatch": "No question matches this search.",

    // ── Search and filters ─────────────────────────────────────────────────
    "search.placeholder": "Search...",
    "news.search": "Search news",
    "news.date": "Date",
    "news.author": "Author",
    "athletes.search": "Search athletes",
    "documents.search": "Search documents",

    // ── Documents: page headings ───────────────────────────────────────────
    "documents.bulletins.title": "Resolutions",
    "documents.bulletins.body":
      "Resolutions governing the XXIII National Games and VII Para National Games 2027.",
    "documents.bulletins.crumb": "Resolutions",
    "documents.sportsManuals.title": "Competition manuals and guidelines",
    "documents.sportsManuals.body":
      "Competition guidelines for each sport of the XXIII National Games and VII Para National Games 2027.",
    "documents.sportsManuals.crumb": "Competition manuals and guidelines",
    "documents.healthManuals.title": "Health manuals",
    "documents.healthManuals.body":
      "Health documents and protocols for the XXIII National Games and VII Para National Games 2027.",
    "documents.healthManuals.crumb": "Health manuals",

    // ── Assorted chrome ────────────────────────────────────────────────────
    "home.title": "National and Paranational Games",
    "access.aside": "Featured sections",
    "action.close": "Close",
    "news.newest": "Newest first",
    "news.oldest": "Oldest first",
    "documents.all": "All",
    "documents.sport.individual": "Individual sports",
    "documents.sport.team": "Team sports",
    "documents.sport.para": "Para sports",
    "documents.sport.other": "Other",
    "sportsHub.title": "Sports and manuals",
    "sportsHub.body":
      "Every sport in the Games with its competition manual and, if it competes in the final, its schedule.",
    "sportsHub.view": "View",
    "sportsHub.view.sports": "Sports",
    "sportsHub.view.manuals": "Manuals",
    "sportsHub.filters": "Sport filters",
    "sportsHub.filtersTitle": "Filter sports",
    "sportsHub.activeFilters.one": "{count} active",
    "sportsHub.activeFilters.other": "{count} active",
    "sportsHub.label.search": "Search",
    "sportsHub.search": "Search sport",
    "sportsHub.label.kind": "Sport type",
    "sportsHub.kind.all": "All",
    "sportsHub.kind.individual": "Individual",
    "sportsHub.kind.team": "Team",
    "sportsHub.label.show": "Show",
    "sportsHub.withSchedule": "With schedule in the final",
    "sportsHub.paralympicOnly": "Paralympic only",
    "sportsHub.clearFilters": "Clear filters",
    "sportsHub.count.one": "{shown} of {total} sport",
    "sportsHub.count.other": "{shown} of {total} sports",
    "sportsHub.manualsCount.one": "{shown} of {total} manual",
    "sportsHub.manualsCount.other": "{shown} of {total} manuals",
    "sportsHub.meta.individual": "Individual",
    "sportsHub.meta.team": "Team",
    "sportsHub.meta.paralympic": "Paralympic",
    "sportsHub.amendments": "Amendments",
    "sportsHub.manual": "Manual",
    "sportsHub.schedule": "Schedule",
    "sportsHub.ofSport": "for {sport}",
    "sportsHub.newTab": "opens in a new tab",
    "sportsHub.manualKind": "Competition guidelines",
    "sportsHub.noManual": "Manual not yet published",
    "sportsHub.empty": "No sports published yet.",
    "sportsHub.emptyManuals": "No manuals published yet.",
    "sportsHub.pdf": "(PDF)",
  },
} as const;

export type TranslationKey = keyof (typeof dictionaries)["es"];

/** Valores a sustituir en los huecos `{nombre}` de un texto. */
type Values = Record<string, string | number>;

/**
 * Sustituye los huecos `{nombre}` por sus valores.
 *
 * Los textos con datos dentro se guardan enteros y con hueco —"{count} de
 * {total}"— en vez de partirse en trozos que el call site concatena: el orden de
 * las palabras cambia entre idiomas, y una frase troceada no se puede traducir sin
 * rehacer el código que la monta.
 *
 * Un hueco sin valor se queda tal cual, visible. Es a propósito: así el que falta se
 * ve al primer repaso en vez de desaparecer en un texto que parece correcto.
 */
const interpolate = (text: string, values?: Values) =>
  values
    ? text.replace(/\{(\w+)\}/g, (hole, name: string) =>
        name in values ? String(values[name]) : hole,
      )
    : text;

/**
 * Devuelve la función de traducción de un locale. Server-safe: no usa contexto
 * de React, así que funciona igual en Server y Client Components.
 */
export const getTranslations = (locale: Locale = DEFAULT_LOCALE) => {
  const dictionary = dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];

  // Sin traducción se devuelve la clave, no una cadena vacía: un hueco en blanco
  // pasa desapercibido y una clave a la vista se corrige el mismo día.
  return (key: TranslationKey, values?: Values): string =>
    interpolate(dictionary[key] ?? key, values);
};


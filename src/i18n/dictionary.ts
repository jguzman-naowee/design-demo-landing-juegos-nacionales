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
    "nav.results": "Resultados deportivos",
    "nav.medals": "Medallero",
    "nav.athletes": "Deportistas",
    // ── Deportistas (datos de prueba por ahora) ─────────────────────────────
    "athletes.panel.label": "Filtros de deportistas",
    "athletes.panel.viewing": "Viendo",
    "athletes.panel.copy": "Copiar enlace",
    "athletes.panel.copied": "Enlace copiado",
    "athletes.panel.youAreViewing": "Estás viendo:",
    "athletes.panel.toggle": "Ubicaciones y filtros",
    "athletes.profile.view": "Ver perfil",
    "athletes.profile.viewOf": "Ver perfil de {name}",
    "athletes.profile.column": "Perfil",
    "athletes.profile.back": "Volver a deportistas",
    "athletes.profile.kicker": "Deportista",
    "athletes.profile.phase": "Fase",
    "athletes.profile.phaseName": "Final nacional",
    "athletes.profile.col.phase": "Fase",
    "athletes.profile.col.status": "Estado",
    "athletes.profile.status.finished": "Terminada",
    "athletes.profile.provisional": "provisional",
    "athletes.profile.when": "Cuándo",
    "athletes.profile.venue": "Escenario",
    "athletes.profile.medal": "Medalla",
    "athletes.profile.crumb": "Ficha",
    "athletes.profile.viewing": "Ficha del deportista",
    "athletes.crumb": "Deportistas",
    "athletes.title": "Deportistas",
    "athletes.body": "Consulta a los deportistas inscritos en los Juegos.",
    "athletes.heading": "Deportistas inscritos",
    "athletes.countSuffix": "deportistas",
    "athletes.countSuffix.one": "deportista",
    "athletes.search": "Buscar deportista, deporte o delegación",
    "athletes.filter.clear": "Quitar el filtro de {filter}",
    "athletes.filter.clearAll": "Limpiar filtros",
    "athletes.showing": "Mostrando {from}–{to} de {total} deportistas",
    "athletes.showingNone": "Ningún deportista",
    "athletes.search.hint":
      "Escribe para buscar un deportista, deporte o delegación en este evento.",
    "athletes.filter.sport": "Deporte",
    "athletes.filter.sportPlaceholder": "Elegir deporte…",
    "athletes.filter.delegation": "Delegación",
    "athletes.filter.delegationPlaceholder": "Elegir delegación…",
    "athletes.filter.sex": "Sexo",
    "athletes.filter.search": "Búsqueda",
    "athletes.sex.all": "Todos",
    "athletes.sex.hombre": "Hombre",
    "athletes.sex.mujer": "Mujer",
    "athletes.sex.mixto": "Mixto",
    "athletes.col.name": "Nombre",
    "athletes.col.sex": "Sexo",
    "athletes.col.delegation": "Delegación",
    "athletes.col.sport": "Deporte",
    "athletes.col.event": "Prueba",
    // ── Final nacional: medallero, escenarios, delegación y deportista ──────
    "nav.stages": "Escenarios",
    "final.status.live": "En juego",
    "final.status.scheduled": "Programada",
    "stages.addressPending": "Dirección por confirmar",
    "stages.accessibility": "Accesibilidad",
    "stages.directionsPending": "«Cómo llegar» estará disponible pronto.",
    "athlete.classification": "Clase funcional",
    "final.day": "Día {day}",
    "final.position": "Puesto {n}",
    "final.versus": "{own} – {other} frente a {rival}",
    "athletes.team.standings": "Tabla de posiciones",
    "athletes.team.matches": "Partidos",
    "athletes.team.team": "Equipo",
    "athletes.team.played": "PJ",
    "athletes.team.played.full": "Partidos jugados",
    "athletes.team.won": "G",
    "athletes.team.won.full": "Ganados",
    "athletes.team.lost": "P",
    "athletes.team.lost.full": "Perdidos",
    "athletes.team.scoreFor": "PF",
    "athletes.team.scoreFor.full": "Puntos a favor",
    "athletes.team.scoreAgainst": "PC",
    "athletes.team.scoreAgainst.full": "Puntos en contra",
    "athletes.team.diff": "Dif",
    "athletes.team.diff.full": "Diferencia",
    "athletes.team.record": "{won} ganados · {lost} perdidos",
    "athletes.team.versus": "vs",
    "athletes.team.rivalPending": "Rival por definir",
    "medals.crumb": "Medallero",
    "medals.title": "Medallería 2027",
    "medals.search": "Buscar por delegación",
    "medals.phase": "Final nacional",
    "medals.status.live": "En curso",
    "medals.status.done": "Finalizada",
    "medals.podium": "Podio por delegaciones",
    "medals.summary": "Resumen total de medallas",
    "medals.totalCount": "{n} en total",
    "medals.count": "medallas",
    "medals.countOne": "medalla",
    "medals.totalSuffix": "en total",
    "medals.expandAll": "Expandir todo",
    "medals.collapseAll": "Contraer todo",
    "medals.expandRow": "Ver las medallas de {name} por deporte",
    "medals.bySport": "Medallas por deporte",
    "medals.noBreakdown": "Todavía no tiene medallas.",

    "medals.body": "Las delegaciones con más medallas en la final.",
    "medals.table": "Medallero por delegación",
    "medals.tableFor": "Medallero de {sport}",
    "medals.filter.sport": "Deporte",
    "medals.filter.allSports": "Todos los deportes",
    "medals.sortNote":
      "Se ordena por medallas de oro; ante empate, por plata y luego por bronce.",
    "medals.noneYet": "Las medallas aparecen al terminar las primeras pruebas.",
    "medals.noneYetSport": "Aún no hay medallas en este deporte.",
    "medals.col.rank": "Puesto",
    "medals.col.delegation": "Delegación",
    "medals.col.total": "Total",
    "medals.type.gold": "Oro",
    "medals.type.silver": "Plata",
    "medals.type.bronze": "Bronce",
    "stages.crumb": "Escenarios",
    "stages.title": "Escenarios",
    "stages.body": "Dónde se juega cada deporte en la final.",
    "stages.empty": "Los escenarios se publican pronto.",
    "stages.locality": "Localidad de {locality}",
    "stages.sports": "Deportes",
    "stages.sportsMore": "Ver {n} más",
    "stages.sportsIn": "Deportes en {name}",
    "stages.sportsDialogBody":
      "Estos son los deportes que se juegan en este escenario.",
    "stages.sportsIndividual": "Deportes individuales",
    "stages.sportsTeam": "Deportes de conjunto",
    "stages.sportsLess": "Ver menos",
    "stages.directions": "Cómo llegar",
    "delegation.summary": "{athletes} deportistas · {sports} deportes",
    "delegation.tabs": "Información de la delegación",
    "delegation.tab.deportistas": "Deportistas",
    "delegation.tab.resultados": "Resultados",
    "delegation.tab.deportes": "Deportes",
    "delegation.athletesEmpty":
      "Esta delegación aún no tiene deportistas inscritos.",
    "delegation.resultsEmpty": "Aún no hay resultados.",
    "delegation.sportsEmpty":
      "Esta delegación aún no tiene deportes confirmados.",
    "delegation.athletesCount": "{n} deportistas",
    "delegation.athletesCount.one": "{n} deportista",
    "athlete.medals": "Medallas",
    "athlete.events": "Sus pruebas",
    "athlete.eventsEmpty": "Aún no hay resultados para este deportista.",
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
    "support.directoryEmpty":
      "El directorio de contacto aún no está publicado.",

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
    "form.helpPlaceholder":
      "Cuéntanos qué ocurrió con el mayor detalle posible",
    "form.terms": "Acepto los términos y condiciones",
    "form.privacy": "Acepto la política de privacidad",

    // ── Navegación (datos de `navigation.ts` y `footerNavigation.ts`) ───────
    "nav.games": "Los Juegos",
    "nav.gamesHistory": "Historia de los juegos",
    "nav.venues": "Sedes y escenarios",
    "page.venues": "Sedes y escenarios",
    "venues.crumb": "Sedes y escenarios",
    "venues.pageTitle": "Sedes y escenarios",
    "venues.stagesIn": "Escenarios en {place}",
    "venues.prev": "Sede anterior",
    "venues.next": "Sede siguiente",
    "venues.counter": "Sede {n} de {total}",
    "venues.carousel": "Sedes de los Juegos",
    "venues.show": "Ver {place}",
    "venues.stagesCount": "{n} escenarios",
    "venues.stagesCountOne": "1 escenario",
    "venues.stagesSoon": "Los escenarios de {place} se publican pronto.",
    "venues.body":
      "Las ciudades que reciben las competencias de los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027, y los escenarios donde se juega cada deporte.",
    "nav.delegations": "Delegaciones",
    "page.delegations": "Delegaciones",
    "delegations.crumb": "Delegaciones",
    "delegations.body":
      "Los departamentos y organismos que compiten en los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027.",
    "delegations.countLabel": "Delegaciones participantes",
    "place.openMap": "Ver {place} en el mapa (se abre en una pestaña nueva)",
    "nav.mascot": "Conoce a la mascota",
    // Rótulo nuevo de `/boletines`. La clave `nav.resolutionsBulletins` se
    // retira: el visual del header no conserva aquel nombre.
    "nav.documentation": "Documentación",
    "nav.sports": "Deportes",
    "nav.sportsAndManuals": "Deportes y manuales",
    // Rótulo del apartado que agrupa Directorio y Soporte técnico (HU-CO-02).
    // `nav.support` sigue existiendo: ahora nombra solo a la sección de dentro.
    "nav.contact": "Contacto",
    "nav.support": "Soporte técnico con plataforma",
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
    "access.bulletins": "Documentación",
    "access.bulletins.short": "Documentación",
    "access.forms": "Formularios de permisos",
    "access.forms.short": "Formularios",
    "access.conduct": "Manual de convivencia",
    "access.conduct.short": "Convivencia",
    "access.schedule": "Calendario",
    "access.schedule.short": "Calendario",
    "access.sportsManuals": "Deportes y manuales",
    // La versión corta cabe en los 216px del lateral; la larga no.
    "access.sportsManuals.short": "Deportes",

    // ── Títulos de página (pestaña del navegador) ──────────────────────────
    "page.news": "Noticias",
    "page.history": "Historia de los juegos",
    "page.mascot": "Conoce a la mascota",
    "page.gallery": "Galería de fotos",
    "page.bulletins": "Documentación",
    "page.sportsManuals": "Deportes y manuales",
    "page.support": "Soporte técnico",
    "page.comingSoon": "Próximamente",
    "page.comingSoonSection": "{section} — Próximamente",
    "page.tutorials": "Videotutoriales",
    "page.schedule": "Calendario",

    // ── Cronograma ──────────────────────────────────────────────────────────
    "schedule.title": "Calendario",
    // La numeración es la del diseño. El resto del sitio dice XXIII y VII, así
    // que si esto se queda hay que cuadrar los dos.
    "schedule.subtitle":
      "XVIII Juegos Deportivos Nacionales y XV Juegos Paranacionales",
    "schedule.host": "Córdoba - Sucre 2027",
    "schedule.legend": "Cierre de inscripciones",
    // El calendario es una imagen, así que el `alt` carga con todo lo que dice:
    // sin él, quien no ve la imagen se queda sin las fechas.
    "schedule.calendarAlt":
      "Calendario de cierre de inscripciones. Intención de participación: 30 de agosto de 2025. Inscripción numérica: 30 de marzo de 2027. Lista larga, Nacionales: 30 de mayo de 2027. Lista larga, Paranacionales: 30 de junio de 2027. Inscripción nominal, Nacionales: 30 de septiembre de 2027. Inscripción nominal, Paranacionales: 30 de octubre de 2027.",
    "schedule.filters": "Filtros del programa deportivo",
    "schedule.searchSport": "Buscar por nombre del deporte",
    "schedule.filterBySport": "Filtrar por deporte",
    "schedule.sport": "Seleccionar deporte",
    "schedule.filterByCategory": "Filtrar por categoría",
    "schedule.category": "Seleccionar categoría",
    "schedule.filterByDate": "Filtrar por fecha",
    "schedule.date": "Selecciona una fecha",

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
    "documents.search": "Buscar documentos",

    // ── Documentos: encabezados de página ──────────────────────────────────
    // La sección pasó a llamarse Resoluciones (diseño, 2026-08-11) porque es lo
    // que lista: las resoluciones que reglamentan los Juegos, no boletines. Las
    // claves y la ruta `/boletines` se quedan como están; renombrarlas es un
    // cambio aparte y la ruta pediría además un redirect.
    "documents.bulletins.title": "Documentación",
    "documents.bulletins.body":
      "Resoluciones que reglamentan los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027.",
    "documents.bulletins.crumb": "Documentación",
    "documents.sportsManuals.title": "Deportes y manuales",
    "documents.sportsManuals.body":
      "Instructivos de competencia para cada deporte en los XXIII Juegos Deportivos Nacionales y VII Juegos Paranacionales 2027.",
    "documents.sportsManuals.crumb": "Deportes y manuales",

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
    "sports.view": "Vista de la página",
    "sports.view.sports": "Deportes",
    "sports.view.manuals": "Manuales",
    "sports.tab.individual": "Individuales",
    "sports.tab.team": "Conjunto",
    "sports.search": "Buscar deporte",
    "sports.count": "{shown} de {total} deportes",
    "sports.manual": "Ver manual",
    "sports.manualOf": "Ver el manual de {sport}",
    "sports.viewPdf": "Ver PDF",
    "sports.manualKind": "Instructivo de competencia",
  },
  en: {
    "nav.home": "Home",
    "nav.news": "News",
    "nav.calendar": "Schedule",
    "nav.results": "Sports results",
    "nav.medals": "Medals",
    "nav.athletes": "Athletes",
    // ── Athletes (sample data for now) ─────────────────────────────
    "athletes.panel.label": "Athlete filters",
    "athletes.panel.viewing": "Viewing",
    "athletes.panel.copy": "Copy link",
    "athletes.panel.copied": "Link copied",
    "athletes.panel.youAreViewing": "You are viewing:",
    "athletes.panel.toggle": "Locations and filters",
    "athletes.profile.view": "View profile",
    "athletes.profile.viewOf": "View profile of {name}",
    "athletes.profile.column": "Profile",
    "athletes.profile.back": "Back to athletes",
    "athletes.profile.kicker": "Athlete",
    "athletes.profile.phase": "Phase",
    "athletes.profile.phaseName": "National final",
    "athletes.profile.col.phase": "Phase",
    "athletes.profile.col.status": "Status",
    "athletes.profile.status.finished": "Finished",
    "athletes.profile.provisional": "provisional",
    "athletes.profile.when": "When",
    "athletes.profile.venue": "Venue",
    "athletes.profile.medal": "Medal",
    "athletes.profile.crumb": "Profile",
    "athletes.profile.viewing": "Athlete profile",
    "athletes.crumb": "Athletes",
    "athletes.title": "Athletes",
    "athletes.body": "Browse the athletes registered in the Games.",
    "athletes.heading": "Registered athletes",
    "athletes.countSuffix": "athletes",
    "athletes.countSuffix.one": "athlete",
    "athletes.search": "Search athlete, sport or delegation",
    "athletes.filter.clear": "Clear the {filter} filter",
    "athletes.filter.clearAll": "Clear filters",
    "athletes.showing": "Showing {from}–{to} of {total} athletes",
    "athletes.showingNone": "No athletes",
    "athletes.search.hint":
      "Type to search for an athlete, sport or delegation in this event.",
    "athletes.filter.sport": "Sport",
    "athletes.filter.sportPlaceholder": "Choose sport…",
    "athletes.filter.delegation": "Delegation",
    "athletes.filter.delegationPlaceholder": "Choose delegation…",
    "athletes.filter.sex": "Sex",
    "athletes.filter.search": "Search",
    "athletes.sex.all": "All",
    "athletes.sex.hombre": "Male",
    "athletes.sex.mujer": "Female",
    "athletes.sex.mixto": "Mixed",
    "athletes.col.name": "Name",
    "athletes.col.sex": "Sex",
    "athletes.col.delegation": "Delegation",
    "athletes.col.sport": "Sport",
    "athletes.col.event": "Event",
    // ── National final: medal table, venues, delegation and athlete ─────────
    "nav.stages": "Venues",
    "final.status.live": "Live",
    "final.status.scheduled": "Scheduled",
    "stages.addressPending": "Address to be confirmed",
    "stages.accessibility": "Accessibility",
    "stages.directionsPending": "Directions will be available soon.",
    "athlete.classification": "Functional class",
    "final.day": "Day {day}",
    "final.position": "Place {n}",
    "final.versus": "{own} – {other} vs {rival}",
    "athletes.team.standings": "Standings",
    "athletes.team.matches": "Matches",
    "athletes.team.team": "Team",
    "athletes.team.played": "P",
    "athletes.team.played.full": "Played",
    "athletes.team.won": "W",
    "athletes.team.won.full": "Won",
    "athletes.team.lost": "L",
    "athletes.team.lost.full": "Lost",
    "athletes.team.scoreFor": "PF",
    "athletes.team.scoreFor.full": "Points for",
    "athletes.team.scoreAgainst": "PA",
    "athletes.team.scoreAgainst.full": "Points against",
    "athletes.team.diff": "Diff",
    "athletes.team.diff.full": "Difference",
    "athletes.team.record": "{won} won · {lost} lost",
    "athletes.team.versus": "vs",
    "athletes.team.rivalPending": "Opponent to be decided",
    "medals.crumb": "Medal table",
    "medals.title": "Medal table 2027",
    "medals.search": "Search by delegation",
    "medals.phase": "National final",
    "medals.status.live": "In progress",
    "medals.status.done": "Finished",
    "medals.podium": "Podium by delegation",
    "medals.summary": "Total medal summary",
    "medals.totalCount": "{n} in total",
    "medals.count": "medals",
    "medals.countOne": "medal",
    "medals.totalSuffix": "in total",
    "medals.expandAll": "Expand all",
    "medals.collapseAll": "Collapse all",
    "medals.expandRow": "See {name}'s medals by sport",
    "medals.bySport": "Medals by sport",
    "medals.noBreakdown": "No medals yet.",

    "medals.body": "The delegations with the most medals in the final.",
    "medals.table": "Medal table by delegation",
    "medals.tableFor": "{sport} medal table",
    "medals.filter.sport": "Sport",
    "medals.filter.allSports": "All sports",
    "medals.sortNote":
      "Sorted by gold medals; ties are broken by silver, then bronze.",
    "medals.noneYet": "Medals appear once the first events finish.",
    "medals.noneYetSport": "There are no medals in this sport yet.",
    "medals.col.rank": "Rank",
    "medals.col.delegation": "Delegation",
    "medals.col.total": "Total",
    "medals.type.gold": "Gold",
    "medals.type.silver": "Silver",
    "medals.type.bronze": "Bronze",
    "stages.crumb": "Venues",
    "stages.title": "Venues",
    "stages.body": "Where each sport is played in the final.",
    "stages.empty": "Venues will be published soon.",
    "stages.locality": "{locality} district",
    "stages.sports": "Sports",
    "stages.sportsMore": "See {n} more",
    "stages.sportsIn": "Sports at {name}",
    "stages.sportsDialogBody": "These are the sports played at this facility.",
    "stages.sportsIndividual": "Individual sports",
    "stages.sportsTeam": "Team sports",
    "stages.sportsLess": "See less",
    "stages.directions": "Get directions",
    "delegation.summary": "{athletes} athletes · {sports} sports",
    "delegation.tabs": "Delegation information",
    "delegation.tab.deportistas": "Athletes",
    "delegation.tab.resultados": "Results",
    "delegation.tab.deportes": "Sports",
    "delegation.athletesEmpty":
      "This delegation has no registered athletes yet.",
    "delegation.resultsEmpty": "There are no results yet.",
    "delegation.sportsEmpty": "This delegation has no confirmed sports yet.",
    "delegation.athletesCount": "{n} athletes",
    "delegation.athletesCount.one": "{n} athlete",
    "athlete.medals": "Medals",
    "athlete.events": "Events",
    "athlete.eventsEmpty": "There are no results for this athlete yet.",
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
    "home.access.body":
      "Find the key information and tools for the Games here.",
    "home.news.title": "News",
    "home.news.body":
      "Follow what happens throughout the Games in our stories.",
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
    "support.directoryEmpty":
      "The contact directory has not been published yet.",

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
    "form.helpPlaceholder":
      "Tell us what happened in as much detail as you can",
    "form.terms": "I accept the terms and conditions",
    "form.privacy": "I accept the privacy policy",

    // ── Navigation (data from `navigation.ts` and `footerNavigation.ts`) ────
    "nav.games": "The Games",
    "nav.gamesHistory": "History of the games",
    "nav.venues": "Venues and facilities",
    "page.venues": "Venues and facilities",
    "venues.crumb": "Venues and facilities",
    "venues.pageTitle": "Venues and facilities",
    "venues.stagesIn": "Facilities in {place}",
    "venues.prev": "Previous venue",
    "venues.next": "Next venue",
    "venues.counter": "Venue {n} of {total}",
    "venues.carousel": "Games venues",
    "venues.show": "Show {place}",
    "venues.stagesCount": "{n} facilities",
    "venues.stagesCountOne": "1 facility",
    "venues.stagesSoon": "The facilities in {place} will be published soon.",
    "venues.body":
      "The cities hosting the competitions of the XXIII National Games and VII Para National Games 2027, and the facilities where each sport is played.",
    "nav.delegations": "Delegations",
    "page.delegations": "Delegations",
    "delegations.crumb": "Delegations",
    "delegations.body":
      "The departments and organisations competing in the XXIII National Games and VII Para National Games 2027.",
    "delegations.countLabel": "Participating delegations",
    "place.openMap": "View {place} on the map (opens in a new tab)",
    "nav.mascot": "Meet the mascot",
    "nav.documentation": "Documentation",
    "nav.sports": "Sports",
    "nav.sportsAndManuals": "Sports and manuals",
    "nav.contact": "Contact",
    "nav.support": "Platform technical support",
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
    "access.bulletins": "Documentation",
    "access.bulletins.short": "Documentation",
    "access.forms": "Permission forms",
    "access.forms.short": "Forms",
    "access.conduct": "Code of conduct",
    "access.conduct.short": "Conduct",
    "access.schedule": "Schedule",
    "access.schedule.short": "Schedule",
    "access.sportsManuals": "Sports and manuals",
    "access.sportsManuals.short": "Sports",

    // ── Page titles (browser tab) ──────────────────────────────────────────
    "page.news": "News",
    "page.history": "History of the games",
    "page.mascot": "Meet the mascot",
    "page.gallery": "Photo gallery",
    "page.bulletins": "Documentation",
    "page.sportsManuals": "Sports and manuals",
    "page.support": "Technical support",
    "page.comingSoon": "Coming soon",
    "page.comingSoonSection": "{section} — Coming soon",
    "page.tutorials": "Video tutorials",
    "page.schedule": "Schedule",

    // ── Schedule ────────────────────────────────────────────────────────────
    "schedule.title": "Schedule",
    "schedule.subtitle": "XVIII National Games and XV Para National Games",
    "schedule.host": "Córdoba - Sucre 2027",
    "schedule.legend": "Registration deadline",
    "schedule.calendarAlt":
      "Registration deadline calendar. Intention to participate: 30 August 2025. Numeric registration: 30 March 2027. Long list, National Games: 30 May 2027. Long list, Para National Games: 30 June 2027. Nominal registration, National Games: 30 September 2027. Nominal registration, Para National Games: 30 October 2027.",
    "schedule.filters": "Sports programme filters",
    "schedule.searchSport": "Search by sport name",
    "schedule.filterBySport": "Filter by sport",
    "schedule.sport": "Select sport",
    "schedule.filterByCategory": "Filter by category",
    "schedule.category": "Select category",
    "schedule.filterByDate": "Filter by date",
    "schedule.date": "Pick a date",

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
    "documents.search": "Search documents",

    // ── Documents: page headings ───────────────────────────────────────────
    "documents.bulletins.title": "Documentation",
    "documents.bulletins.body":
      "Resolutions governing the XXIII National Games and VII Para National Games 2027.",
    "documents.bulletins.crumb": "Documentation",
    "documents.sportsManuals.title": "Sports and manuals",
    "documents.sportsManuals.body":
      "Competition guidelines for each sport of the XXIII National Games and VII Para National Games 2027.",
    "documents.sportsManuals.crumb": "Sports and manuals",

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
    "sports.view": "Page view",
    "sports.view.sports": "Sports",
    "sports.view.manuals": "Manuals",
    "sports.tab.individual": "Individual",
    "sports.tab.team": "Team",
    "sports.search": "Search sport",
    "sports.count": "{shown} of {total} sports",
    "sports.manual": "View manual",
    "sports.manualOf": "View the {sport} manual",
    "sports.viewPdf": "View PDF",
    "sports.manualKind": "Competition guidelines",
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

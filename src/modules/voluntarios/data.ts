/** Máximos del formulario, pedidos por la PMO (revisión 01-dic-2026). */
export const MAX_SEDES = 2;
export const MAX_AREAS = 4;

/** Las seis áreas del registro real (hoteles, transporte, escenarios, coordinación) más las siete que pidió la PMO. */
const ROLES = [
  { id: "alojamiento", icon: "hotel", title: "Alojamiento", text: "Acompaña a las delegaciones en los hoteles: llegada, habitaciones y novedades." },
  { id: "transporte", icon: "bus", title: "Transporte", text: "Apoya las rutas entre hoteles y escenarios, y los horarios de salida." },
  { id: "escenarios", icon: "trophy", title: "Escenarios deportivos", text: "Colabora en coliseos y canchas con accesos, jueces y zonas de calentamiento." },
  { id: "accesibilidad", icon: "accessibility", title: "Accesibilidad", text: "Apoya a deportistas y público con discapacidad en los Juegos Paranacionales." },
  { id: "atencion", icon: "users", title: "Atención al público", text: "Orienta a los asistentes en graderías y puntos de información." },
  { id: "coordinacion", icon: "flag", title: "Coordinación", text: "Lidera un grupo de voluntarios y es el enlace con la organización." },
  { id: "acreditaciones", icon: "id-card", title: "Acreditaciones y control de acceso", text: "Entrega credenciales y verifica el ingreso a escenarios y zonas restringidas." },
  { id: "informacion", icon: "info", title: "Información y orientación", text: "Resuelve dudas de visitantes y delegaciones y los guía hacia el lugar correcto." },
  { id: "logistica", icon: "package", title: "Logística y equipamiento", text: "Prepara, traslada y repone el equipamiento de cada escenario y jornada." },
  { id: "servicios-atletas", icon: "hand-helping", title: "Servicios a atletas y equipos", text: "Acompaña a deportistas y cuerpos técnicos en entrenamientos y competencias." },
  { id: "protocolo", icon: "handshake", title: "Protocolo y hospitalidad", text: "Recibe a invitados y autoridades y apoya las ceremonias y premiaciones." },
  { id: "prensa", icon: "megaphone", title: "Prensa y comunicaciones", text: "Apoya a los medios acreditados y la cobertura de los Juegos." },
  { id: "alimentacion", icon: "utensils", title: "Alimentación e hidratación", text: "Reparte alimentos y agua a deportistas, jueces y voluntarios en los turnos." },
] as const;

/** Contenido de demo de «Voluntarios»; su destino es el CMS, como el de la mascota. */
export const VOLUNTARIOS = {
  tagline: "Haz parte del equipo que hace posibles los Juegos Córdoba–Sucre 2027",
  intro: {
    title: "Vive los Juegos desde adentro",
    paragraphs: [
      "El voluntariado es el corazón de los XXIII Juegos Nacionales y VII Juegos Paranacionales. Más de 3.000 personas acompañarán a deportistas, delegaciones y público en las sedes de Córdoba y Sucre.",
      "No necesitas experiencia previa: te formamos para las áreas que elijas y te acompañamos durante todo el evento.",
    ],
    facts: [
      { value: "3.000+", label: "Voluntarios convocados" },
      { value: "13", label: "Sedes" },
      { value: String(ROLES.length), label: "Áreas de apoyo" },
    ],
  },
  roles: ROLES,
  requirements: [
    "Tener 16 años o más (menores de edad, con autorización del acudiente).",
    "Disponibilidad mínima de 5 días durante los Juegos.",
    "Asistir a la jornada de formación virtual.",
    "Ganas de servir y trabajar en equipo.",
  ],
  steps: [
    { title: "Regístrate", text: "Diligencia el formulario con tus datos, tus áreas de preferencia (hasta 4) y tu sede (hasta 2)." },
    { title: "Fórmate", text: "Completa la formación virtual y la inducción en tu sede." },
    { title: "Recibe tu acreditación", text: "Te asignamos área, sede y turnos, y recibes tu uniforme." },
    { title: "¡Vive los Juegos!", text: "Acompaña a los deportistas y haz parte de la historia." },
  ],
  faq: [
    { id: "pago", title: "¿El voluntariado es remunerado?", content: "No. Es una labor sin remuneración; los Juegos cubren uniforme, alimentación durante los turnos y certificado de participación." },
    { id: "ciudad", title: "¿Puedo ser voluntario si no vivo en Córdoba o Sucre?", content: "Sí, aunque el alojamiento y el transporte hasta la sede corren por tu cuenta." },
    { id: "certificado", title: "¿Recibo certificado?", content: "Sí. Al cumplir los turnos asignados recibes un certificado con las horas de servicio." },
  ],
  minAge: 16,
  /** Foto tipo documento: formatos y peso máximo que acepta el formulario. */
  photo: { accept: ["image/jpeg", "image/png"], maxBytes: 2 * 1024 * 1024 },
  /** DEMO: los documentos reales los define el comité organizador. */
  committeeDocuments: [
    { id: "doc-identidad", label: "Copia del documento de identidad" },
    { id: "doc-eps", label: "Certificado de afiliación a salud (EPS)" },
    { id: "doc-antecedentes", label: "Certificado de antecedentes" },
  ],
  documentTypes: [
    { value: "CC", label: "Cédula de ciudadanía" },
    { value: "TI", label: "Tarjeta de identidad" },
    { value: "CE", label: "Cédula de extranjería" },
    { value: "PPT", label: "Permiso por protección temporal" },
    { value: "PA", label: "Pasaporte" },
  ],
} as const;

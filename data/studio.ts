/**
 * BEACH HOUSE STUDIO — Contenido del sitio
 * ------------------------------------------------------------
 * Todo el texto, precios, paquetes y proyectos viven aquí.
 * Edita este archivo sin tocar los componentes.
 *
 * Todo lo que está entre [CORCHETES] es un dato pendiente de
 * reemplazar con la información real del estudio.
 *
 * Imágenes: rutas relativas a /public (sin "/" al inicio).
 * Para usar fotos reales, súbelas a /public/images y cambia la ruta.
 * Audios: pon el MP3 en /public/audio y escribe su ruta en `audio`.
 * Si `audio` es null se reproduce un tono de muestra generado.
 */

export type IconName = 'mic' | 'vinyl' | 'headphones' | 'cloud' | 'note';

export const contact = {
  /** Número en formato internacional, solo dígitos. Ej: 526461234567 */
  whatsapp: '[52XXXXXXXXXX]',
  email: '[CORREO@BEACHHOUSE.STUDIO]',
  city: 'Ensenada',
  state: 'B.C.',
  address: '[Dirección]',
  hours: '[Horario]',
  phone: '[TELÉFONO]',
  priceRange: '$$',
  socials: [
    { label: 'Instagram', href: '[https://instagram.com/USUARIO]' },
    { label: 'TikTok', href: '[https://tiktok.com/@USUARIO]' },
    { label: 'YouTube', href: '[https://youtube.com/@USUARIO]' },
    { label: 'Spotify', href: '[https://open.spotify.com/...]' },
  ],
};

export const brand = {
  name: 'Beach House Studio',
  logo: 'bh',
  wordmark: ['BEACH', 'HOUSE', 'STUDIO'],
};

export const seo = {
  title: `Beach House Studio | Estudio de grabación en ${contact.city}`,
  description: `Grabación, beats, mezcla y masterización en ${contact.city}, ${contact.state} Paquetes desde $3,500 MXN. Reserva por WhatsApp.`,
  url: '[https://beachhouse.studio]',
};

export const nav = [
  { label: 'GRABACIÓN', href: '#servicios' },
  { label: 'MEZCLA', href: '#servicios' },
  { label: 'MASTER', href: '#servicios' },
  { label: 'PAQUETES', href: '#paquetes' },
];

export const hero = {
  intro: ['Toda canción empieza con una respiración.', 'Nosotros la grabamos hasta que llena el cuarto.'],
  cta: 'RESERVA TU SESIÓN →',
  location: `ESTUDIO DE GRABACIÓN · ${contact.city}, ${contact.state}`,
  live: 'EN VIVO: [X] SESIONES ESTE MES',
};

export const manifesto = {
  eyebrow: '(01) LO QUE CREEMOS',
  lines: ['Cada canción tiene un piso.', 'Nosotros lo construimos', 'desde el grave', 'hasta la última voz.'],
};

export const portfolio = {
  eyebrow: '(02) PORTAFOLIO',
  title: 'SESIONES',
};

export type Project = {
  artist: string;
  title: string;
  year: number | null;
  /** Lo que hizo el estudio en ese proyecto */
  credits: string[];
  /** Foto del estudio que acompaña la tarjeta */
  image: string;
  alt: string;
  /** Portada (Spotify o archivo en /public/images). Si no carga, no se muestra. */
  cover: string | null;
  /** Enlace a Spotify (canción, álbum o playlist) */
  spotifyUrl: string | null;
  /** MP3 de vista previa opcional en /public/audio */
  audio: string | null;
  /** Una caption por bloque va en rojo */
  redCaption?: boolean;
  /** Proporción de la imagen (ancho / alto) */
  ratio: number;
};

/** Canciones grabadas, producidas o terminadas en Beach House Studio (de la web anterior). */
export const projects: Project[] = [
  {
    artist: 'MIKKY S, sadboi fresh',
    title: 'Ocean Breeze',
    year: 2026,
    credits: ['EP · 6 canciones'],
    image: 'images/estudio/cabina-vidrio.jpg',
    alt: 'Artista grabando en la cabina de Beach House Studio',
    cover: 'https://i.scdn.co/image/ab67616d0000b273f50811745f0a0b6c5792c444',
    spotifyUrl: 'https://open.spotify.com/album/0sBJVbgkOOz2BsOnnMVBPc',
    audio: null,
    redCaption: true,
    ratio: 4 / 5,
  },
  {
    artist: 'Carvalo, ESELEFONZY',
    title: 'MUCHO SWAG',
    year: 2025,
    credits: ['Capturación', 'Máster'],
    image: 'images/estudio/productor.jpg',
    alt: 'Productor trabajando un beat en el estudio',
    cover: 'https://i.scdn.co/image/ab67616d0000b273295310c49a3ed17dae569fd7',
    spotifyUrl: 'https://open.spotify.com/track/0GzuZof6x7ayafGkFBdqDR',
    audio: null,
    ratio: 3 / 2,
  },
  {
    artist: 'Eleiby',
    title: 'Yo Se',
    year: 2025,
    credits: ['Capturación', 'Máster'],
    image: 'images/estudio/cabina-canto.jpg',
    alt: 'Artista cantando en la cabina de voz',
    cover: 'https://i.scdn.co/image/ab67616d0000b27342e8424ad7b2faa457b6f521',
    spotifyUrl: 'https://open.spotify.com/track/3YGvFNDKttk2UxF0IrcOpd',
    audio: null,
    ratio: 1,
  },
  {
    artist: 'Myke XCVI',
    title: 'BANDIDA',
    year: 2025,
    credits: [],
    image: 'images/estudio/cabina-espalda.jpg',
    alt: 'Artista con audífonos frente a la ventana de la cabina',
    cover: 'https://i.scdn.co/image/ab67616d0000b2737888ddd2adb2082cfef8c68e',
    spotifyUrl: 'https://open.spotify.com/track/7gzmJejnbdT94TCRg9DKAH',
    audio: null,
    redCaption: true,
    ratio: 4 / 5,
  },
  {
    artist: 'Sayblack, Jarabe kidd, Blss',
    title: 'Que Mas Puedo Hacer',
    year: 2023,
    credits: ['Beat', 'Capturación', 'Máster'],
    image: 'images/estudio/escritorio.jpg',
    alt: 'Escritorio de producción con monitores y teclado',
    cover: 'https://i.scdn.co/image/ab67616d0000b2739ea15d217a1d1a94f4b54c11',
    spotifyUrl: 'https://open.spotify.com/track/09gcxlPy6eR3mtMJPXLbLe',
    audio: null,
    ratio: 1,
  },
  {
    artist: 'Tavoo OC',
    title: 'Rica',
    year: 2022,
    credits: ['Capturación', 'Máster'],
    image: 'images/estudio/vidrio-control.jpg',
    alt: 'Sala de control con la cabina al fondo',
    cover: 'https://i.scdn.co/image/ab67616d0000b273361ad528764d5c64864b6de7',
    spotifyUrl: 'https://open.spotify.com/album/0NGKr99FOMbK2HIG2KDOj6',
    audio: null,
    redCaption: true,
    ratio: 3 / 2,
  },
];

export const featured = {
  cta: 'Escucha nuestro proyecto más reciente:',
  /** Eyebrow del caption */
  label: 'PROYECTO MÁS RECIENTE',
  name: 'JUGADOR',
  artist: 'MIKKY S × Shanty Boy',
  description: 'Beat, capturación y máster hechos en Beach House Studio. 2026.',
  image: 'images/estudio/cabina-sesion.jpg',
  cover: 'https://i.scdn.co/image/ab67616d0000b273819691ccd936d59de0685252',
  /** Portada horizontal (16:9) para la imagen que crece y la pantalla del monitor */
  wide: 'images/jugador-horizontal.jpg',
  spotifyUrl: 'https://open.spotify.com/track/3Ul5GtILCMTOkSeiv4c9AJ',
  /** Opcional: video loop sin audio (mp4/webm) en /public. Si existe, reemplaza la imagen. */
  video: 'video/jugador.mp4' as string | null,
  videoWebm: 'video/jugador.webm',
  videoPoster: 'video/jugador-poster.jpg',
  /** Versión vertical: solo en celular, en la imagen que crece */
  videoVertical: 'video/jugador-vertical.mp4',
  videoVerticalWebm: 'video/jugador-vertical.webm',
  videoVerticalPoster: 'video/jugador-vertical-poster.jpg',
  controlRoom: 'images/estudio/sala-control.jpg',
};

export const about = {
  eyebrow: '(—) EL ESTUDIO',
  paragraph:
    'Nos llamamos Beach House porque aquí se graba con la calma del mar y la presión de un buen ensayo. Toda canción empieza como un poco de aire que alguien decidió tomarse en serio. Nosotros le damos forma, volumen y presión hasta que ocupa el lugar que le toca. [Agregar años de experiencia, ingeniero(s) y equipo destacado.]',
  image: 'images/estudio/cuarto-rojo.jpg',
  imageAlt: 'Sala de producción de Beach House Studio con luz roja',
  thumb: 'images/estudio/detalle-consola.jpg',
  thumbAlt: 'Detalle de la consola',
};

/**
 * Testimonios. Todo lo que está entre [corchetes] es pendiente: pon citas reales
 * de artistas que grabaron aquí (con su permiso). No inventar citas.
 */
export const testimonials = {
  eyebrow: '(—) LO QUE DICEN',
  headline: 'Salieron con su canción terminada.',
  items: [
    { quote: 'Recomendado mi brodi mikky. Te ayuda machin a aterrizar los conceptos, pulir todo lo necesario para que la rola quede al cien y te motiva a sacar tu mejor versión en la cabina. 🔥', name: 'Luigy SZL', project: 'ARTISTA · #BHS' },
    { quote: 'Beach House es el lugar indicado si buscas calidad y buen sonido. Desde que llegas te sientes como en casa, hay buena vibra, profesionalismo y las ideas fluyen solas. Excelente trabajo en grabación, mezcla y máster. ¡100% recomendado! 🔥', name: 'Sadboi Fresh', project: 'ARTISTA · #BHS' },
    { quote: 'En Beach House grabé justo como quería sonar. Calidad, buena vibra y resultados pro. Recomendado al 100.', name: 'Esele Fonzy', project: 'ARTISTA · #BHS' },
    { quote: 'En beach house grabe mi primer disco desde el primer momento el productor me ayudó a cómo cantar a cómo entonar , aprendí mucho de él es una persona que siempre está dispuesto a compartir su sabiduría, de los mejores en Ensenada', name: 'Sayblack', project: 'ARTISTA · #BHS' },
    { quote: 'Me encanta ir a Beach House. Durante mucho tiempo estuve buscando un estudio donde realmente pudiera disfrutar el proceso de hacer música, hasta que encontré este lugar tan especial que hoy considero mi segunda casa. Recorro cientos de kilómetros para grabar mi música, pero créanme, si mañana Beach House se mudara a Francia, hasta allá iría. Y no se diga el productor me siento privilegiado de poder llamarlo “Amigo” ❤️', name: '3LEIBY', project: 'ARTISTA · #BHS' },
    { quote: 'Beach House fue mi primer studio cuando regresé a Ensenada y decidí tomar enserio mi carrera musical, pude conocer a Sergio Solís y trabajar con él, me di cuenta del nivel en producción que tiene 🎶⚡ y hasta el día de hoy seguimos colaborando. A todo aquel que busque tomar su carrera enserio, Beach House es de las mejores opciones en todo 646 área.', name: 'Tavoo OC', project: 'ARTISTA · #BHS' },
    { quote: 'En Beach House es donde he grabado últimamente y la verdad lo recomiendo bastante si buscas calidad y profesionalismo. El trato es excelente y el productor rápidamente entiende tu idea y la hace sonar al cien. Si quieres llevar tu proyecto al siguiente nivel, es el lugar indicado. 🔥', name: 'KarterFM', project: 'ARTISTA · #BHS' },
  ],
};

/** Galería del estudio (carrusel 3D). Fotos en /public/images/galeria, recortadas a 4:5. */
export const gallery = {
  eyebrow: 'EL CUARTO',
  items: [
    { src: 'images/galeria/sala-produccion.jpg', k: '01 · CONTROL', t: 'Sala de producción', alt: 'Escritorio de producción con monitores, teclado y bocinas' },
    { src: 'images/galeria/productor-teclado.jpg', k: '02 · BEAT', t: 'Armando el beat', alt: 'Productor tocando el controlador con luz morada' },
    { src: 'images/galeria/cabina-voz.jpg', k: '03 · CABINA', t: 'La toma buena', alt: 'Artista cantando en la cabina de voz' },
    { src: 'images/galeria/cabina-grabando.jpg', k: '04 · CABINA', t: 'Detrás del vidrio', alt: 'Artista con audífonos grabando en la cabina' },
    { src: 'images/galeria/controlador.jpg', k: '05 · DETALLE', t: 'Pads encendidos', alt: 'Detalle de un controlador MIDI con pads iluminados' },
    { src: 'images/galeria/vidrio-control.jpg', k: '06 · CONTROL', t: 'Vista a la cabina', alt: 'Sala de control con la cabina al fondo' },
    { src: 'images/galeria/cabina-audifonos.jpg', k: '07 · SESIÓN', t: 'En la sesión', alt: 'Artista con audífonos frente a la ventana de la cabina' },
    { src: 'images/galeria/productor-beat.jpg', k: '08 · BEAT', t: 'Del loop a la canción', alt: 'Productor trabajando un beat en el estudio' },
  ],
};

export const stats = [
  { value: '[129]', label: 'Canciones grabadas' },
  { value: '[8]', label: 'Años en el estudio' },
  { value: '[40]', label: 'Artistas que regresaron' },
];

export const services = {
  eyebrow: '(03) SERVICIOS',
  headline: 'Aire con intención.',
  list: [
    'Grabación de voz',
    'Captura de instrumentos',
    'Beats a la medida',
    'Producción, arreglos y dirección vocal',
    'Edición, mezcla y masterización',
    'Contenido en estudio: fotos, video y clips para redes',
  ],
  footnote: 'Equipo: [lista corta de micrófonos, preamps, monitores y DAW]',
};

/** (03) Servicios: rueda tipo reloj. Los precios salen de packages.extras. */
export type ServiceIcon = 'mic' | 'pads' | 'faders' | 'master' | 'cover';
export type ServiceItem = { name: string; icon: ServiceIcon; desc: string; price: string; unit: string; link?: { label: string; href: string } };
export const serviceDial: { eyebrow: string; hint: string; items: ServiceItem[] } = {
  eyebrow: '(03) SERVICIOS',
  hint: 'ARRASTRA LA RUEDA',
  items: [
    {
      name: 'Capturación',
      icon: 'mic' as ServiceIcon,
      desc: 'Grabamos tu voz o tus instrumentos en cabina, con dirección para que cada toma salga con intención. Te llevas tus pistas limpias, listas para mezclar.',
      price: '$1,000',
      unit: 'MXN · POR CANCIÓN',
    },
    {
      name: 'Beat Production',
      icon: 'pads' as ServiceIcon,
      desc: 'Un beat hecho a la medida de tu canción, desde cero. Si traes uno de YouTube, lo rehacemos (remake) para que la canción sea 100% tuya; el remake se cobra aparte.',
      price: 'Desde $500',
      unit: 'MXN · SEGÚN EL BEAT',
      link: { label: 'VER CATÁLOGO DE BEATS →', href: 'beats' },
    },
    {
      name: 'Edición / Mezcla',
      icon: 'faders' as ServiceIcon,
      desc: 'Limpiamos, afinamos y balanceamos cada pista para que la canción suene completa. Se cobra aparte: si solo quieres grabar y mezclar por tu cuenta, te llevas tus pistas sin pagar de más.',
      price: '$1,000',
      unit: 'MXN · POR CANCIÓN',
    },
    {
      name: 'Mastering',
      icon: 'master' as ServiceIcon,
      desc: 'El último paso: tu canción con el volumen, el brillo y el punch listos para sonar parejo en Spotify, YouTube y en cualquier bocina.',
      price: '$1,000',
      unit: 'MXN · POR CANCIÓN',
    },
    {
      name: 'Cover Art',
      icon: 'cover' as ServiceIcon,
      desc: 'La portada de tu lanzamiento en 3000 × 3000, lista para subir a plataformas y con el mismo cuidado que le pusimos al sonido.',
      price: '$500',
      unit: 'MXN',
    },
  ],
};

/** (04) Catálogo de beats. MP3 de vista previa (60 s) en /public/audio/beats. El orden es del más reciente al más viejo: la landing muestra los 3 primeros. */
export type Beat = {
  name: string;
  genre: string;
  /** Artista de referencia ("type beat") */
  ref: string;
  bpm: number | null;
  key: string | null;
  price: number;
  audio: string | null;
  cover: string;
};
export const beats = {
  eyebrow: 'CATÁLOGO · BEACH HOUSE STUDIO',
  headline: 'Escoge tu beat.',
  intro: 'Desliza los discos para escoger. Toca ▶ para escuchar y LO QUIERO para apartarlo por WhatsApp.',
  items: [
    { name: 'Stpid', genre: 'West Coast', ref: 'Shoreline Mafia type beat', bpm: null, key: null, price: 1000, audio: 'audio/beats/stpid.mp3', cover: 'images/galeria/sala-produccion.jpg' },
    { name: 'Breakdown', genre: 'West Coast', ref: 'Shoreline Mafia type beat', bpm: null, key: null, price: 500, audio: 'audio/beats/breakdown.mp3', cover: 'images/galeria/productor-teclado.jpg' },
    { name: 'Under', genre: 'West Coast', ref: 'OhGeesy type beat', bpm: null, key: null, price: 1000, audio: 'audio/beats/under.mp3', cover: 'images/galeria/controlador.jpg' },
    { name: 'Medianoche', genre: 'Trap Latino', ref: 'Bryant Myers x Myke Towers type beat', bpm: null, key: null, price: 500, audio: 'audio/beats/myers-towers.mp3', cover: 'images/galeria/cabina-voz.jpg' },
    { name: 'West Coast', genre: 'West Coast', ref: 'Shoreline Mafia type beat', bpm: null, key: null, price: 1000, audio: 'audio/beats/west-coast.mp3', cover: 'images/galeria/cabina-audifonos.jpg' },
  ] satisfies Beat[],
  note: 'Precios en MXN. [Explica qué incluye cada precio: p. ej. $500 uso no exclusivo, $1,000 exclusivo].',
  cta: 'LO QUIERO →',
  /** Sección de la landing con los beats más recientes */
  recent: {
    eyebrow: 'BEATS DE LA CASA',
    headline: 'Beats listos para grabar.',
    intro: 'Producidos aquí por Mikky S. Escucha, escoge y apártalo por WhatsApp.',
    all: 'VER TODO EL CATÁLOGO →',
  },
};

export type Package = {
  name: string;
  subtitle: string;
  price: string;
  unit?: string;
  includes: string[];
  badge?: string;
  featured?: boolean;
  cta: string;
  icon: IconName;
};

export const packages = {
  eyebrow: '(04) PAQUETES',
  headline: 'Elige cuánto aire necesitas.',
  items: [
    {
      name: 'SINGLE',
      subtitle: 'Convierte una idea en una canción terminada',
      price: '$3,500',
      unit: 'MXN',
      includes: ['Sesión de grabación', 'Beat', 'Edición', 'Mezcla + Máster', 'Entrega en WAV y MP3'],
      cta: 'RESERVAR →',
      icon: 'mic',
    },
    {
      name: 'ARTISTA',
      subtitle: 'Tu música más el contenido visual para tu lanzamiento',
      price: '$5,500',
      unit: 'MXN',
      includes: ['Todo lo de Single', 'Portada (3000 × 3000)', 'Fotos y video de la sesión', 'Clips verticales para redes'],
      badge: 'MÁS PEDIDO',
      featured: true,
      cta: 'RESERVAR →',
      icon: 'vinyl',
    },
    {
      name: 'RELEASE',
      subtitle: 'Un paquete completo para un lanzamiento terminado',
      price: 'Consultar',
      includes: [
        'Producción',
        'Grabación y edición',
        'Mezcla + Máster',
        'Portada',
        'Contenido en estudio',
        'Material visual para el lanzamiento',
      ],
      cta: 'COTIZAR →',
      icon: 'headphones',
    },
  ] satisfies Package[],
  extras: ['Capturación: $1,000', 'Beat: desde $500', 'Edición / Mezcla: $1,000', 'Mastering: $1,000', 'Cover Art: $500'],
  note: 'Precios en MXN. Servicios individuales disponibles por separado. Se aparta con [50]% de anticipo. [Política de cancelación].',
};

/** Cotizador: preguntas y precios. Los precios salen de packages.extras / items. */
export const quote = {
  eyebrow: 'RESERVA TU SESIÓN',
  headline: 'Ya estoy listo, quiero grabar.',
  intro: 'Unas preguntas rápidas y te damos el precio al momento. Lo confirmas por WhatsApp.',
  open: 'QUIERO GRABAR →',
  beatPrice: 500, // desde; el precio final depende del beat
  vocalsPrice: 1000, // Capturación (siempre incluida: la sesión es aquí)
  mixPrice: 2000, // Edición / Mezcla ($1,000) + Mastering ($1,000)
  singlePrice: 3500,
  artistPrice: 5500,
  maxSongs: 8,
  /** Por qué la edición, mezcla y máster se cobran aparte */
  mixWhy:
    'Grabar es capturar tu voz en la cabina. La edición, la mezcla y el máster son otro trabajo: horas después de la sesión limpiando, afinando y balanceando cada pista para que suene terminada. Por eso se cobran aparte: si prefieres, grabas aquí y la editas tú o alguien más, y solo pagas lo que usas.',
  cta: 'RESERVAR POR WHATSAPP →',
  note: 'Precio estimado en MXN. Se confirma por WhatsApp.',
};

export const faq = {
  eyebrow: '(05) PREGUNTAS',
  headline: 'Antes de entrar a cabina.',
  items: [
    {
      q: '¿Necesito llevar mi propio beat?',
      a: 'No es obligatorio: si no tienes, te producimos uno a la medida. Si traes el tuyo, te recomendamos que seas dueño del beat (con su licencia o derechos) y que llegue terminado, ya con su estructura y arreglos finales. En la sesión nos enfocamos en grabarte, no en completar o rehacer un beat a medias, así que asegúrate de traerlo listo para que aprovechemos todo el tiempo.',
    },
    {
      q: '¿Cuánto tarda la mezcla y el master?',
      a: 'Depende de cómo pagues. Si cubres el 100% del servicio por adelantado, tu proyecto entra con prioridad y el master queda listo en aproximadamente 2 a 3 días hábiles después de que apruebes la mezcla final. Si pagas 50% al empezar y 50% al terminar, tu proyecto entra a la fila normal y el tiempo depende de la agenda del estudio.',
    },
    {
      q: '¿Puedo llevar a alguien a la sesión?',
      a: 'Sí, puedes venir con hasta 3 acompañantes. El estudio es un espacio de trabajo y está en una casa familiar, así que pedimos un ambiente tranquilo y respetuoso: nada de fiestas durante la sesión. Así todos se concentran y tu canción sale mejor.',
    },
    {
      q: '¿Cómo aparto mi fecha?',
      a: 'Puedes armar tu cotización con el cotizador de esta página o escribirnos directo por WhatsApp para elegir tu fecha. El anticipo no es obligatorio, pero te recomendamos dejar $500 para asegurar tu lugar en la agenda.',
    },
    {
      q: '¿Se cobra extra si en la canción participan más artistas?',
      a: 'Un segundo artista en la misma canción no tiene costo extra. A partir del tercer artista se suman $1,000 al servicio, porque cada voz adicional amplía el trabajo de mezcla: más pistas que editar, procesar y balancear para que todas suenen claras y al mismo nivel.',
    },
  ],
};

export const footer = {
  lines: ['¿Listo para subirle', 'el volumen a esa idea?'],
  whatsappCta: 'RESERVA POR WHATSAPP →',
  emailCta: `${contact.email} →`,
  wordmark: 'BEACH HOUSE STUDIO',
  legal: `© ${new Date().getFullYear()} Beach House Studio`,
};

/** Mensajes de WhatsApp prellenados */
export const whatsappMessages = {
  general: 'Hola, quiero reservar una sesión en Beach House Studio',
  package: (name: string) => `Hola, me interesa el paquete ${name} de Beach House Studio`,
  beat: (name: string) => `Hola, me interesa el beat ${name} de Beach House Studio`,
};

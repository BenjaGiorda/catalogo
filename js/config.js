/* =====================================================================
   CONFIGURACIÓN DE RUTA DEL MATE
   ---------------------------------------------------------------------
   Este es el ÚNICO archivo que tenés que tocar para cambiar los datos
   del negocio. Cambiá solo lo que está entre comillas "así" o los
   números. No borres las comas del final de cada línea.

   - Los productos NO van acá: están en productos.json
   - Los colores están en css/estilos.css, arriba de todo (bloque :root)
   ===================================================================== */

window.CONFIG = {

  /* ---------- NEGOCIO ---------- */
  nombre: "Ruta del Mate",
  frase: "Mates y compañeros de ruta, hechos a mano en San Francisco, Córdoba.",

  // Portada: título grande y texto de abajo
  titular: "El mate, bien hecho.",
  bajada: "Mates, bombillas, termos y herrería hechos a mano en San Francisco, Córdoba. Elegí lo que te guste y lo coordinamos por WhatsApp.",

  // Tu logo. Subilo a la carpeta "fotos" y poné el nombre del archivo,
  // por ejemplo "fotos/logo.png". Si lo dejás vacío ("") se muestra el sello RM.
  logo: "",

  // Foto del mate que aparece al lado del título de la portada.
  // Para cambiarla, subí otra a "fotos" y poné su nombre. Vacía ("") muestra el dibujo.
  fotoPortada: "fotos/portada.jpg?v=2",

  /* ---------- WHATSAPP ----------
     Formato internacional, solo números, sin + ni espacios:
     54 (Argentina) + 9 + código de área sin 0 + número sin 15.  */
  whatsapp: "5493564648030",

  // Mensaje del botón flotante (consultas generales)
  mensajeConsulta: "Hola! Vi el catálogo de Ruta del Mate y quería consultar algo.",

  /* ---------- INSTAGRAM ---------- (sin la @) */
  instagram: "rutadelmate_",

  /* ---------- AVISOS (barra fina de arriba) ----------
     Podés poner uno o varios; pasan de derecha a izquierda.
     Para no mostrar la barra, dejala vacía así:  avisos: [],  */
  // Sello que aparece al principio de la barra de avisos ("" para no mostrarlo)
  sello: "10% OFF",
  avisos: [
    "Envíos a todo el país",
    "10% menos pagando con transferencia o efectivo",
    "Hasta 18 cuotas con tarjeta de crédito",
  ],

  /* ---------- PRECIOS Y PROMOCIONES ----------
     descuento: porcentaje de descuento (número). Poné 0 para no mostrarlo.
     Con descuento, se ve el precio de lista tachado y el precio con
     descuento destacado.
     IMPORTANTE: los precios de productos.json son los de EFECTIVO. La página
     calcula sola el precio de lista (tarjeta) para que, con este descuento,
     dé exacto el precio de efectivo. Ej.: 39160 -> lista $43.511, efectivo $39.160.  */
  descuento: 10,
  textoDescuento: "con transferencia o efectivo",

  // Texto de cuotas. Dejalo vacío ("") para no mostrarlo.
  cuotas: "Hasta 18 cuotas",

  // Si un producto tiene "stock" en productos.json y quedan esta cantidad
  // o menos, se muestra la etiqueta "Quedan 2". Con stock 0 se ve "Agotado".
  stockBajo: 3,

  // true: los productos (y colores) que todavía no tienen foto NO se muestran.
  // Cuando les cargás la foto en productos.json, aparecen solos. Poné false para mostrar todo.
  ocultarSinFoto: true,

  /* ---------- LOCAL ---------- */
  direccion: "Av. Libertador Sur 385, San Francisco, Córdoba",
  horarios: [
    "Lunes a sábado",
    "8:30 a 12 y 16:30 a 20:30",
  ],

  /* Mapa de Google Maps. Funciona así como está.
     Si querés uno más preciso: en Google Maps buscá tu local > Compartir >
     Insertar un mapa > copiá SOLO lo que está entre las comillas de src="..."  */
  mapa: "https://www.google.com/maps?q=Av.+Libertador+Sur+385,+San+Francisco,+C%C3%B3rdoba,+Argentina&output=embed",

  /* ---------- CATEGORÍAS ----------
     id: palabra corta que se usa en productos.json (no la cambies si ya
         tenés productos cargados con ese id).
     foto: foto del bloque grande de la portada. Dejala vacía ("") para
           mostrar la ilustración de la categoría.  */
  categorias: [
    { id: "mates",     nombre: "Mates",                    foto: "fotos/categorias/mates.jpg?v=2" },
    { id: "bombillas", nombre: "Bombillas",                foto: "fotos/categorias/bombillas.jpg?v=2" },
    { id: "termos",    nombre: "Termos y materas",         foto: "fotos/categorias/termos.jpg" },
    { id: "yerbas",    nombre: "Yerberos y accesorios",    foto: "fotos/categorias/yerbas.jpg" },
    { id: "herreria",  nombre: "Herrería",                 foto: "fotos/categorias/herreria.jpg" },
  ],

  /* ---------- TIPOS DENTRO DE UNA CATEGORÍA ----------
     Aparecen como botones chicos debajo de las categorías cuando elegís esa categoría.
     Cada producto va solo al tipo cuyo nombre contenga alguna de las "palabras".
     Si coincide con dos (ej. "Imperial algarrobo"), gana el de "prioridad" más alta.
     Lo que no coincide con ninguno va a "Otros".  */
  tipos: {
    mates: [
      { id: "torpedos",   nombre: "Torpedos",   palabras: ["torpedo"],                  prioridad: 1 },
      { id: "imperiales", nombre: "Imperiales", palabras: ["imperial"],                 prioridad: 1 },
      { id: "criollos",   nombre: "Criollos",   palabras: ["criollo"],                  prioridad: 0 },
      { id: "camioneros", nombre: "Camioneros", palabras: ["camionero"],                prioridad: 1 },
      { id: "algarrobo",  nombre: "Algarrobo",  palabras: ["algarrobo", "sol de mayo"], prioridad: 2 },
    ],
  },

  /* ---------- ENVÍOS ---------- (completá con tus datos) */
  envios: [
    { zona: "San Francisco",              costo: "Completar", tiempo: "En el día o 24 h" },
    { zona: "Alrededores (hasta 30 km)",  costo: "Completar", tiempo: "24 a 48 h" },
    { zona: "Resto del país",             costo: "Completar", tiempo: "3 a 7 días hábiles" },
  ],
  notaEnvios: "También podés retirar sin cargo por el local.",

  /* ---------- MEDIOS DE PAGO ---------- (completá o borrá líneas) */
  pagos: [
    { medio: "Efectivo",              detalle: "En el local o al recibir (solo San Francisco). 10% menos." },
    { medio: "Transferencia",         detalle: "Te pasamos el alias por WhatsApp. 10% menos." },
    { medio: "Tarjeta de crédito",    detalle: "Hasta 18 cuotas." },
    { medio: "Tarjeta de débito",     detalle: "Completar" },
  ],

  /* ---------- PREGUNTAS FRECUENTES ---------- */
  preguntas: [
    {
      p: "¿Cómo curo un mate de calabaza nuevo?",
      r: "Llenalo con yerba usada y agua tibia (nunca hirviendo) y dejalo reposar 24 horas. Al otro día raspá suave la pulpa del interior con una cuchara, enjuagá sin detergente y repetí una vez más. Después ya está listo para usar.",
    },
    {
      p: "¿Cómo cuido el mate para que no se arruine?",
      r: "Vacialo después de usarlo, enjuagalo con agua sola y dejalo secar boca abajo, al aire y lejos del sol fuerte. Si es forrado en cuero, no lo sumerjas: mojá solo el interior.",
    },
    {
      p: "¿Cómo limpio la bombilla?",
      r: "Pasale agua caliente apenas terminás. Una vez por semana, dejala un rato en agua con bicarbonato y limpiala por dentro con un cepillito. Las de alpaca recuperan el brillo con un paño seco.",
    },
    {
      p: "¿Los productos tienen garantía?",
      r: "Sí. Si algo llega con una falla de fabricación, escribinos dentro de los 30 días y lo cambiamos o lo arreglamos. No cubre golpes ni el desgaste natural del uso.",
    },
    {
      p: "¿Cada mate es igual al de la foto?",
      r: "Al ser hechos a mano, cada pieza tiene pequeñas diferencias de forma, color y veta. Si querés ver la que te va a llegar, pedinos foto por WhatsApp.",
    },
  ],
};

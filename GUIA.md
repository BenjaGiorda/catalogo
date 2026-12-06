# Guía de Ruta del Mate

Todo lo que necesitás para publicar el catálogo y mantenerlo al día, sin saber programar.

## Qué hay en la carpeta

| Archivo              | Para qué sirve                                                          | ¿Lo tocás?          |
|----------------------|--------------------------------------------------------------------------|---------------------|
| `productos.json`     | Todos los productos: nombre, precio, fotos, agotado                      | **Sí, seguido**     |
| `js/config.js`       | Datos del negocio: WhatsApp, Instagram, avisos, descuento, envíos, pagos, preguntas | Sí, de vez en cuando |
| `fotos/`             | Las fotos de los productos                                               | Sí, subís fotos acá |
| `css/estilos.css`    | Diseño. Los colores están arriba de todo, en el bloque `:root`           | Solo para colores   |
| `index.html`, `js/app.js` | El funcionamiento de la página                                      | No                  |
| `.nojekyll`          | Archivo vacío que GitHub necesita. No lo borres                          | No                  |
| `DISENO.md`, `GUIA.md` | Notas de diseño y esta guía. No hace falta subirlos                    | No                  |

> **Importante:** si hacés doble clic en `index.html` en tu compu, la página abre pero **sin productos**.
> Es normal: el navegador no deja leer `productos.json` desde una carpeta local. Una vez publicada en
> GitHub Pages funciona perfecto.

---

## 1. Publicar en GitHub Pages (una sola vez)

### Crear la cuenta
1. Entrá a **github.com** y tocá **Sign up**.
2. Poné tu mail, una contraseña y un nombre de usuario. **El usuario va a aparecer en el link**,
   así que elegí algo como `rutadelmate`.
3. Confirmá el mail con el código que te llega. Si te pregunta por un plan, elegí **Free**.

### Crear el repositorio (la "carpeta" en internet)
1. Arriba a la derecha tocá el **+** y después **New repository**.
2. En **Repository name** escribí `catalogo`.
3. Dejá marcado **Public** (GitHub Pages gratis necesita que sea público).
4. Tocá **Create repository**.

### Subir los archivos
1. En la página del repositorio nuevo, tocá el link **uploading an existing file**
   (o **Add file > Upload files**).
2. Abrí la carpeta `catalogo-mates` en tu compu, seleccioná **todo lo que hay adentro**
   (no la carpeta en sí: lo de adentro, incluidas las carpetas `css`, `js` y `fotos`)
   y arrastralo a la página de GitHub.
3. Esperá a que termine de cargar la lista de archivos y tocá el botón verde **Commit changes**.

### Activar GitHub Pages
1. En el repositorio, tocá **Settings** (arriba, con el ícono de engranaje).
2. En el menú de la izquierda, tocá **Pages**.
3. En **Source** elegí **Deploy from a branch**.
4. En **Branch** elegí **main** y al lado **/ (root)**. Tocá **Save**.
5. Esperá 1 o 2 minutos y recargá esa página. Arriba va a aparecer:
   **Your site is live at `https://TU-USUARIO.github.io/catalogo/`**

Ese es el link para pasarle a tus clientes. Si tu usuario es `rutadelmate`, queda
`https://rutadelmate.github.io/catalogo/`.

> Truco: podés mandar directo una categoría agregando al final `#categoria-` y su id. Por ejemplo
> `https://rutadelmate.github.io/catalogo/#categoria-bombillas` abre el catálogo ya filtrado en Bombillas.
> Los id son: `mates`, `bombillas`, `termos`, `yerbas`, `herreria`.

---

## 2. Manejar los productos

Todo se hace desde la página de GitHub, sin instalar nada. Cada cambio tarda 1 o 2 minutos en verse.

### Cambiar un precio o el stock
1. En tu repositorio, tocá **productos.json** y después el **lápiz** (Edit this file).
   Para buscar rápido un producto, apretá **Ctrl + F** y escribí su nombre.
2. Cambiá lo que necesites:
   - Precio: `"precio": 15000` (solo números, sin `$` ni puntos). Es el precio de **efectivo**: la
     página calcula sola el de lista (tarjeta) para que con el 10% dé exacto ese número. Con `0` la página muestra
     "Precio a consultar" y el botón pide el precio por WhatsApp.
   - Stock: `"stock": 3`. Con `0` se marca solo como **Agotado**; con 3 o menos aparece "Quedan 3".
3. Tocá **Commit changes** (dos veces, la segunda en la ventanita).

### Productos con colores (variantes)
Cuando un mismo modelo viene en varios colores, va **una sola vez** con su lista de variantes.
Cada color tiene su precio y su stock. En la página aparecen como botoncitos para elegir:

```json
  {
    "nombre": "Torpedo liso",
    "categoria": "mates",
    "variantes": [
      { "nombre": "Negro", "precio": 39160, "stock": 2 },
      { "nombre": "Borravino", "precio": 39160, "stock": 1 }
    ],
    "descripcion": "",
    "fotos": []
  }
```

Cada color puede tener sus propias fotos: cuando el cliente toca el color, cambia la foto.

```json
      { "nombre": "Negro", "precio": 39160, "stock": 2, "fotos": ["fotos/productos/torpedo-liso-negro-1.jpg", "fotos/productos/torpedo-liso-negro-2.jpg"] },
```

Si un color no tiene `"fotos"`, se usan las fotos generales del producto.

> **Productos sin foto:** con `ocultarSinFoto: true` en `js/config.js`, los productos y colores que no tienen
> ninguna foto **no se muestran**. Siguen en `productos.json`: apenas les cargás la foto, aparecen solos.

Para sumar un color, copiá una línea `{ "nombre": ... }`, pegala abajo y cambiá los datos. Entre
variantes va una coma; después de la última, no. Si un color se agota, se ve tachado pero se puede
tocar para consultar la reposición.

> Los costos del Excel **no** se publican: en la página solo van el precio de venta y el stock.

### Agregar un producto nuevo
Copiá un producto entero (desde `{` hasta `}`), pegalo debajo del último y cambiá los datos:

```json
  {
    "nombre": "Mate imperial de calabaza",
    "categoria": "mates",
    "precio": 32000,
    "descripcion": "Calabaza brasileña con virola de alpaca y base cincelada.",
    "fotos": [
      "fotos/mate-imperial-1.jpg",
      "fotos/mate-imperial-2.jpg"
    ],
    "stock": 4,
    "agotado": false,
    "nuevo": true,
    "hechoAMano": true
  }
```

- **categoria**: uno de estos id: `mates`, `bombillas`, `termos`, `yerbas`, `herreria`.
- **stock** (opcional): cuántos te quedan. Con 3 o menos aparece la etiqueta "Quedan 3"; con 0 se
  marca solo como agotado. Si no lo ponés, no pasa nada.
- **nuevo**: `true` muestra la etiqueta "Nuevo". **hechoAMano**: `true` muestra "Hecho a mano".
- **fotos**: podés poner una sola o varias. La primera es la que se ve primero. Si queda vacío
  (`[]`), se ve el dibujo de la categoría con "Foto en camino".

**Las 3 reglas para no romper el archivo:**
1. Cada producto va separado del siguiente por una **coma** después de `}`.
2. El **último** producto **no** lleva coma después de `}`.
3. Los textos van entre comillas `"así"`; los números (`precio`) y `true`/`false`, sin comillas.

Si después de guardar la página dice "No pudimos cargar los productos", casi siempre es una coma de más
o de menos. Para encontrarla, copiá todo el contenido de `productos.json` y pegalo en **jsonlint.com**:
te marca la línea exacta.

### Borrar un producto
Borrá desde su `{` hasta su `}` (y la coma que lo separa). Revisá la regla 2.

### Subir fotos
1. Achicá las fotos antes (ver punto 4).
2. Nombralas en minúscula, sin espacios ni tildes: `mate-imperial-1.jpg`.
3. En el repositorio, entrá a la carpeta **fotos**, tocá **Add file > Upload files**, arrastralas
   y tocá **Commit changes**.
4. En `productos.json`, escribí las rutas igual: `"fotos/mate-imperial-1.jpg"`.

Cuando ya tengas tus fotos, podés borrar las de ejemplo (`fotos/ejemplo-...svg`).
**No borres `fotos/sin-foto.svg`**: es la que aparece si alguna foto no se encuentra.

### Fotos de los bloques de categoría y logo
En `js/config.js`:
- Logo: `logo: "fotos/logo.png",`. Si queda vacío, se ve el sello "RM".
- Mate de la portada (al lado del título): `fotoPortada: "fotos/portada.jpg",`. Vacío muestra el dibujo.
- Bloques grandes: en cada categoría, `foto: "fotos/categoria-mates.jpg"`. Vacío muestra la ilustración.

---

## 3. Cambiar datos del negocio (`js/config.js`)

Abrilo en GitHub con el lápiz. Cada parte tiene un comentario que explica qué hace:

- **whatsapp**: tu número, ya cargado (`5493564648030`).
- **avisos**: los textos de la barra de arriba. Podés agregar o sacar líneas.
- **descuento**: `10`. Poné `0` para dejar de mostrar el precio con descuento.
- **cuotas**: el texto de cuotas. Vacío (`""`) lo oculta.
- **envios** y **pagos**: reemplazá cada "Completar" con tus datos.
- **preguntas**: las preguntas frecuentes. Revisá que la garantía coincida con la tuya.
- **mapa**: ya apunta a tu dirección.

Los **colores** se cambian en `css/estilos.css`, en las primeras líneas (bloque `:root`).

---

## 4. Fotos que venden, sacadas con el celular

- **Luz**: al lado de una ventana, de día, sin sol directo. Nada de flash.
- **Fondo**: siempre el mismo para todo el catálogo. Una tabla de madera, un cuero o papel madera quedan
  perfecto con el diseño. Así se ve todo prolijo.
- **Encuadre cuadrado**: la página muestra las fotos cuadradas. Usá el modo cuadrado de la cámara o
  dejá aire alrededor del producto.
- **Tres fotos por producto**: frente, detalle (virola, costura, cincelado) y en uso (con yerba, en la mano).
- Limpiá la lente y no uses zoom digital: acercate.

### Achicarlas antes de subir
Una foto de celular pesa 3 a 5 MB; la idea es dejarla en **menos de 200 KB** para que la página vuele.
1. Entrá a **squoosh.app** desde la compu (gratis, no sube tus fotos a ningún lado).
2. Arrastrá la foto. A la derecha, en **Resize**, poné **1000** de ancho.
3. En formato elegí **MozJPEG** o **WebP** con calidad **75**.
4. Descargala y renombrala (`mate-imperial-1.jpg`).

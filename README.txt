================================================================================
  CUMPLEBELLA — Guía rápida de personalización
================================================================================

Cómo abrir el proyecto
--------------------------------------------------------------------------------
1. Abre la carpeta "CumpleBella" en Visual Studio Code.
2. Instala la extensión "Live Server" (si no la tienes).
3. Clic derecho sobre index.html → "Open with Live Server".
4. Listo, se abre en el navegador.

No necesitas instalar nada más (ni Node, ni librerías, ni consola).


================================================================================
  1. CAMBIAR LA CONTRASEÑA
================================================================================
Abre script.js y busca, casi al principio del archivo, el bloque CONFIG:

    const CONFIG = {
      PASSWORD: 'titanic',
      ...

Cambia 'titanic' por la respuesta correcta que quieras.
No importa si la escriben con mayúsculas, minúsculas o tildes distintas:
el sistema las ignora al comparar.

Si también quieres cambiar la PISTA que se ve en pantalla, ve a index.html
y busca esta línea dentro de <section id="screen-password">:

    <p>¿Cuál fue la primera película que vimos juntos en cine a solas?</p>

Reemplaza el texto por la pregunta que prefieras.


================================================================================
  2. CAMBIAR LAS FOTOGRAFÍAS
================================================================================
Las fotos viven en la carpeta "images/" y deben llamarse exactamente:

    foto1.jpg, foto2.jpg, foto3.jpg ... foto19.jpg

Para cambiar una foto, simplemente reemplaza el archivo manteniendo el
mismo nombre (por ejemplo, reemplaza images/foto5.jpg por tu nueva imagen
pero guárdala también como foto5.jpg).

¿Quieres más o menos de 19 fotos?
Abre script.js y en el bloque CONFIG cambia:

    TOTAL_PHOTOS: 19,

por la cantidad que quieras. Eso sí: asegúrate de tener esa misma cantidad
de archivos en images/ (foto1.jpg hasta fotoN.jpg) y de mensajes en la
lista MESSAGES (ver punto 3).

Recomendación: usa fotos de máximo ~1600px en su lado más largo para que
la página cargue rápido (así vienen ya optimizadas las que trae el proyecto).


================================================================================
  3. CAMBIAR LOS MENSAJES DE CADA FOTO
================================================================================
En script.js, dentro de CONFIG, encontrarás la lista MESSAGES con los 19
mensajes en orden (el mensaje 1 corresponde a foto1.jpg, el 2 a foto2.jpg,
y así sucesivamente):

    MESSAGES: [
      'El mejor lugar del mundo siempre será a tu lado.',
      'Tu sonrisa tiene el superpoder de arreglar cualquiera de mis días.',
      ...
    ],

Simplemente edita el texto entre comillas. Recuerda dejar la coma al final
de cada línea (menos en la última).


================================================================================
  4. CAMBIAR LA CARTA
================================================================================
También en script.js, dentro de CONFIG, está LETTER_TEXT:

    LETTER_TEXT:
`Mi querida Bella,

Hoy es un día increíblemente especial...`,

Edita el texto libremente. Dejar una línea en blanco entre párrafos crea
un salto de párrafo visual (igual que en el original). La firma final
("Nick.") se escribe igual que el resto del texto.


================================================================================
  5. CAMBIAR LA MÚSICA
================================================================================
Coloca tu archivo de audio dentro de la carpeta "music/" con el nombre
exacto:

    music/music.mp3

No necesitas cambiar nada en el código: la página ya busca ese archivo.
El botón "🎵 Reproducir música" aparece automáticamente después de
ingresar la clave correcta.

Si quieres cambiar el volumen inicial (40% por defecto), abre script.js,
busca la función initMusic() y edita esta línea:

    audio.volume = 0.4;   // 0 = silencio, 1 = volumen máximo


================================================================================
  6. CAMBIAR LOS COLORES
================================================================================
Abre style.css. Todo el archivo empieza con un bloque ":root" que define
los colores como variables, cerca de la línea 30:

    --color-cream:      #FBF3E9;
    --color-blush:      #E9B9BE;
    --color-gold:       #C6A063;
    ...

Cambia los códigos de color (formato #RRGGBB) y el cambio se aplica en
todo el sitio automáticamente, porque todos los estilos usan estas
variables en lugar de colores "sueltos".


================================================================================
  7. CAMBIAR LAS FUENTES (TIPOGRAFÍAS)
================================================================================
Las fuentes también están centralizadas en el mismo bloque ":root" de
style.css:

    --font-script:  'Great Vibes', cursive;      → títulos románticos
    --font-display: 'Playfair Display', serif;   → títulos generales
    --font-serif:   'Cormorant Garamond', serif;  → la carta
    --font-ui:      'Poppins', sans-serif;        → botones y textos chicos

Si quieres usar otra fuente de Google Fonts:
1. Ve a https://fonts.google.com y elige la fuente.
2. Copia su etiqueta <link> y pégala en index.html, dentro de <head>,
   junto a los otros <link> de Google Fonts que ya están ahí.
3. Cambia el nombre de la fuente en la variable correspondiente arriba.


================================================================================
  8. CAMBIAR EL TEXTO FINAL
================================================================================
El mensaje final está directamente en index.html. Búscalo dentro de:

    <section id="screen-final">
      ...
      <div class="final-message" id="final-message" hidden>
        <p>Feliz cumpleaños mi amor, te amo un montón...</p>
        <p>Eres el amor de mi vida...</p>
        <p class="final-signature">Te amo un millón de 8s volteados. ♾️❤️</p>
      </div>

Edita el texto dentro de cada <p> como quieras. El último párrafo (con la
clase "final-signature") se muestra con la fuente cursiva/script.


================================================================================
  ESTRUCTURA DEL PROYECTO
================================================================================
CumpleBella/
├── index.html      → estructura de las 4 pantallas
├── style.css        → colores, fuentes, animaciones, responsive
├── script.js        → clave, galería, carta, efectos, música (CONFIG arriba)
├── README.txt        → este archivo
├── images/          → foto1.jpg … foto19.jpg
├── music/            → coloca aquí music.mp3
└── icons/            → favicon.svg


================================================================================
  ANTES DE SUBIRLO A UN HOSTING
================================================================================
Cuando quieras publicarlo (por ejemplo en Netlify, Vercel o GitHub Pages),
sube la carpeta CumpleBella completa tal cual está. No necesita build ni
configuración adicional: es HTML, CSS y JS puro.

¡Que lo disfruten! ❤️
================================================================================

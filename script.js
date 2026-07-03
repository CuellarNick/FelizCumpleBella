/* ============================================================================
   CUMPLEBELLA · script.js
   ----------------------------------------------------------------------------
   Toda la lógica de la experiencia, organizada en módulos pequeños.
   Busca "CONFIG" más abajo para cambiar la clave, los mensajes y la carta
   sin tener que tocar el resto del código. Revisa también el README.txt.
============================================================================ */

(() => {
  'use strict';

  /* ==========================================================================
     CONFIG — lo que más vas a querer personalizar está aquí arriba
  ========================================================================== */
  const CONFIG = {

    // Clave de acceso (no distingue mayúsculas/minúsculas ni espacios extra)
    PASSWORD: 'venom',

    // Los 19 mensajes, en el mismo orden que las fotos foto1.jpg … foto19.jpg
    MESSAGES: [
      'Adoro ir contigo a todos lados, eres mi mejor compañía.',
      'Una de mis cosas favoritas es darte besitos en la carita.',
      'Amo cada momento que compartimos, por más simple que sea.',
      'Ver como amas a nuestra hija tanto como yo, me hace tan feliz.',
      'De todas las cosas que me han pasado, conocerte es la más bonita.',
      'Esta vista es preciosa, pero creeme que amo más ver el café de tus ojos.',
      'Ser tu fotógrafo fue unos de los mejores privilegios que me has dado.',
      'Nunca me cansaré de decirte lo mucho que te amo.',
      'Conectamos de una forma que no cambiaría por nada en el universo.',
      'Por más recuerdos juntitos mi amor.',
      'Verte cumplir tus sueños a mi lado, es tan maravilloso.',
      'Contigo aprendí lo bonito que es querer a alguien con todo el corazón.',
      'Tu felicidad siempre va a ser mi mayor deseo, incluso con cosas tan randoms.',
      'Eres la persona que no quiero perder por nada del mundo mundial.',
      'Hacer planes y detalles bonitos fue una virtud que me enseñaste y que me encanta practicar contigo.',
      'Es super gracioso ver como yo te miraba en esta foto, te aseguro que si vuelvo a verte tomar polita, haría la misma cara ahora jajaja.',
      'Gracias por ser mi cómplice, mi refugio y mi persona favorita.',
      'Ojo: Si miras esta foto por más de 5 segundos, te toca darme un beso.',
      'Por cierto... gracias por existir y por hacerme tan feliz.'
    ],

    // Carta — usa \n para saltos de línea y \n\n para separar párrafos
    LETTER_TEXT:
`Mi querida Bella,

Hoy es un día increíblemente especial porque el mundo celebra el día en que naciste, pero el verdadero afortunado soy yo por tenerte en mi mundo.

No hay palabras suficientes para explicar lo mucho que significas para mí. Eres una mujer maravillosa, llena de virtudes que me enamoran cada vez más, y compartir la vida contigo es el mejor regalo que Dios me ha podido dar.

En este nuevo año que empiezas, mi mayor deseo es que alcances cada meta que te propongas y que la felicidad te acompañe en cada paso y yo quiero estar ahí para celebrar tus éxitos, sostener tu mano en los días difíciles y recordarte, hoy y siempre, lo mucho que te amo.

Que pases un cumpleaños tan hermoso y extraordinario como lo eres tú para mí.

Con todo mi amor y mi corazón,
Nick.`,

    TOTAL_PHOTOS: 19,
    PHOTOS_PER_ROW: 4,
    TYPEWRITER_SPEED_MS: 15
  };


  /* ==========================================================================
     UTILIDADES
  ========================================================================== */
  const qs  = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const rand = (min, max) => Math.random() * (max - min) + min;
  const choice = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function normalize(str){
    return str
      .trim()
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // quita acentos
  }


  /* ==========================================================================
     SONIDO SUAVE SINTETIZADO (sin archivos de audio — Web Audio API)
     Simula un "clic" suave de cámara instantánea al abrir cada fotografía.
  ========================================================================== */
  let audioCtx = null;
  function getAudioCtx(){
    if (!audioCtx){
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    return audioCtx;
  }

  function playSoftClick(){
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();

    const now = ctx.currentTime;

    // Ruido filtrado muy corto = "clic" de obturador suave
    const bufferSize = ctx.sampleRate * 0.12;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++){
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.15);

    // Un pequeño "tono" cálido encima, tipo campanita discreta
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.1);
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.05, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(oscGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }


  /* ==========================================================================
     CURSOR CON RASTRO DE BRILLO (solo escritorio)
  ========================================================================== */
  function initCursorTrail(){
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    const glow = qs('#cursor-glow');
    let lastSpark = 0;

    window.addEventListener('mousemove', (e) => {
      glow.style.transform = `translate(${e.clientX - 13}px, ${e.clientY - 13}px)`;
      glow.style.opacity = '1';

      const now = performance.now();
      if (now - lastSpark > 55){
        lastSpark = now;
        spawnSpark(e.clientX, e.clientY);
      }
    });

    window.addEventListener('mouseleave', () => { glow.style.opacity = '0'; });
  }

  function spawnSpark(x, y){
    const spark = document.createElement('span');
    spark.className = 'cursor-spark';
    spark.style.left = x + 'px';
    spark.style.top = y + 'px';
    document.body.appendChild(spark);
    spark.addEventListener('animationend', () => spark.remove());
  }


  /* ==========================================================================
     PARTÍCULAS AMBIENTALES DE FONDO (canvas: luces doradas + destellos)
  ========================================================================== */
  function createAmbientCanvas(canvas){
    const ctx = canvas.getContext('2d');
    let particles = [];
    let rafId = null;
    let running = false;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize(){
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = Math.max(rect.width, window.innerWidth) * dpr;
      canvas.height = Math.max(rect.height, window.innerHeight) * dpr;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function seed(){
      const w = canvas.width / dpr, h = canvas.height / dpr;
      const count = Math.round((w * h) / 26000);
      particles = Array.from({ length: Math.max(14, Math.min(count, 46)) }, () => makeParticle(w, h, true));
    }

    function makeParticle(w, h, randomY){
      const glow = Math.random() > 0.35;
      return {
        x: rand(0, w),
        y: randomY ? rand(0, h) : h + rand(10, 60),
        r: glow ? rand(10, 26) : rand(1, 2.6),
        speed: rand(6, 16) / 1000,
        drift: rand(-0.12, 0.12),
        alpha: rand(0.12, glow ? 0.4 : 0.9),
        twinkleSpeed: rand(0.002, 0.006),
        phase: rand(0, Math.PI * 2),
        glow
      };
    }

    function tick(){
      const w = canvas.width / dpr, h = canvas.height / dpr;
      ctx.clearRect(0, 0, w, h);
      particles.forEach(p => {
        p.y -= p.speed * 14;
        p.x += p.drift;
        p.phase += p.twinkleSpeed * 14;
        if (p.y < -40){
          Object.assign(p, makeParticle(w, h, false));
        }
        const flicker = (Math.sin(p.phase) + 1) / 2;
        const a = p.alpha * (0.55 + flicker * 0.45);

        if (p.glow){
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          grad.addColorStop(0, `rgba(240,217,160,${a})`);
          grad.addColorStop(1, 'rgba(240,217,160,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(255,251,240,${a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      if (running) rafId = requestAnimationFrame(tick);
    }

    function start(){
      if (running) return;
      running = true;
      resize();
      rafId = requestAnimationFrame(tick);
    }
    function stop(){
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
    }

    window.addEventListener('resize', () => { if (running) resize(); });
    return { start, stop };
  }

  const ambientCanvases = {};
  function initAmbientCanvases(){
    ['password', 'birthday', 'letter', 'final'].forEach(name => {
      const el = qs(`#canvas-${name}`);
      if (el) ambientCanvases[name] = createAmbientCanvas(el);
    });
  }


  /* ==========================================================================
     CORAZONES AMBIENTALES FLOTANTES (DOM, pantallas 2 y 4)
  ========================================================================== */
  const ambientHeartTimers = {};
  function startAmbientHearts(screenEl, rate = 1800){
    stopAmbientHearts(screenEl);
    const spawn = () => {
      const heart = document.createElement('span');
      heart.className = 'ambient-heart';
      heart.textContent = choice(['❤️', '💛', '✨', '🩷']);
      heart.style.left = rand(4, 96) + '%';
      heart.style.setProperty('--size', rand(14, 26) + 'px');
      heart.style.setProperty('--dur', rand(11, 18) + 's');
      heart.style.setProperty('--drift', rand(-40, 40) + 'px');
      heart.style.setProperty('--op', rand(0.25, 0.55));
      screenEl.appendChild(heart);
      setTimeout(() => heart.remove(), 19000);
    };
    spawn();
    ambientHeartTimers[screenEl.id] = setInterval(spawn, rate);
  }
  function stopAmbientHearts(screenEl){
    if (ambientHeartTimers[screenEl.id]){
      clearInterval(ambientHeartTimers[screenEl.id]);
      delete ambientHeartTimers[screenEl.id];
    }
  }


  /* ==========================================================================
     PRECARGA DE IMÁGENES
  ========================================================================== */
  function preloadImages(){
    for (let i = 1; i <= CONFIG.TOTAL_PHOTOS; i++){
      const img = new Image();
      img.src = `images/foto${i}.jpg`;
    }
  }


  /* ==========================================================================
     TRANSICIÓN DE PANTALLA CON EFECTO DE "PAPEL"
  ========================================================================== */
  function transitionToScreen(name){
    const current = qs('.screen.is-active');
    const target = qs(`#screen-${name}`);
    if (!target || target === current) return;

    const leaf = qs('.paper-leaf-1');
    leaf.style.transitionDuration = '';
    leaf.classList.add('is-covering');

    setTimeout(() => {
      // pantalla completamente cubierta: hacemos el cambio sin que se vea
      if (current){
        current.classList.remove('is-active');
        stopScreenExtras(current.dataset.screen);
      }
      target.classList.add('is-active');
      window.scrollTo(0, 0);
      startScreenExtras(target.dataset.screen);

      // preparamos el barrido de salida sin transición (instantáneo)
      leaf.style.transitionDuration = '0s';
      leaf.style.transformOrigin = 'right center';
      leaf.style.transform = 'scaleX(1)';
      // forzamos reflow para que el navegador aplique lo anterior ya
      void leaf.offsetHeight;

      requestAnimationFrame(() => {
        leaf.style.transitionDuration = '';
        leaf.classList.remove('is-covering');
        leaf.classList.add('is-revealing');

        setTimeout(() => {
          leaf.classList.remove('is-revealing');
          leaf.style.transformOrigin = 'left center';
          leaf.style.transform = '';
        }, 540);
      });
    }, 520);
  }

  function startScreenExtras(name){
    if (ambientCanvases[name]) ambientCanvases[name].start();
    const el = qs(`#screen-${name}`);
    if (name === 'birthday' || name === 'final') startAmbientHearts(el);
    if (name === 'letter') startTypewriterOnce();
  }
  function stopScreenExtras(name){
    if (ambientCanvases[name]) ambientCanvases[name].stop();
    const el = qs(`#screen-${name}`);
    if (el) stopAmbientHearts(el);
  }


  /* ==========================================================================
     PANTALLA 1 · CLAVE DE ACCESO
  ========================================================================== */
  function initPasswordScreen(){
    const form = qs('#password-form');
    const input = qs('#password-input');
    const error = qs('#password-error');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      // Habilita el audio en el primer gesto del usuario (política de autoplay)
      getAudioCtx();

      if (normalize(input.value) === normalize(CONFIG.PASSWORD)){
        error.classList.remove('is-visible');
        input.classList.remove('is-error');
        revealMusicButton();
        transitionToScreen('birthday');
      } else {
        input.classList.remove('is-error');
        void input.offsetWidth; // reinicia la animación de "shake"
        input.classList.add('is-error');
        error.classList.add('is-visible');
      }
    });

    input.addEventListener('input', () => {
      input.classList.remove('is-error');
      error.classList.remove('is-visible');
    });
  }


  /* ==========================================================================
     PANTALLA 2 · GALERÍA DE RECUERDOS
  ========================================================================== */
  const discovered = new Set();

  function buildGallery(){
    const garland = qs('#gallery-garland');
    const perRow = CONFIG.PHOTOS_PER_ROW;
    let row = null;

    for (let i = 1; i <= CONFIG.TOTAL_PHOTOS; i++){
      if ((i - 1) % perRow === 0){
        row = document.createElement('div');
        row.className = 'garland-row';
        garland.appendChild(row);
      }
      row.appendChild(buildPolaroid(i));
    }
  }

  function buildPolaroid(index){
    const rot = rand(-7, 7).toFixed(1);
    const floatDur = rand(5, 8).toFixed(1);
    const floatDelay = rand(0, 3).toFixed(1);

    const polaroid = document.createElement('div');
    polaroid.className = 'polaroid';
    polaroid.style.setProperty('--rot', `${rot}deg`);
    polaroid.dataset.index = index;

    polaroid.innerHTML = `
      <div class="polaroid-clip"></div>
      <div class="polaroid-float" style="--float-dur:${floatDur}s; --float-delay:${floatDelay}s;">
        <div class="polaroid-inner">
          <div class="polaroid-front">
            <div class="polaroid-photo">
              <img src="images/foto${index}.jpg" alt="Recuerdo ${index}" loading="lazy" />
            </div>
            <div class="polaroid-caption">${String(index).padStart(2, '0')}</div>
          </div>
          <div class="polaroid-back">
            <p class="polaroid-message">${CONFIG.MESSAGES[index - 1]}</p>
          </div>
        </div>
      </div>
    `;

    const inner = polaroid.querySelector('.polaroid-inner');
    polaroid.addEventListener('click', () => togglePolaroid(polaroid, inner, index));

    return polaroid;
  }

  function togglePolaroid(polaroid, inner, index){
    playSoftClick();
    inner.classList.add('is-zooming');
    setTimeout(() => inner.classList.remove('is-zooming'), 400);

    inner.classList.toggle('is-flipped');

    if (!discovered.has(index)){
      discovered.add(index);
      updateCounter();
    }
  }

  function updateCounter(){
    const counter = qs('#gallery-counter');
    counter.textContent = `${discovered.size} de ${CONFIG.TOTAL_PHOTOS} recuerdos descubiertos`;
    counter.classList.add('is-bump');
    setTimeout(() => counter.classList.remove('is-bump'), 260);
  }

  function initSeguimosButton(){
    qs('#btn-seguimos').addEventListener('click', () => transitionToScreen('letter'));
  }


  /* ==========================================================================
     PANTALLA 3 · LA CARTA (máquina de escribir)
  ========================================================================== */
  let typewriterStarted = false;

  function startTypewriterOnce(){
    if (typewriterStarted) return;
    typewriterStarted = true;

    const el = qs('#letter-text');
    const cursor = qs('#typewriter-cursor');
    const text = CONFIG.LETTER_TEXT;
    let i = 0;

    function typeNext(){
      if (i < text.length){
        el.textContent += text.charAt(i);
        i++;
        // pausas un poco más largas en signos de puntuación, para que se sienta natural
        const c = text.charAt(i - 1);
        const extra = c === '.' ? 110 : (c === ',' ? 45 : 0);
        setTimeout(typeNext, CONFIG.TYPEWRITER_SPEED_MS + extra);
      } else {
        cursor.classList.add('is-done');
        const btn = qs('#heart-reveal-btn');
        btn.hidden = false;
      }
    }
    setTimeout(typeNext, 500);
  }

  function initHeartRevealButton(){
    qs('#heart-reveal-btn').addEventListener('click', () => transitionToScreen('final'));
  }


  /* ==========================================================================
     PANTALLA 4 · FINAL (lluvia de corazones, confeti, destellos)
  ========================================================================== */
  function initFinalButton(){
    const btn = qs('#press-btn');
    btn.addEventListener('click', () => {
      btn.classList.add('is-pressed');
      launchCelebration();
      setTimeout(() => {
        btn.hidden = true;
        qs('#final-message').hidden = false;
      }, 420);
    });
  }

  function launchCelebration(){
    const root = qs('#fx-root');
    const confettiColors = ['var(--color-gold)', 'var(--color-blush)', 'var(--color-cream-deep)', 'var(--color-gold-light)', 'var(--color-white)'];

    for (let i = 0; i < 46; i++){
      setTimeout(() => spawnFX(root, 'fx-heart', { emoji: choice(['❤️', '💛', '🩷']) }), i * 40);
    }
    for (let i = 0; i < 60; i++){
      setTimeout(() => spawnFX(root, 'fx-confetti', { color: choice(confettiColors) }), i * 22);
    }
    for (let i = 0; i < 30; i++){
      setTimeout(() => spawnFX(root, 'fx-star'), i * 55);
    }
  }

  function spawnFX(root, className, opts = {}){
    const el = document.createElement(className === 'fx-heart' ? 'span' : 'div');
    el.className = className;
    el.style.left = rand(0, 100) + 'vw';
    el.style.setProperty('--dur', rand(3.2, 5.5) + 's');
    el.style.setProperty('--drift', rand(-120, 120) + 'px');
    el.style.setProperty('--rot', rand(180, 720) + 'deg');
    el.style.setProperty('--size', (className === 'fx-heart' ? rand(16, 30) : rand(6, 12)) + 'px');
    if (opts.color) el.style.setProperty('--c', opts.color);
    if (className === 'fx-heart') el.textContent = opts.emoji || '❤️';

    root.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
    setTimeout(() => el.remove(), 7000); // red de seguridad
  }


  /* ==========================================================================
     MÚSICA DE FONDO
  ========================================================================== */
  function initMusic(){
    const audio = qs('#bg-music');
    const btn = qs('#music-toggle');
    const icon = qs('#music-icon');
    const label = qs('#music-label');
    audio.volume = 0.4;

    btn.addEventListener('click', () => {
      if (audio.paused){
        audio.play()
          .then(() => {
            icon.textContent = '⏸';
            label.textContent = 'Pausar música';
          })
          .catch(() => {
            label.textContent = 'Agrega music.mp3';
            setTimeout(() => { label.textContent = 'Reproducir música'; }, 2200);
          });
      } else {
        audio.pause();
        icon.textContent = '🎵';
        label.textContent = 'Reproducir música';
      }
    });
  }

  function revealMusicButton(){
    const btn = qs('#music-toggle');
    btn.hidden = false;
  }


  /* ==========================================================================
     INICIO
  ========================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    preloadImages();
    initAmbientCanvases();
    initCursorTrail();

    initPasswordScreen();
    buildGallery();
    initSeguimosButton();
    initHeartRevealButton();
    initFinalButton();
    initMusic();

    // La pantalla de clave ya está activa por defecto en el HTML
    startScreenExtras('password');
  });

})();

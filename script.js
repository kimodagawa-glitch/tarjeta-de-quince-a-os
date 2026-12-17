(() => {
  const pages = [...document.querySelectorAll('.page')];
  const dots = [...document.querySelectorAll('.dot')];
  const prev = document.getElementById('prevBtn');
  const next = document.getElementById('nextBtn');
  const open = document.getElementById('openInvite');
  const musicBtn = document.getElementById('musicBtn');
  let current = 0, autoTimer, audioCtx, masterGain, musicOn = false, noteTimer;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function showPage(index) {
    const target = Math.max(0, Math.min(pages.length - 1, index));
    if (target === current) return;
    pages[current].classList.remove('active');
    pages[current].classList.add('leaving');
    const old = current;
    current = target;
    pages.forEach((page, i) => {
      if (i === current) {
        page.classList.remove('leaving');
        page.classList.add('active');
      } else if (i !== old) {
        page.classList.remove('active', 'leaving');
      }
    });
    dots.forEach((dot, i) => dot.classList.toggle('current', i === current));
    prev.disabled = current === 0;
    next.disabled = current === pages.length - 1;
    prev.style.opacity = prev.disabled ? '.35' : '1';
    next.style.opacity = next.disabled ? '.35' : '1';
    restartAuto();
  }
  function restartAuto() {
    clearInterval(autoTimer);
    if (!reduceMotion) autoTimer = setInterval(() => {
      if (document.hidden) return;
      showPage(current === pages.length - 1 ? 0 : current + 1);
    }, 9500);
  }
  prev.addEventListener('click', () => showPage(current - 1));
  next.addEventListener('click', () => showPage(current + 1));
  open.addEventListener('click', () => showPage(1));
  dots.forEach(dot => dot.addEventListener('click', () => showPage(Number(dot.dataset.go))));
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') showPage(current + 1);
    if (e.key === 'ArrowLeft') showPage(current - 1);
  });
  let touchX = 0;
  document.querySelector('.book-shell').addEventListener('touchstart', e => touchX = e.changedTouches[0].screenX, {passive:true});
  document.querySelector('.book-shell').addEventListener('touchend', e => {
    const delta = e.changedTouches[0].screenX - touchX;
    if (Math.abs(delta) > 45) showPage(current + (delta < 0 ? 1 : -1));
  }, {passive:true});
  prev.disabled = true; prev.style.opacity = '.35'; restartAuto();

  // Cuenta regresiva: cambia la fecha en script.js si personalizas el evento.
  const eventDate = new Date('2027-06-19T19:00:00-05:00').getTime();
  function countdown() {
    let diff = Math.max(0, eventDate - Date.now());
    const vals = {
      days: Math.floor(diff / 86400000),
      hours: Math.floor(diff / 3600000) % 24,
      minutes: Math.floor(diff / 60000) % 60,
      seconds: Math.floor(diff / 1000) % 60
    };
    Object.entries(vals).forEach(([id, value]) => document.getElementById(id).textContent = String(value).padStart(id === 'days' ? 3 : 2, '0'));
  }
  countdown(); setInterval(countdown, 1000);

  // Partículas luminosas ligeras, sin imágenes externas.
  const layer = document.querySelector('.sparkle-layer');
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('i'); s.className = 'sparkle';
    s.style.left = Math.random() * 100 + '%';
    s.style.top = (55 + Math.random() * 55) + '%';
    s.style.animationDuration = (7 + Math.random() * 10) + 's';
    s.style.animationDelay = (-Math.random() * 14) + 's';
    layer.appendChild(s);
  }

  // Música ambiental original sintetizada con Web Audio. Requiere tocar el botón.
  const melody = [523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,523.25,659.25,783.99,1046.5,880,783.99,659.25,587.33];
  function playNote(freq, start, duration) {
    if (!audioCtx || !masterGain) return;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = 'sine'; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(.075, start + .06);
    gain.gain.exponentialRampToValueAtTime(.001, start + duration);
    osc.connect(gain); gain.connect(masterGain);
    osc.start(start); osc.stop(start + duration + .03);
  }
  function startMusic() {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    audioCtx.resume();
    masterGain = audioCtx.createGain(); masterGain.gain.value = .55; masterGain.connect(audioCtx.destination);
    let index = 0;
    noteTimer = setInterval(() => {
      const now = audioCtx.currentTime;
      playNote(melody[index % melody.length], now, .65);
      if (index % 4 === 0) playNote(melody[index % melody.length] / 2, now, 1.1);
      index++;
    }, 520);
    musicOn = true; musicBtn.innerHTML = '<span class="music-icon">♫</span> PAUSAR MÚSICA';
  }
  function stopMusic() {
    clearInterval(noteTimer);
    if (masterGain && audioCtx) masterGain.gain.setTargetAtTime(0, audioCtx.currentTime, .12);
    musicOn = false; musicBtn.innerHTML = '<span class="music-icon">♫</span> ACTIVAR MÚSICA';
  }
  musicBtn.addEventListener('click', () => {
    if (musicOn) stopMusic();
    else {
      if (!audioCtx) startMusic();
      else { masterGain.gain.setTargetAtTime(.55, audioCtx.currentTime, .15); musicOn = true; musicBtn.innerHTML = '<span class="music-icon">♫</span> PAUSAR MÚSICA'; }
    }
  });
})();
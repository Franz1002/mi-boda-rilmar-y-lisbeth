const intro = document.getElementById('intro');
const envelope = document.getElementById('envelope');
let opened = false;

envelope.addEventListener('click', () => {
  if (opened) return;
  opened = true;

  envelope.classList.add('open');
  if (navigator.vibrate) navigator.vibrate(30);
  launchPetals(18);

  setTimeout(() => {
    intro.classList.add('is-hidden');
    document.body.classList.remove('locked');
    // Aquí se enganchará la música en el siguiente commit
    document.dispatchEvent(new Event('invitation:opened'));
  }, 2300);
});

function launchPetals(count) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'petal';
    p.style.left = Math.random() * 100 + 'vw';
    p.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px');
    p.style.animationDuration = (4 + Math.random() * 3) + 's';
    p.style.animationDelay = (Math.random() * 1.2) + 's';
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 8500);
  }
}

/* ----- Música ----- */
const song = document.getElementById('song');
const musicBtn = document.getElementById('music');
song.volume = 0.7;

function setPlaying(on) {
  musicBtn.classList.toggle('playing', on);
  musicBtn.setAttribute('aria-pressed', on);
}

// Arranca dentro del mismo toque del sobre (los celulares lo exigen)
envelope.addEventListener('click', () => {
  song.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
});

musicBtn.addEventListener('click', () => {
  if (song.paused) {
    song.play().then(() => setPlaying(true)).catch(() => {});
  } else {
    song.pause();
    setPlaying(false);
  }
});

// Si salen de la app, pausa; al volver, reanuda si estaba sonando
let wasPlaying = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    wasPlaying = !song.paused;
    song.pause();
  } else if (wasPlaying) {
    song.play().catch(() => {});
  }
});

/* ----- Aparecer al hacer scroll ----- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });

document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
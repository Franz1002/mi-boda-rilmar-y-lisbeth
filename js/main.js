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

document.querySelectorAll('.reveal, .draw').forEach((el) => io.observe(el));
/* ----- Calendario de enero 2027 ----- */
const YEAR = 2027, MONTH = 0, EVENT_DAY = 16; // MONTH 0 = enero
const grid = document.getElementById('calendarGrid');

['D', 'L', 'M', 'M', 'J', 'V', 'S'].forEach((d) =>
  grid.insertAdjacentHTML('beforeend', `<span class="dow">${d}</span>`)
);

const firstWeekday = new Date(YEAR, MONTH, 1).getDay();
const daysInMonth = new Date(YEAR, MONTH + 1, 0).getDate();

for (let i = 0; i < firstWeekday; i++) grid.insertAdjacentHTML('beforeend', '<span></span>');
for (let d = 1; d <= daysInMonth; d++) {
  grid.insertAdjacentHTML(
    'beforeend',
    d === EVENT_DAY
      ? `<span class="day day--event"><i>${d}</i></span>`
      : `<span class="day">${d}</span>`
  );
}

/* ----- Cuenta regresiva (hora de Bolivia, UTC-4) ----- */
const TARGET = new Date('2027-01-16T15:00:00-04:00').getTime();
const cd = {
  d: document.getElementById('cd-d'),
  h: document.getElementById('cd-h'),
  m: document.getElementById('cd-m'),
  s: document.getElementById('cd-s'),
};
const pad = (n) => String(n).padStart(2, '0');

function setValue(el, value) {
  if (el.textContent === value) return;
  el.textContent = value;
  el.classList.remove('pop');
  void el.offsetWidth; // reinicia la animación
  el.classList.add('pop');
}

function tick() {
  const diff = TARGET - Date.now();

  if (diff <= 0) {
    document.getElementById('countdown').hidden = true;
    document.getElementById('cd-done').hidden = false;
    return false;
  }

  const s = Math.floor(diff / 1000);
  setValue(cd.d, pad(Math.floor(s / 86400)));
  setValue(cd.h, pad(Math.floor((s % 86400) / 3600)));
  setValue(cd.m, pad(Math.floor((s % 3600) / 60)));
  setValue(cd.s, pad(s % 60));
  return true;
}

if (tick()) {
  const timer = setInterval(() => { if (!tick()) clearInterval(timer); }, 1000);
}
const intro = document.getElementById('intro');
const envelope = document.getElementById('envelope');
let opened = false;

envelope.addEventListener('click', () => {
  if (opened) return;
  opened = true;

  intro.classList.add('opening');
  envelope.classList.add('open');
  if (navigator.vibrate) navigator.vibrate(30);
  setTimeout(() => launchPetals(22), 900);

  setTimeout(() => {
    intro.classList.add('is-hidden');
    document.body.classList.remove('locked');
    document.dispatchEvent(new Event('invitation:opened'));
  }, 3200);
});

// Destellos dorados de fondo
for (let i = 0; i < 22; i++) {
  const s = document.createElement('i');
  s.className = 'spark';
  s.style.left = Math.random() * 100 + '%';
  s.style.top = Math.random() * 100 + '%';
  s.style.setProperty('--s', (3 + Math.random() * 5) + 'px');
  s.style.animationDelay = (Math.random() * 4) + 's';
  s.style.animationDuration = (3 + Math.random() * 3) + 's';
  intro.appendChild(s);
}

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

/* ----- Confirmar asistencia ----- */
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzJ4kx84W3arAiJLyMnHBinfUdPcG80scgXjXKKiUqQtcLMKW2JP1O5lCnZG_oOqknUeQ/exec';

// Botones − / +
document.querySelectorAll('.counter').forEach((counter) => {
  const out = counter.querySelector('output');
  const [minus, plus] = counter.querySelectorAll('button');
  const min = +counter.dataset.min;
  const max = +counter.dataset.max;

  const render = (v) => {
    out.textContent = v;
    minus.disabled = v <= min;
    plus.disabled = v >= max;
  };
  render(+out.textContent);

  counter.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    render(Math.min(max, Math.max(min, +out.textContent + +btn.dataset.step)));
    if (navigator.vibrate) navigator.vibrate(10);
  });
});

// Envío del formulario
const rsvpForm = document.getElementById('rsvpForm');
const rsvpError = document.getElementById('rsvpError');
const rsvpBtn = document.getElementById('rsvpBtn');

function showError(msg) {
  rsvpError.textContent = msg;
  rsvpError.hidden = false;
}

function showThanks(nombre, adultos, ninos) {
  const partes = [`${adultos} ${adultos === 1 ? 'adulto' : 'adultos'}`];
  if (ninos) partes.push(`${ninos} ${ninos === 1 ? 'niño' : 'niños'}`);

  document.getElementById('rsvpDoneText').textContent =
    `${nombre}, recibimos tu confirmación para ${partes.join(' y ')}. ¡Nos vemos el 16 de enero!`;
  rsvpForm.hidden = true;
  document.getElementById('rsvpDone').hidden = false;
  launchPetals(24);
}

rsvpForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  rsvpError.hidden = true;

  const nombre = rsvpForm.nombre.value.trim();
  const mensaje = rsvpForm.mensaje.value.trim();
  const adultos = +document.getElementById('adultos').textContent;
  const ninos = +document.getElementById('ninos').textContent;

  if (rsvpForm.web.value) return;                 // trampa para bots
  if (nombre.length < 3) {
    showError('Por favor escribe tu nombre.');
    rsvpForm.nombre.focus();
    return;
  }
  if (SCRIPT_URL.includes('PEGA_AQUI')) {
    showError('Falta conectar el formulario con Google Sheets.');
    return;
  }

  rsvpBtn.disabled = true;
  rsvpBtn.textContent = 'Enviando…';

  try {
    // no-cors: Google no devuelve respuesta legible, pero el dato sí se guarda
    await fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      body: new URLSearchParams({ nombre, adultos, ninos, mensaje }),
    });
    showThanks(nombre, adultos, ninos);
  } catch {
    showError('No se pudo enviar. Revisa tu conexión e inténtalo otra vez.');
    rsvpBtn.disabled = false;
    rsvpBtn.textContent = 'Confirmar asistencia';
  }
});

/* ----- Agregar al calendario ----- */
const EVENT = {
  title: 'Boda de Rilmar y Lisbeth',
  start: '20270116T190000Z',   // 15:00 hora de Bolivia (UTC-4)
  end:   '20270117T040000Z',   // 00:00 hora de Bolivia
  place: 'Salón de eventos La Jarka',
  maps:  'https://maps.app.goo.gl/422GLMXB7XAjkV9h9',
};
const details = `Ceremonia religiosa a las 15:00 y celebración. Ubicación: ${EVENT.maps}`;

// Google Calendar (enlace directo)
document.getElementById('gcal').href =
  'https://calendar.google.com/calendar/render?action=TEMPLATE' +
  `&text=${encodeURIComponent(EVENT.title)}` +
  `&dates=${EVENT.start}/${EVENT.end}` +
  `&details=${encodeURIComponent(details)}` +
  `&location=${encodeURIComponent(EVENT.place)}`;

// Archivo .ics (iPhone, Outlook y otros)
const icsEscape = (t) =>
  t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

document.getElementById('ics').addEventListener('click', () => {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Boda Rilmar y Lisbeth//ES',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:boda-rilmar-lisbeth-20270116@invitacion',
    `DTSTAMP:${stamp}`,
    `DTSTART:${EVENT.start}`,
    `DTEND:${EVENT.end}`,
    `SUMMARY:${icsEscape(EVENT.title)}`,
    `LOCATION:${icsEscape(EVENT.place)}`,
    `DESCRIPTION:${icsEscape(details)}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:Mañana es la boda de Rilmar y Lisbeth',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'boda-rilmar-lisbeth.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

/* ----- Iconos ----- */
const ICONS = {
  heart:'<path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 5 6.1 5c2 0 3.4 1.1 4.3 2.4h3.2C14.5 6.1 15.9 5 17.9 5c3.4 0 5.2 3.4 3.7 6.8C19.5 16.4 12 21 12 21z"/>',
  calendar:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  calendarPlus:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M12 13v5M9.5 15.5h5"/>',
  pin:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  shirt:'<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>',
  camera:'<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  cross:'<path d="M12 3v18M7 8h10"/>',
  glass:'<path d="M8 3h8l-.6 6a3.4 3.4 0 0 1-6.8 0L8 3z"/><path d="M12 12.4V20M8.5 21h7"/>',
  dinner:'<path d="M6 3v7a2 2 0 0 0 4 0V3M8 3v18"/><path d="M17 21V3c-2 1.5-3 4-3 7v3h3"/>',
  music:'<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  cake:'<path d="M4 21h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7z"/><path d="M4 17c2 1.5 4 1.5 6 0s4-1.5 6 0 3 1 4 0M12 12V9M12 6.5c-.8-1-.8-2 0-3 .8 1 .8 2 0 3z"/>',
};

const svg = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

// Icono encima del título de cada sección
const SECTION_ICONS = {
  '.parents':'heart', '#fecha':'calendar', '#lugar':'pin', '#itinerario':'clock',
  '#vestimenta':'shirt', '#fotos':'camera', '#confirmar':'mail', '#agendar':'calendarPlus',
};
Object.entries(SECTION_ICONS).forEach(([selector, name]) => {
  const title = document.querySelector(`${selector} .title`);
  if (!title) return;
  title.insertAdjacentHTML('beforebegin', `<span class="sec-icon reveal">${svg(name)}</span>`);
  io.observe(title.previousElementSibling);
});

// Un icono por cada hora del itinerario
const TL_ICONS = ['cross', 'glass', 'heart', 'dinner', 'music', 'cake'];
document.querySelectorAll('.tl__item').forEach((li, i) => {
  li.insertAdjacentHTML('afterbegin', `<span class="tl__icon">${svg(TL_ICONS[i])}</span>`);
});

/* ===== Efectos ===== */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const heroEl = document.getElementById('inicio');
const heroNames = heroEl.querySelector('.hero__names');

// Nombres letra por letra
if (!reduceMotion) {
  let n = 0;
  const letters = (text) => {
    const frag = document.createDocumentFragment();
    for (const c of text) {
      const l = document.createElement('i');
      l.className = 'ch';
      l.style.setProperty('--i', n++);
      l.textContent = c;
      frag.appendChild(l);
    }
    return frag;
  };
  const first = letters('Rilmar');
  const amp = document.createElement('span');
  amp.appendChild(letters('&'));
  const second = letters('Lisbeth');

  heroNames.setAttribute('aria-label', 'Rilmar y Lisbeth');
  heroNames.textContent = '';
  heroNames.append(first, ' ', amp, ' ', second);
}

// Pétalos suaves en la portada
if (!reduceMotion) {
  for (let i = 0; i < 14; i++) {
    const p = document.createElement('i');
    p.className = 'drift';
    p.style.left = Math.random() * 100 + '%';
    p.style.setProperty('--sz', (8 + Math.random() * 10) + 'px');
    p.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
    p.style.animationDuration = (9 + Math.random() * 8) + 's';
    p.style.animationDelay = (-Math.random() * 14) + 's';
    heroEl.appendChild(p);
  }
}

// Barra de progreso + parallax de la portada
const bar = document.createElement('div');
bar.className = 'progress';
document.body.appendChild(bar);

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;

    if (!reduceMotion && y < window.innerHeight) {
      heroEl.style.setProperty('--py', `${y * 0.35}px`);
      heroEl.style.setProperty('--cy', `${y * -0.15}px`);
      heroEl.style.setProperty('--fo', Math.max(0, 1 - y / (window.innerHeight * 0.7)));
    }
    ticking = false;
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// La barra del navegador pasa a crema cuando se abre la invitación
const themeMeta = document.querySelector('meta[name="theme-color"]');
document.addEventListener('invitation:opened', () => {
  if (themeMeta) themeMeta.content = '#f7ecdc';
});
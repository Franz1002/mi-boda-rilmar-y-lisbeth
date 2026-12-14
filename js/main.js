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
const root = document.documentElement;
const button = document.getElementById('contrast');
const canvas = document.getElementById('depth');
const pen = canvas.getContext('2d');
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

// Draw a corridor in one-point perspective. Scrolling walks forward through it.
function draw() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  pen.scale(ratio, ratio);
  pen.strokeStyle = getComputedStyle(root).getPropertyValue('--line');

  const midX = width / 2;
  const midY = height / 2;
  pen.beginPath();

  // Rails running from the centre to points along each edge
  for (let i = 0; i <= 8; i++) {
    const x = (width / 8) * i;
    const y = (height / 8) * i;
    for (const [edgeX, edgeY] of [[x, 0], [x, height], [0, y], [width, y]]) {
      pen.moveTo(midX, midY);
      pen.lineTo(edgeX, edgeY);
    }
  }

  // Rectangular ribs. Each one grows as it comes closer.
  const walked = calm.matches ? 0 : (window.scrollY / 600) % 1;
  for (let i = 0; i < 9; i++) {
    const size = Math.pow(1.6, i + walked - 8);
    pen.rect(midX - midX * size, midY - midY * size, width * size, height * size);
  }
  pen.stroke();
}

function setTheme(theme) {
  root.dataset.theme = theme;
  button.setAttribute('aria-pressed', theme === 'light');
  draw();
}

button.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  localStorage.setItem('theme', next);
  setTheme(next);
});

// Redraw at most once per frame while scrolling
let waiting = false;
window.addEventListener('scroll', () => {
  if (waiting || calm.matches) return;
  waiting = true;
  requestAnimationFrame(() => { draw(); waiting = false; });
}, { passive: true });
window.addEventListener('resize', draw);

setTheme(localStorage.getItem('theme') || 'dark');

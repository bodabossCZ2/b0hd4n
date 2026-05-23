// MATRIX RAIN
const canvas = document.getElementById('matrix');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF<>[]{}|/\\%$#@!?';
const fontSize = 14;
let columns = Math.floor(canvas.width / fontSize);
let drops = Array(columns).fill(1);

function drawMatrix() {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.font = fontSize + 'px Share Tech Mono, monospace';

  for (let i = 0; i < drops.length; i++) {
    const char = chars[Math.floor(Math.random() * chars.length)];
    const brightness = Math.random();

    if (brightness > 0.95) {
      ctx.fillStyle = '#ffffff';
    } else if (brightness > 0.7) {
      ctx.fillStyle = '#00ff41';
    } else {
      ctx.fillStyle = '#00aa2a';
    }

    ctx.fillText(char, i * fontSize, drops[i] * fontSize);

    if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
      drops[i] = 0;
    }
    drops[i]++;
  }

  columns = Math.floor(canvas.width / fontSize);
  while (drops.length < columns) drops.push(Math.floor(Math.random() * -20));
}

setInterval(drawMatrix, 45);

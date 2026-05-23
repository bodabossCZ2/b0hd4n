// ── ENTER PROMPT ──
const audioPrompt = document.getElementById('audio-prompt');
const mainEl      = document.getElementById('main');

audioPrompt.addEventListener('click', () => {
  audioPrompt.style.opacity = '0';
  audioPrompt.style.pointerEvents = 'none';
  setTimeout(() => {
    audioPrompt.style.display = 'none';
    mainEl.classList.remove('hidden');
    startAudio();
    startTypewriter();
    loadProjects();
  }, 800);
});

// ── PHONK AUDIO ENGINE ──
let audioCtx = null;

function startAudio() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  playPhonkLoop();
}

function playPhonkLoop() {
  if (!audioCtx) return;

  // Dark phonk drum pattern using Web Audio API
  const bpm = 140;
  const step = (60 / bpm) / 2; // 8th notes
  const steps = 16;
  let now = audioCtx.currentTime + 0.1;

  // Pattern: kick, snare, hihat
  const pattern = {
    kick:  [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,1,0],
    snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
    hihat: [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0],
  };

  function scheduleBar(startTime) {
    for (let i = 0; i < steps; i++) {
      const t = startTime + i * step;
      if (pattern.kick[i])  playKick(t);
      if (pattern.snare[i]) playSnare(t);
      if (pattern.hihat[i]) playHihat(t);
    }
    // Dark bass drone
    playBass(startTime, steps * step);
  }

  function playKick(t) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(35, t + 0.3);
    gain.gain.setValueAtTime(1.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.start(t); osc.stop(t + 0.4);
  }

  function playSnare(t) {
    // Noise burst
    const bufSize = audioCtx.sampleRate * 0.15;
    const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let j = 0; j < bufSize; j++) data[j] = Math.random() * 2 - 1;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.value = 2000; filter.Q.value = 0.5;
    src.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
    gain.gain.setValueAtTime(0.55, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    src.start(t); src.stop(t + 0.15);
  }

  function playHihat(t) {
    const bufSize = audioCtx.sampleRate * 0.04;
    const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let j = 0; j < bufSize; j++) data[j] = Math.random() * 2 - 1;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'highpass'; filter.frequency.value = 7000;
    src.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    src.start(t); src.stop(t + 0.04);
  }

  function playBass(t, duration) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 120;
    osc.type = 'sawtooth';
    osc.frequency.value = 55; // dark sub bass A1
    osc.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
    gain.gain.setValueAtTime(0.35, t);
    gain.gain.setValueAtTime(0.35, t + duration - 0.05);
    gain.gain.linearRampToValueAtTime(0, t + duration);
    osc.start(t); osc.stop(t + duration);
  }

  const barDuration = steps * step;
  scheduleBar(now);

  // Loop
  setTimeout(() => {
    if (audioCtx && audioCtx.state !== 'closed') playPhonkLoop();
  }, barDuration * 1000 - 100);
}

// ── TYPEWRITER ──
const lines = [
  'access granted.',
  'programmer. hacker. phantom.',
  'C++ | Python | Shell | HTML',
  'you were never supposed to find this.',
  'system: online.',
];
let lineIdx = 0;
let charIdx = 0;
let deleting = false;
const tw = document.getElementById('typewriter');

function startTypewriter() {
  typeLoop();
}

function typeLoop() {
  const current = lines[lineIdx];

  if (!deleting) {
    charIdx++;
    tw.textContent = current.slice(0, charIdx);
    if (charIdx === current.length) {
      deleting = true;
      setTimeout(typeLoop, 2400);
      return;
    }
  } else {
    charIdx--;
    tw.textContent = current.slice(0, charIdx);
    if (charIdx === 0) {
      deleting = false;
      lineIdx = (lineIdx + 1) % lines.length;
      setTimeout(typeLoop, 400);
      return;
    }
  }
  setTimeout(typeLoop, deleting ? 40 : 70);
}

// ── PROJECTS (localStorage) ──
function loadProjects() {
  const saved = JSON.parse(localStorage.getItem('b0hd4n_projects') || '[]');
  saved.forEach(p => renderProject(p));
}

function saveProjects() {
  const cards = [...document.querySelectorAll('.project-card[data-id]')];
  const data = cards.map(c => ({
    id:   c.dataset.id,
    name: c.querySelector('.proj-name').textContent,
    desc: c.querySelector('.proj-desc').textContent,
    link: c.querySelector('.proj-link')?.href || '',
  }));
  localStorage.setItem('b0hd4n_projects', JSON.stringify(data));
}

function renderProject(p) {
  const grid = document.getElementById('projects-grid');
  const addCard = grid.querySelector('.add-card');
  const card = document.createElement('div');
  card.className = 'project-card';
  card.dataset.id = p.id;
  card.innerHTML = `
    <div class="proj-name">&gt; ${p.name}</div>
    <div class="proj-desc">${p.desc}</div>
    ${p.link ? `<a class="proj-link" href="${p.link}" target="_blank">[open]</a>` : ''}
  `;
  grid.insertBefore(card, addCard);
}

function showAddProject() {
  document.getElementById('add-modal').classList.remove('hidden');
  document.getElementById('proj-name').focus();
}

function closeModal() {
  document.getElementById('add-modal').classList.add('hidden');
  document.getElementById('proj-name').value = '';
  document.getElementById('proj-desc').value = '';
  document.getElementById('proj-link').value = '';
}

function addProject() {
  const name = document.getElementById('proj-name').value.trim();
  const desc = document.getElementById('proj-desc').value.trim();
  const link = document.getElementById('proj-link').value.trim();
  if (!name) return;

  const p = { id: Date.now().toString(), name, desc, link };
  renderProject(p);
  saveProjects();
  closeModal();
}

// Enter key in modal
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
  if (e.key === 'Enter' && !document.getElementById('add-modal').classList.contains('hidden')) {
    addProject();
  }
});

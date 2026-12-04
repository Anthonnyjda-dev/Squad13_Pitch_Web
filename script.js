const slides = [...document.querySelectorAll('.slide')];
const progress = document.querySelector('.progress');
const progressFill = document.querySelector('#progressFill');
const counter = document.querySelector('#counter');
const prev = document.querySelector('#prev');
const next = document.querySelector('#next');
const full = document.querySelector('#fullscreen');
let current = 0;
const pad = n => String(n).padStart(2, '0');

function show(index, { updateHash = true } = {}) {
  const target = Math.max(0, Math.min(slides.length - 1, index));
  if (target === current && slides[target].classList.contains('active')) return;
  current = target;
  slides.forEach((slide, i) => {
    slide.classList.toggle('active', i === current);
    slide.classList.toggle('past', i < current);
    slide.setAttribute('aria-hidden', String(i !== current));
    if (i !== current) slide.scrollTop = 0;
  });
  counter.textContent = `${pad(current + 1)} / ${pad(slides.length)}`;
  progressFill.style.width = `${(current + 1) / slides.length * 100}%`;
  progress.setAttribute('aria-valuenow', String(current + 1));
  prev.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  document.title = `${slides[current].getAttribute('aria-label')} — Squad 13`;
  if (updateHash) history.replaceState(null, '', `#slide-${current + 1}`);
}

prev.addEventListener('click', () => show(current - 1));
next.addEventListener('click', () => show(current + 1));
document.addEventListener('keydown', e => {
  if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (['ArrowRight','ArrowDown','PageDown',' '].includes(e.key)) { e.preventDefault(); show(current + 1); }
  else if (['ArrowLeft','ArrowUp','PageUp'].includes(e.key)) { e.preventDefault(); show(current - 1); }
  else if (e.key === 'Home') { e.preventDefault(); show(0); }
  else if (e.key === 'End') { e.preventDefault(); show(slides.length - 1); }
  else if (e.key.toLowerCase() === 'f') toggleFullscreen();
});

let startX = 0, startY = 0;
document.addEventListener('touchstart', e => { startX = e.changedTouches[0].clientX; startY = e.changedTouches[0].clientY; }, { passive: true });
document.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - startX;
  const dy = e.changedTouches[0].clientY - startY;
  if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) show(current + (dx < 0 ? 1 : -1));
}, { passive: true });

document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.style.setProperty('--pointer-x', `${(e.clientX / innerWidth - .5) * 22}px`);
  document.documentElement.style.setProperty('--pointer-y', `${(e.clientY / innerHeight - .5) * 22}px`);
});

async function toggleFullscreen() {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { /* unsupported browser */ }
}
full.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', () => full.setAttribute('aria-label', document.fullscreenElement ? 'Sair da tela cheia' : 'Entrar em tela cheia'));
window.addEventListener('hashchange', () => {
  const match = /^#slide-(\d+)$/.exec(location.hash);
  if (match) show(Number(match[1]) - 1, { updateHash: false });
});

const picker = document.querySelector('#videoFile');
let videoURL = null;
document.querySelector('#pickVideo').addEventListener('click', () => picker.click());
picker.addEventListener('change', () => {
  const file = picker.files?.[0];
  if (!file) return;
  if (videoURL) URL.revokeObjectURL(videoURL);
  videoURL = URL.createObjectURL(file);
  const inner = document.querySelector('#demoInner');
  inner.replaceChildren();
  const video = document.createElement('video');
  video.src = videoURL;
  video.controls = true;
  video.playsInline = true;
  video.setAttribute('aria-label', 'Gravação da demonstração');
  inner.classList.add('has-video');
  inner.append(video);
});
window.addEventListener('beforeunload', () => { if (videoURL) URL.revokeObjectURL(videoURL); });

const match = /^#slide-(\d+)$/.exec(location.hash);
show(match ? Number(match[1]) - 1 : 0, { updateHash: false });

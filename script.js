// The moving pictures on the first screen can be stopped, and stay still for people who ask for less motion.
const films = [...document.querySelectorAll('.half video')];
const motion = document.getElementById('motion');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let wanted = !calm.matches, seen = true;

function run() {
  for (const film of films) wanted && seen ? film.play().catch(() => {}) : film.pause();
  motion.textContent = wanted ? 'Pause video' : 'Play video';
}
motion.addEventListener('click', () => { wanted = !wanted; run(); });
calm.addEventListener('change', () => { wanted = !calm.matches; run(); });
new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; run(); }).observe(document.querySelector('.z'));

const player = document.getElementById('player');
const video = player.querySelector('video');
for (const button of document.querySelectorAll('[data-trailer]')) {
  button.addEventListener('click', () => {
    video.poster = button.dataset.poster;
    video.src = button.dataset.trailer;
    player.setAttribute('aria-label', button.dataset.name);
    player.showModal();
    video.play().catch(() => {});
  });
}
document.getElementById('close').addEventListener('click', () => player.close());
player.addEventListener('click', event => { if (event.target === player) player.close(); });
player.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); });

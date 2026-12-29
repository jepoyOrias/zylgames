// ---- The first screen shows one game at a time and moves on when its film ends ----
const hero = document.querySelector('.hero');
const slides = [...document.querySelectorAll('.slide')];
const films = slides.map(slide => slide.querySelector('video'));
const picks = [...document.querySelectorAll('[data-slide]')];
const motion = document.getElementById('motion');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let shown = 0, moving = !calm.matches, inView = true;

function run() {
  films.forEach((film, i) => i === shown && moving && inView ? film.play().catch(() => {}) : film.pause());
  hero.classList.toggle('still', !moving);
  motion.setAttribute('aria-label', moving ? 'Pause the video' : 'Play the video');
}

function show(next) {
  if (next !== shown) films[next].currentTime = 0;
  shown = next;
  slides.forEach((slide, i) => slide.classList.toggle('on', i === shown));
  picks.forEach((pick, i) => pick.setAttribute('aria-pressed', i === shown));
  run();
}

picks.forEach((pick, i) => pick.addEventListener('click', () => show(i)));
motion.addEventListener('click', () => { moving = !moving; run(); });
calm.addEventListener('change', () => { moving = !calm.matches; run(); });
films.forEach((film, i) => {
  film.addEventListener('timeupdate', () => picks[i].style.setProperty('--done', film.duration ? film.currentTime / film.duration : 0));
  film.addEventListener('ended', () => {
    // Never take a button away from someone who is about to press it.
    if (slides[i].contains(document.activeElement)) { film.currentTime = 0; run(); } else show((i + 1) % slides.length);
  });
});
new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; run(); }).observe(hero);

const bar = document.querySelector('.top');
const colour = () => bar.classList.toggle('solid', scrollY > innerHeight * 0.6);
addEventListener('scroll', colour, { passive: true });
colour();

// ---- Trailers ----
const player = document.getElementById('player');
const video = player.querySelector('video');
const names = { gagambuild: 'Gagambuild trailer', 'the-unseen': 'The Unseen trailer' };
for (const button of document.querySelectorAll('[data-trailer]')) {
  button.addEventListener('click', () => {
    const game = button.dataset.trailer;
    video.poster = `media/${game}-poster.jpg`;
    video.src = `media/${game}-trailer.mp4`;
    player.setAttribute('aria-label', names[game]);
    player.showModal();
    films[shown].pause();
    video.play().catch(() => {});
  });
}
document.getElementById('close').addEventListener('click', () => player.close());
player.addEventListener('click', event => { if (event.target === player) player.close(); });
player.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); run(); });

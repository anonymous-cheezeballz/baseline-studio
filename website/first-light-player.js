const flFilm = document.querySelector('#first-light-film');
const flPlay = document.querySelector('#first-light-play');
if (flFilm && flPlay) {
  flFilm.controls = false;
  flPlay.hidden = false;
  flPlay.addEventListener('click', () => {
    flFilm.controls = true;
    flPlay.hidden = true;
    flFilm.focus({ preventScroll: true });
    flFilm.play().catch(() => {
      // Native controls remain available if playback is declined.
    });
  });
}

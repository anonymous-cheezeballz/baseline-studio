(() => {
  const stage = document.querySelector(".hero-study");
  const pin = stage?.querySelector(".hp-hero-pin");
  const video = stage?.querySelector(".hero-study-video");
  if (!stage || !pin || !video) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = x => Math.max(0, Math.min(1, x));
  let frame = 0;
  let ready = false;
  let failed = false;

  function draw() {
    frame = 0;
    if (!ready || failed || reduced.matches || document.hidden || video.seeking) return;
    const bounds = stage.getBoundingClientRect();
    const travel = Math.max(1, bounds.height - pin.getBoundingClientRect().height);
    const progress = clamp(-bounds.top / travel);
    // Reserve the last stretch of scroll for the film's finished wordmark.
    const time = clamp(progress / .94) * Math.max(0, video.duration - 2 / 30);
    if (Number.isFinite(time) && Math.abs(video.currentTime - time) > 1 / 60) video.currentTime = time;
  }

  const queue = () => { if (!frame && ready && !failed && !reduced.matches && !document.hidden) frame = requestAnimationFrame(draw); };
  function mode() {
    const enabled = !reduced.matches && !failed;
    stage.classList.toggle("is-active", enabled && ready);
    if (enabled && !video.getAttribute("src")) video.src = video.dataset.src;
    if (enabled) queue();
    else if (frame) { cancelAnimationFrame(frame); frame = 0; }
  }

  video.addEventListener("loadeddata", () => { ready = true; mode(); });
  video.addEventListener("seeked", queue);
  video.addEventListener("error", () => { failed = true; mode(); });
  addEventListener("scroll", queue, {passive:true});
  addEventListener("resize", queue);
  addEventListener("pageshow", mode);
  document.addEventListener("visibilitychange", queue);
  reduced.addEventListener("change", mode);
  mode();
})();

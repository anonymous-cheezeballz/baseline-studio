(() => {
  const stage = document.querySelector(".hero-study");
  const pin = stage?.querySelector(".hp-hero-pin");
  const video = stage?.querySelector(".hero-study-video");
  if (!stage || !pin || !video) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const compact = matchMedia("(max-width: 760px), (max-height: 540px) and (hover: none) and (pointer: coarse)");
  const clamp = x => Math.max(0, Math.min(1, x));
  let frame = 0;
  let ready = false;
  let failed = false;

  function draw() {
    frame = 0;
    if (!ready || failed || compact.matches || reduced.matches || document.hidden || video.seeking) return;
    const bounds = stage.getBoundingClientRect();
    const travel = Math.max(1, bounds.height - pin.getBoundingClientRect().height);
    const progress = clamp(-bounds.top / travel);
    // Get through the opening move sooner; give the wide reveal room to settle.
    const story = progress < .36 ? .50 * progress / .36
      : progress < .87 ? .50 + .50 * (progress - .36) / .51 : 1;
    const time = clamp(story) * Math.max(0, video.duration - 1 / 60);
    if (Number.isFinite(time) && Math.abs(video.currentTime - time) > 1 / 60) video.currentTime = time;
  }

  const queue = () => { if (!frame && ready && !failed && !compact.matches && !reduced.matches && !document.hidden) frame = requestAnimationFrame(draw); };
  function mode() {
    const enabled = !compact.matches && !reduced.matches && !navigator.connection?.saveData && !failed;
    stage.classList.toggle("can-scrub", enabled && ready);
    stage.classList.toggle("is-active", enabled && ready);
    if (enabled && !video.getAttribute("src")) {
      const requested = [...video.querySelectorAll("source[data-src]")]
        .find(source => !source.media || matchMedia(source.media).matches);
      if (requested) video.src = requested.dataset.src;
    }
    if (enabled) queue();
    else if (frame) { cancelAnimationFrame(frame); frame = 0; }
  }

  const markReady = () => { if (!ready && video.readyState >= 2) { ready = true; mode(); } };
  video.addEventListener("loadeddata", markReady);
  video.addEventListener("canplay", markReady);
  video.addEventListener("seeked", queue);
  video.addEventListener("error", () => { failed = true; mode(); });
  addEventListener("scroll", queue, {passive:true});
  addEventListener("resize", queue);
  addEventListener("pageshow", mode);
  document.addEventListener("visibilitychange", queue);
  reduced.addEventListener("change", mode);
  compact.addEventListener("change", mode);
  mode();
})();

(() => {
  const stage = document.querySelector(".hero-study");
  const pin = stage?.querySelector(".hp-hero-pin");
  if (!stage || !pin) return;

  const simplified = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  let raf = 0;

  function draw() {
    raf = 0;
    if (simplified.matches) return;
    const bounds = stage.getBoundingClientRect();
    const travel = Math.max(1, bounds.height - pin.getBoundingClientRect().height);
    const p = clamp(-bounds.top / travel);
    const pass = smooth((p - .02) / .78);
    const light = smooth((p - .12) / .66);
    const settle = smooth((p - .76) / .24);
    stage.style.setProperty("--sweep", `${-44 + 86 * pass}%`);
    stage.style.setProperty("--energy", (.31 + .62 * light).toFixed(3));
    stage.style.setProperty("--scatter", (.65 + .29 * light - .75 * settle).toFixed(3));
  }

  const queue = () => { if (!raf && !simplified.matches) raf = requestAnimationFrame(draw); };
  function mode() {
    stage.classList.toggle("is-active", !simplified.matches);
    if (simplified.matches) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      for (const key of ["--sweep","--energy","--scatter"]) stage.style.removeProperty(key);
    } else queue();
  }

  addEventListener("scroll", queue, {passive:true});
  addEventListener("resize", queue);
  addEventListener("pageshow", mode);
  simplified.addEventListener("change", mode);
  mode();
})();

(() => {
  const stage = document.querySelector(".hero-study");
  const scene = stage?.querySelector(".hero-study-scene");
  const pin = stage?.querySelector(".hp-hero-pin");
  const manifest = scene?.querySelector("#mobile-hero-frames");
  const assets = [...(manifest?.content.querySelectorAll("[data-src]") ?? [])]
    .map(item => item.dataset.src);
  if (!stage || !scene || !pin || assets.length !== 6) return;

  const phone = matchMedia("(max-width: 760px), (max-height: 540px) and (hover: none) and (pointer: coarse)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const saveData = () => Boolean(navigator.connection?.saveData);
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 270;
  canvas.className = "hero-study-mobile-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("2d", {alpha:false});
  if (!context) return;
  scene.append(canvas);

  const perStrip = 12, last = assets.length * perStrip - 1;
  const clamp = x => Math.min(1, Math.max(0, x));
  const eligible = () => phone.matches && !reduced.matches && !saveData();
  let strips = null, loading = false, failed = false, pending = 0, visibleFrame = -1;

  function paint(n) {
    if (!strips || n === visibleFrame) return;
    const tile = n % perStrip;
    context.drawImage(strips[Math.floor(n / perStrip)],
      (tile % 4) * canvas.width, Math.floor(tile / 4) * canvas.height,
      canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
    visibleFrame = n;
    canvas.dataset.frame = n;
  }

  function update() {
    pending = 0;
    if (!eligible() || !strips || document.hidden) return;
    const bounds = stage.getBoundingClientRect();
    if (!stage.classList.contains("mobile-frames-ready")) {
      // Start painting only while the camera is still in view.
      if (bounds.top < -Math.min(96, scene.offsetHeight / 3)) return;
      paint(0);
      stage.classList.add("mobile-frames-ready");
    }
    // Measure the actual sticky runway, not the height of the picture.
    // Finish before it releases so the complete mark is visible on screen.
    const travel = Math.max(1, stage.offsetHeight - pin.offsetHeight);
    const progress = clamp(-bounds.top / travel);
    const story = progress < .28 ? .50 * progress / .28
      : progress < .68 ? .50 + .50 * (progress - .28) / .40 : 1;
    paint(Math.round(last * clamp(story)));
  }

  const queue = () => {
    if (!pending && strips && eligible() && !document.hidden) pending = requestAnimationFrame(update);
  };

  function strip(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const timer = setTimeout(() => reject(new Error("Image load exceeded budget")), 7000);
      img.onload = () => {
        if (img.naturalWidth !== 1920 || img.naturalHeight !== 810) {
          clearTimeout(timer);
          reject(new Error("Invalid frame strip"));
          return;
        }
        const decoded = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
        decoded.then(() => { clearTimeout(timer); resolve(img); });
      };
      img.onerror = () => {
        clearTimeout(timer);
        reject(new Error("Frame strip unavailable"));
      };
      img.src = new URL(url, document.baseURI).href;
    });
  }

  function mode() {
    if (!eligible()) {
      stage.classList.remove("mobile-frames-ready");
      visibleFrame = -1;
      if (pending) { cancelAnimationFrame(pending); pending = 0; }
      return;
    }
    if (strips) { queue(); return; }
    if (loading || failed || document.hidden) return;
    loading = true;
    Promise.all(assets.map(strip)).then(loaded => {
      strips = loaded;
      queue();
    }).catch(() => {
      failed = true;
      stage.classList.remove("mobile-frames-ready");
    }).finally(() => { loading = false; });
  }

  const listen = q => q.addEventListener ? q.addEventListener("change", mode) : q.addListener(mode);
  listen(phone);
  listen(reduced);
  addEventListener("scroll", queue, {passive:true});
  addEventListener("resize", mode);
  addEventListener("pageshow", mode);
  document.addEventListener("visibilitychange", mode);
  mode();
})();

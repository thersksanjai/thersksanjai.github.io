(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduceMotion.matches) return;

  const canvas = document.createElement("canvas");
  canvas.className = "page-snow";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return;

  let width = 0;
  let height = 0;
  let ratio = 1;
  let flakes = [];
  let frame = 0;
  let previousTime = 0;
  const random = (min, max) => min + Math.random() * (max - min);

  const makeFlake = (x = random(0, width), y = random(-height, height)) => {
    const depth = Math.random();
    return {
      x, y,
      radius: 0.45 + depth * 2.2,
      speed: 0.45 + depth * 1.35,
      drift: random(-0.3, 0.3),
      phase: random(0, Math.PI * 2),
      opacity: 0.22 + depth * 0.56,
      blur: depth > 0.78 ? random(1.2, 2.8) : 0
    };
  };

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(260, Math.max(90, Math.round(width * height / 6200)));
    flakes = Array.from({ length: count }, () => makeFlake());
  };

  const draw = (time) => {
    if (document.hidden) return;
    const step = previousTime ? Math.min((time - previousTime) / 16.67, 2) : 1;
    previousTime = time;
    context.clearRect(0, 0, width, height);
    const broadWind = Math.sin(time / 5200) * 0.2;

    for (const flake of flakes) {
      flake.y += flake.speed * step;
      flake.x += (flake.drift + Math.sin(time / 1900 + flake.phase) * 0.24 + broadWind) * step;
      if (flake.y > height + 8) {
        flake.y = -8;
        flake.x = random(0, width);
      }
      if (flake.x < -8) flake.x = width + 8;
      if (flake.x > width + 8) flake.x = -8;

      context.beginPath();
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      if (flake.blur) {
        context.shadowBlur = flake.blur * ratio;
        context.shadowColor = "rgba(255,255,255,.65)";
      } else {
        context.shadowBlur = 0;
      }
      context.fillStyle = `rgba(255,255,255,${flake.opacity})`;
      context.fill();
    }
    context.shadowBlur = 0;
    frame = window.requestAnimationFrame(draw);
  };

  const start = () => {
    window.cancelAnimationFrame(frame);
    previousTime = 0;
    if (!document.hidden && !reduceMotion.matches) frame = window.requestAnimationFrame(draw);
  };
  resize();
  start();
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", start);
  reduceMotion.addEventListener?.("change", () => {
    if (reduceMotion.matches) {
      window.cancelAnimationFrame(frame);
      context.clearRect(0, 0, width, height);
    } else start();
  });
})();

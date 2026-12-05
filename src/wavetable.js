(() => {
  const canvas = document.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  const tau = 2 * Math.PI,
    points = [],
    view = [-0.55, 0.59, -0.13];
  let [yaw, pitch] = view,
    frame = 0;
  const rows = 62,
    samples = 201;
  function wavetable() {
    for (let j = 0; j < rows; j++) {
      const mix = j / (rows - 1);
      for (let i = 0; i < samples; i++) {
        const u = i / (samples - 1),
          t = tau * u;
        const fundamental = Math.sin(t - 0.9 + mix * 1.8);
        const second = Math.sin(2 * t + mix * 4.1);
        const third = Math.sin(3 * t - mix * 3.4);
        const y =
          1.48 * fundamental + 0.95 * mix * second + 0.65 * (1 - mix) * third;
        points.push([(u - 0.5) * 6.6, -y, (mix - 0.5) * 4.8]);
      }
    }
  }
  function drawTable(p, w, h) {
    let l = Infinity,
      r = -Infinity,
      t = Infinity,
      b = -Infinity;
    for (const [x, y] of p) {
      l = Math.min(l, x);
      r = Math.max(r, x);
      t = Math.min(t, y);
      b = Math.max(b, y);
    }
    const scale = Math.min((w - 14) / (r - l), (h - 18) / (b - t));
    ctx.translate(w / 2 - ((l + r) * scale) / 2, h / 2 - ((t + b) * scale) / 2);
    ctx.scale(scale, scale);
    ctx.lineJoin = "round";
    const reverse = Math.cos(yaw) * Math.cos(pitch) < 0;
    function trace(row, backwards, begin) {
      for (let i = 0; i < samples; i++) {
        const [x, y] = p[row * samples + (backwards ? samples - 1 - i : i)];
        if (begin && i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    for (let j = 0; j < rows; j++) {
      const row = reverse ? rows - 1 - j : j;
      if (j) {
        ctx.beginPath();
        trace(row + (reverse ? 1 : -1), false, true);
        trace(row, true, false);
        ctx.fillStyle = "#f2f4ff";
        ctx.fill();
        ctx.strokeStyle = "#2349fa";
        ctx.lineWidth = Math.max(0.85, w / 400) / scale;
        ctx.stroke();
      }
      ctx.beginPath();
      trace(row, false, true);
      ctx.strokeStyle = "#1739ee";
      ctx.lineWidth = Math.max(1.1, w / 302) / scale;
      ctx.stroke();
    }
  }
  const turn = (a, b, t) => [
    a * Math.cos(t) - b * Math.sin(t),
    a * Math.sin(t) + b * Math.cos(t),
  ];
  function draw() {
    frame = 0;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 2.5);
    if (
      canvas.width !== Math.round(w * d) ||
      canvas.height !== Math.round(h * d)
    ) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(d, d);
    const p = points.map(([x, y, z]) => {
      [x, z] = turn(x, z, yaw);
      [y, z] = turn(y, z, pitch);
      [x, y] = turn(x, y, view[2]);
      return [x, y, z];
    });
    drawTable(p, w, h);
  }
  function invalidate() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  wavetable();
  draw();
  new ResizeObserver(invalidate).observe(canvas);
  let start;
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    start = [e.clientX, e.clientY, yaw, pitch];
  };
  canvas.onpointermove = (e) => {
    if (!start || !canvas.hasPointerCapture(e.pointerId)) return;
    yaw = start[2] + (e.clientX - start[0]) * 0.011;
    pitch = start[3] + (e.clientY - start[1]) * 0.011;
    invalidate();
  };
  canvas.onlostpointercapture = () => {
    start = null;
  };
  canvas.onkeydown = (e) => {
    switch (e.key) {
      case "ArrowLeft":
        yaw -= 0.15;
        break;
      case "ArrowRight":
        yaw += 0.15;
        break;
      case "ArrowUp":
        pitch -= 0.15;
        break;
      case "ArrowDown":
        pitch += 0.15;
        break;
      case "Home":
        [yaw, pitch] = view;
        break;
      default:
        return;
    }
    e.preventDefault();
    e.stopPropagation();
    invalidate();
  };
})();

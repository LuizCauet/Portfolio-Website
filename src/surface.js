export function createRenderer(canvas, bank, roll) {
  const ctx = canvas.getContext("2d");
  const rows = bank.length;
  const points = [];
  // Each pair of intervals defines one of 25 smooth curves per wave.
  const samples = 51;
  function wavetable() {
    bank.forEach((values, j) => {
      for (let i = 0; i < samples; i++) {
        points.push([
          (i / (samples - 1) - 0.5) * 6.6,
          -values[Math.round((i * values.length) / (samples - 1)) % values.length],
          (j / (rows - 1) - 0.5) * 4.8,
        ]);
      }
    });
  }
  function drawTable(p, w, h, yaw, pitch, selected) {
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
    // Fit each curve through its start, midpoint and end.
    function trace(row, backwards = false) {
      const step = backwards ? -2 : 2;
      let i = row * samples + (backwards ? samples - 1 : 0);
      const end = i + (backwards ? 1 - samples : samples - 1);
      if (backwards) ctx.lineTo(...p[i]);
      else ctx.moveTo(...p[i]);
      for (; i !== end; i += step) {
        const a = p[i], mid = p[i + step / 2], b = p[i + step];
        ctx.quadraticCurveTo(
          2 * mid[0] - (a[0] + b[0]) / 2,
          2 * mid[1] - (a[1] + b[1]) / 2,
          b[0], b[1],
        );
      }
    }
    ctx.fillStyle = "#f2f4ff";
    ctx.strokeStyle = "#2349fa";
    ctx.lineWidth = Math.max(1.1, w / 302) / scale;
    const direction = reverse ? -1 : 1;
    for (let j = 0; j < rows; j++) {
      const row = reverse ? rows - 1 - j : j;
      if (j < rows - 1) {
        ctx.beginPath();
        trace(row);
        trace(row + direction, true);
        ctx.fill();
      }
      // Adjacent strips share an edge. Paint each wave only once.
      ctx.beginPath();
      trace(row);
      ctx.stroke();
    }
    // The ends vary linearly with the harmonic mix, so two lines close the sides.
    ctx.beginPath();
    for (const offset of [0, samples - 1]) {
      ctx.moveTo(...p[offset]);
      ctx.lineTo(...p[(rows - 1) * samples + offset]);
    }
    ctx.lineWidth = Math.max(0.85, w / 400) / scale;
    ctx.stroke();
    // Show the entire selected cycle even where another row passes in front.
    ctx.beginPath();
    trace(selected);
    ctx.strokeStyle = "#fafaf7";
    ctx.lineWidth = 5 / scale;
    ctx.stroke();
    ctx.strokeStyle = "#141516";
    ctx.lineWidth = 2.3 / scale;
    ctx.stroke();
  }
  wavetable();
  // Reuse the projected samples across frames as the surface turns.
  const projected = points.map(() => [0, 0]);
  const cr = Math.cos(roll), sr = Math.sin(roll);
  return function render({ w, h, d, yaw, pitch, selected }) {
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
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    for (let i = 0; i < points.length; i++) {
      const [x, y, z] = points[i];
      const horizontal = x * cy - z * sy;
      const vertical = y * cp - (x * sy + z * cy) * sp;
      projected[i][0] = horizontal * cr - vertical * sr;
      projected[i][1] = horizontal * sr + vertical * cr;
    }
    drawTable(projected, w, h, yaw, pitch, selected);
  };
}

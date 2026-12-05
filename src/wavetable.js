import { makeWave } from "./signal.js";
import { createPlayer } from "./voice.js";
(() => {
  const canvas = document.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  const points = [],
    view = [-0.55, 0.59, -0.13];
  let [yaw, pitch] = view,
    frame = 0;
  const slider = document.querySelector("#wave"),
    button = document.querySelector("#listen");
  const rows = Number(slider.max),
    bank = Array.from({ length: rows }, (_, i) => makeWave(i / (rows - 1)));
  const samples = bank[0].length + 1;
  const selected = () => Number(slider.value) - 1;
  const wave = () => bank[selected()];
  function wavetable() {
    bank.forEach((values, j) => {
      for (let i = 0; i < samples; i++) {
        points.push([
          (i / (samples - 1) - 0.5) * 6.6,
          -values[i % values.length],
          (j / (rows - 1) - 0.5) * 4.8,
        ]);
      }
    });
  }
  function playing(active) {
    button.dataset.playing = String(active);
    button.setAttribute(
      "aria-label",
      active ? "Stop note" : "Play a four-second note",
    );
    button.querySelector("span").textContent = active ? "Stop" : "Play";
    button
      .querySelector("path")
      .setAttribute("d", active ? "M3 3H13V13H3Z" : "M4 2L14 8 4 14Z");
  }
  const player = createPlayer(() => playing(false));
  button.onclick = async () => {
    if (button.dataset.playing === "true") {
      player.stop();
      return;
    }
    const error = document.querySelector("#audio-error");
    error.textContent = "";
    playing(true);
    try {
      await player.play(wave);
    } catch {
      player.stop();
      error.textContent =
        "Audio is unavailable in this browser. You can still inspect the waves.";
    }
  };
  window.addEventListener("pagehide", player.stop);
  window.addEventListener("hashchange", player.stop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) player.stop();
  });
  function update() {
    document.querySelector("#number").textContent = slider.value.padStart(
      2,
      "0",
    );
    slider.setAttribute(
      "aria-valuetext",
      "Wave " + slider.value + " of " + rows,
    );
    player.change(wave());
    invalidate();
  }
  slider.oninput = update;
  window.addEventListener("pageshow", update);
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
    // Show the entire selected cycle even where another row passes in front.
    ctx.beginPath();
    trace(selected(), false, true);
    ctx.strokeStyle = "#fafaf7";
    ctx.lineWidth = 5 / scale;
    ctx.stroke();
    ctx.strokeStyle = "#141516";
    ctx.lineWidth = 2.3 / scale;
    ctx.stroke();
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

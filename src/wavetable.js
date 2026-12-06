import { createRenderer } from "./surface.js";
import { makeWave } from "./signal.js";
import { createPlayer } from "./voice.js";
(() => {
  const canvas = document.querySelector("canvas");
  const view = [-0.55, 0.59, -0.13];
  let [yaw, pitch] = view,
    frame = 0;
  const slider = document.querySelector("#wave"),
    button = document.querySelector("#listen");
  const rows = Number(slider.max),
    bank = Array.from({ length: rows }, (_, i) => makeWave(i / (rows - 1)));
  const selected = () => Number(slider.value) - 1;
  const wave = () => bank[selected()];
  const spin = document.querySelector("#spin");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const radiansPerMs = (2 * Math.PI) / 30000;
  let spinning = !reducedMotion.matches;
  let visible = false;
  let start = null;
  let previousTime = null;

  function syncSpin() {
    spin.textContent = spinning ? "Pause spin" : "Start spin";
    previousTime = null;
    invalidate();
  }
  spin.hidden = false;
  spin.onclick = () => {
    spinning = !spinning;
    syncSpin();
  };
  reducedMotion.addEventListener("change", () => {
    spinning = !reducedMotion.matches;
    syncSpin();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncSpin();
  }).observe(canvas);
  document.addEventListener("visibilitychange", syncSpin);
  window.addEventListener("hashchange", syncSpin);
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
  // Keep at most one pending view. A slow frame should never queue old drag positions.
  function surfaceRenderer() {
    if (!canvas.transferControlToOffscreen || typeof Worker === "undefined") {
      const paint = createRenderer(canvas, bank, view[2]);
      return (pose) => {
        const before = performance.now();
        paint(pose);
        measureFrame(performance.now() - before);
      };
    }

    const worker = new Worker(new URL("./surface-worker.js", import.meta.url), {
      type: "module",
    });
    const surface = canvas.transferControlToOffscreen();
    worker.postMessage({ canvas: surface, bank, roll: view[2] }, [surface]);
    let busy = false;
    let sentAt = 0;
    let pending = null;
    function send(pose) {
      if (busy) {
        pending = pose;
        return;
      }
      sentAt = performance.now();
      busy = true;
      worker.postMessage(pose);
    }
    worker.onmessage = () => {
      measureFrame(performance.now() - sentAt);
      busy = false;
      if (pending) {
        const latest = pending;
        pending = null;
        send(latest);
      }
    };
    return send;
  }
  let motionScale = 2.5;
  let measuredFrames = 0;
  let slowFrames = 0;
  const render = surfaceRenderer();

  // On slower canvases, trade a little pixel density for steadier motion.
  // Use full resolution again whenever the surface is still.
  function measureFrame(elapsed) {
    if (elapsed > 18) slowFrames++;
    if (++measuredFrames < 20) return;
    if (slowFrames >= 6)
      motionScale = Math.max(1, Math.min(devicePixelRatio, motionScale) * 0.75);
    measuredFrames = 0;
    slowFrames = 0;
  }

  function draw(time) {
    frame = 0;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const rotating = spinning && visible && !start &&
      !document.hidden && !document.querySelector("dialog[open]");
    if (rotating) {
      if (previousTime !== null) {
        const elapsed = time - previousTime;
        yaw += radiansPerMs * Math.min(elapsed, 64);
      }
      previousTime = time;
      invalidate();
    } else {
      previousTime = null;
    }
    const d = Math.min(devicePixelRatio || 1, rotating || start ? motionScale : 2.5);
    render({ w, h, d, yaw, pitch, selected: selected() });
  }
  function invalidate() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  syncSpin();
  new ResizeObserver(invalidate).observe(canvas);
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || start) return;
    canvas.setPointerCapture(e.pointerId);
    start = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch };
    previousTime = null;
  };
  canvas.onpointermove = (e) => {
    if (start?.id !== e.pointerId) return;
    yaw = start.yaw + (e.clientX - start.x) * 0.011;
    pitch = start.pitch + (e.clientY - start.y) * 0.011;
    invalidate();
  };
  function release(e) {
    if (start?.id !== e.pointerId) return;
    start = null;
    invalidate();
  }
  canvas.onpointerup = release;
  canvas.onpointercancel = release;
  canvas.onlostpointercapture = release;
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

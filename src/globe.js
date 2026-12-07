// Natural Earth 1:110m land sampled in two-degree latitude bands.
import bands from "./land.json";

const canvas = document.querySelector("#globe");
const ctx = canvas.getContext("2d");
const rad = Math.PI / 180;
const blue = "#2349fa";
function point(lat, lon) {
  const r = Math.cos(lat * rad);
  return [r * Math.sin(lon * rad), Math.sin(lat * rad), r * Math.cos(lon * rad)];
}
const land = bands.flatMap(([lat, ...lons]) => lons.map(lon => point(lat, lon)));
const cities = [
  point(-25.43, -49.27), // Curitiba
  point(-22.37, -41.79), // Macaé
  point(31.997, -102.08), // Midland
  point(29.76, -95.37), // Houston
  point(4.71, -74.07), // Bogotá
  point(36.97, -122.03), // Santa Cruz
];
// Geographic control points keep the three long routes visually separated.
const bends = [
  point(-29,-43), point(33,-38), point(37,-98),
  point(23,-75), point(5,-119),
];
const paths = cities.slice(1).map((end, i) =>
  Array.from({length: 81}, (_, j) => {
    const t = j / 80;
    const p = end.map((v, k) =>
      cities[i][k] * (1-t)**2 + 2*t*(1-t)*bends[i][k] + v*t*t);
    const length = Math.hypot(...p);
    return p.map(v => v / length);
  })
);

let lon = -81, lat = 10;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let elapsed = 0;
const durations = [850, 2450, 850, 1500, 2050];
function draw() {
  const size = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 3));
  if (!size) return;
  if (canvas.width !== size) canvas.width = canvas.height = size;
  ctx.setTransform(size / 360, 0, 0, size / 360, size / 2, size / 2);
  ctx.clearRect(-180, -180, 360, 360);
  const a = Math.cos(lon * rad), b = Math.sin(lon * rad);
  const c = Math.cos(lat * rad), d = Math.sin(lat * rad);
  function project([x, y, z]) {
    const depth = b * x + a * z;
    return [170 * (a * x - b * z), 170 * (d * depth - c * y), c * depth + d * y];
  }
  function dot(x, y, r) {
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }
  const shade = ctx.createRadialGradient(-65,-75,30,0,0,174);
  shade.addColorStop(0, "#ffffff");
  shade.addColorStop(0.8, "#f4f5f6");
  shade.addColorStop(1, "#e4e7eb");
  ctx.beginPath();
  dot(0,0,170);
  ctx.fillStyle = shade;
  ctx.fill();
  ctx.beginPath();
  for (const p of land) {
    const [x,y,z] = project(p);
    if (z > 0) dot(x,y,1.53 * Math.sqrt(z));
  }
  ctx.fillStyle = "#555b67";
  ctx.fill();
  ctx.beginPath();
  for (const path of paths) {
    let visible = false;
    for (const p of path) {
      const [x,y,z] = project(p);
      if (z >= 0) visible ? ctx.lineTo(x,y) : ctx.moveTo(x,y);
      visible = z >= 0;
    }
  }
  ctx.strokeStyle = "#2349faa0";
  ctx.lineWidth = 1.45;
  ctx.stroke();
  let time = elapsed % 8500;
  for (let i = 0; !reduced.matches && i < paths.length; i++) {
    if (time < durations[i]) {
      const path = paths[i];
      const pos = time / durations[i] * (path.length - 1);
      const j = Math.floor(pos);
      const p = path[j].map((v,k) => v + (path[j+1][k]-v)*(pos-j));
      const [x,y,z] = project(p);
      if (z >= 0) {
        ctx.beginPath();
        dot(x,y,7);
        ctx.fillStyle = "#2349fa30";
        ctx.fill();
        ctx.beginPath();
        dot(x,y,3);
        ctx.fillStyle = blue;
        ctx.fill();
      }
      break;
    }
    time -= durations[i];
  }
  for (const p of cities) {
    const [x,y,z] = project(p);
    if (z < 0) continue;
    ctx.beginPath();
    dot(x,y,4.7);
    ctx.strokeStyle = "white";
    ctx.stroke();
    ctx.fillStyle = blue;
    ctx.fill();
  }
}

function rotate(dx, dy) {
  lon += dx;
  lat = Math.max(-85, Math.min(85, lat + dy));
  draw();
}
let drag;
canvas.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  drag = e;
};
canvas.onpointermove = e => {
  if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
  const scale = 140 / canvas.clientWidth;
  rotate((drag.clientX - e.clientX) * scale, (e.clientY - drag.clientY) * scale);
  drag = e;
};
canvas.onlostpointercapture = () => { drag = null; };
canvas.onkeydown = e => {
  const delta = {
    ArrowLeft: [-8,0], ArrowRight: [8,0], ArrowUp: [0,8], ArrowDown: [0,-8],
    Home: [-81-lon,10-lat],
  }[e.key];
  if (!delta) return;
  e.preventDefault();
  rotate(...delta);
};
new ResizeObserver(draw).observe(canvas);

let visible = false, frame, previous;
function animate(now) {
  const dt = Math.min(now - (previous ?? now), 64);
  previous = now;
  if (!drag) {
    elapsed += dt;
    draw();
  }
  frame = requestAnimationFrame(animate);
}
function syncMotion() {
  cancelAnimationFrame(frame);
  previous = undefined;
  draw();
  if (visible && !document.hidden && !reduced.matches)
    frame = requestAnimationFrame(animate);
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncMotion();
}).observe(canvas);
document.addEventListener("visibilitychange", syncMotion);
reduced.addEventListener("change", syncMotion);

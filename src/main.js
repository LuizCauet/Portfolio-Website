import { renderEngineeringStudy } from "./studies.js";
import { order, card, icon } from "./cards.js";
import "./wavetable.js";
import { makeWave } from "./signal.js";
import signalSource from "./signal.js?raw";
import { projects } from "./projects.js";
const $ = (s) => document.querySelector(s);
const extra = {
  slugcollective: [
    [
      "Read the retry test",
      "https://github.com/LuizCauet/slug-collective/blob/a43db7545d0919c2ca794107fd43dd5bacd00720/tests/backend.test.js#L114-L123",
    ],
  ],
  resonance: [["Watch demo", "https://youtu.be/h_kILWrje5k"]],
  speko: [
    [
      "Watch demo",
      "https://www.linkedin.com/feed/update/urn:li:activity:7533802262373130240/",
    ],
  ],
  expression: [
    [
      "Experiment report",
      "https://github.com/LuizCauet/P6-CMPM146/blob/main/docs/EXPERIMENT_REPORT.md",
    ],
  ],
};
// The Resonance cover is a second view of the instrument, with the same selected row.
function waves() {
  const count = Number($("#wave").max);
  const lines = Array.from({ length: count }, (_, row) => {
    const mix = row / (count - 1),
      values = makeWave(mix);
    const d = Array.from({ length: 101 }, (_, i) => {
      const y = 210 + mix * 162 - values[(2 * i) % values.length] * 48;
      return (i ? "L" : "M") + i * 6 + " " + y.toFixed(1);
    }).join(" ");
    return '<path d="' + d + '"/>';
  });
  return (
    '<svg class="waves" viewBox="0 0 600 400" preserveAspectRatio="none">' +
    lines.join("") +
    "</svg>"
  );
}
const waveArt = waves();
for (const link of document.querySelectorAll("#cards .card")) {
  link.href = "#project/" + link.dataset.project;
}
function markWave() {
  for (const cover of document.querySelectorAll(".cover.resonance:not(:has(.waves))")) {
    cover.insertAdjacentHTML("beforeend", waveArt);
  }
  for (const cover of document.querySelectorAll(".waves")) {
    cover.querySelector(".selected")?.classList.remove("selected");
    cover.children[Number($("#wave").value) - 1]?.classList.add("selected");
  }
}
$("#wave").addEventListener("input", markWave);
window.addEventListener("pageshow", markWave);
let expanded = false;
const dialog = $("dialog");
$("#all").hidden = false;
function render() {
  $("#work h2").textContent = expanded ? "All projects" : "Selected work";
  $("#all").setAttribute("aria-expanded", String(expanded));
  $("#all").innerHTML = expanded
    ? "Show selected " + icon("left")
    : "All projects (6) " + icon("right");
  for (const item of [...$("#cards").children].slice(3)) item.hidden = !expanded;
  markWave();
}
$("#all").onclick = (e) => {
  expanded = !expanded;
  render();
  reveal($("#cards"), e.detail);
};
function reveal(el, pointer) {
  if (pointer && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    el.animate(
      [
        { opacity: 0.45, transform: "translateY(5px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 230, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
}
document.addEventListener(
  "keydown",
  () => document.body.classList.add("keyboard"),
  true,
);
document.addEventListener(
  "pointerdown",
  () => document.body.classList.remove("keyboard"),
  true,
);
let opener,
  fromPage = false;
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#project/"]');
  if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    if (dialog.open) {
      e.preventDefault();
      history.replaceState(history.state, "", a.href);
      route();
      return;
    }
    opener = a;
    fromPage = true;
  }
});
const brand = $(".brand");
const header = $(".site-header");
const name = $(".intro h1");
function updateBrand() {
  const onLanding = !$("#main").hidden &&
    name.getBoundingClientRect().bottom > header.getBoundingClientRect().bottom;
  if (brand.inert !== onLanding) brand.inert = onLanding;
}
window.addEventListener("scroll", updateBrand, { passive: true });
window.addEventListener("resize", updateBrand);
window.addEventListener("pageshow", updateBrand);

function route() {
  const hash = location.hash;
  const id = hash.split("/")[1];
  const project = hash === "#project/" + id && order.includes(id);
  const returningFromNote = dialog.open && project && opener?.matches(".related a");
  if (dialog.open) dialog.close();
  const wasProject = !$("#study").hidden;
  const overlay = hash === "#project/wavetable" && wasProject;
  $("#main").hidden = project || overlay;
  $("#study").hidden = !project && !overlay;
  updateBrand();
  // A fragment change would leave the current study.
  $(".skip").onclick = project ? (event) => {
    event.preventDefault();
    $("#study").focus();
    $("#study").scrollIntoView();
  } : null;
  $("footer a").onclick = project ? (event) => {
    event.preventDefault();
    $(".brand").focus();
    window.scrollTo(0, 0);
  } : null;
  document.title = project
    ? projects[id].title + " — Luiz Blum"
    : "Luiz Blum — Software Engineering & Machine Learning";
  if (wasProject && !project && hash !== "#project/wavetable") {
    const target = document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else opener?.focus({ preventScroll: true });
  }
  if (hash === "#projects") {
    expanded = true;
    render();
    $("#work").scrollIntoView();
  }
  if (hash === "#contact") $("#about").scrollIntoView();
  if (hash === "#home") window.scrollTo(0, 0);

  if (hash === "#project/wavetable") {
    document.title = "How the wavetable works — Luiz Blum";
    const slider = $("#wave"),
      values = makeWave((slider.value - 1) / (slider.max - 1));
    const path = Array.from(
      { length: values.length + 1 },
      (_, i) =>
        (i ? "L" : "M") + i * 3 + " " + (80 - 29 * values[i % values.length]),
    ).join(" ");
    $(".bar span").textContent = "Engineering note";
    $("#detail").innerHTML = `
      <div class="eyebrow">Canvas · Web Audio · JavaScript</div>
      <h2 id="project-title">From a line to a sound</h2>
      <p>Each of the 62 lines on the homepage represents a different tone. Here’s one cycle of your selected wave. You can also see it highlighted in blue on the Resonance cover.</p>
      <figure class="cycle"><svg viewBox="0 0 600 160" role="img" aria-label="One cycle of wave ${slider.value}"><path d="M0 80H600" stroke="#c9ccdb"/><path d="${path}"/></svg><figcaption>Wave ${slider.value} of 62 · 200 samples · 220 Hz</figcaption></figure>
      <h3>Drawing and playing the same wave</h3>
      <p>Canvas draws a smooth curve through every fourth sample so the surface can spin quickly. Web Audio loops all 200 samples 220 times per second to play an A. Moving the slider changes the mix of harmonics, so the tone changes while the pitch stays fixed.</p>
      <details><summary>View the waveform code</summary><pre><code></code></pre></details>
      <h3>Why the slider sounds smooth</h3>
      <p>Switching waves mid-cycle can cause a sudden jump in amplitude that sounds like a click. The player fades between waves over 18 milliseconds. Audio runs independently of the drawing, so rotating the surface leaves the note alone.</p>
      <h3>Related work</h3>
      <p>This demo runs entirely in the browser. Resonance tackles a related problem on the server. A musician describes a sound, searches for a synth preset and listens to an edited version.</p>
      <a class="inline" href="#project/resonance">Explore Resonance ${icon("right")}</a>`;
    $("#detail code").textContent = signalSource;
    openDetail();
    return;
  }
  fromPage = false;
  if (!project) return;
  if (returningFromNote && opener.isConnected) {
    opener.focus();
    return;
  }
  const p = projects[id],
    links = [[p.linkText, p.url], ...(extra[id] || [])];

  const images = [
    ...p.images,
    ...(p.extraImages || []).filter(
      (i) => !p.images.some((j) => j.src === i.src),
    ),
  ];
  const lead = images.find((image) => image.src === p.lead);
  $("#study").innerHTML =
    `<div class="study-nav"><a class="inline" href="#projects">${icon("left")} All projects</a>
      <a class="inline" href="mailto:luiz@luizblum.com">Email Luiz Blum ${icon("mail")}</a></div>
  <header class="study-title"><div><div class="eyebrow">${p.tag}</div><h1 tabindex="-1">${p.title}</h1><p>${p.subtitle}</p>
  <div class="links">` +
    links
      .map(
        ([label, url]) =>
          '<a class="inline" target="_blank" rel="noopener" href="' +
          url +
          '">' +
          label +
          " " +
          icon("out") +
          "</a>",
      )
      .join("") +
    `</div></div>${id === "slugcollective" ? retryDiagram() : figure(lead, true)}</header>` +
    renderEngineeringStudy(id) +
    '<section class="case-chapter"><h2>' +
    (id === "expression"
      ? "Experiment evidence"
      : "Interface and implementation") +
    "</h2>" +
    (id === "slugcollective"
      ? '<p class="related"><a class="inline" href="https://beta.slugcollective.workers.dev/">Open the club beta (sign-in required) ↗</a></p>'
      : "") +
    (id === "resonance"
      ? '<p class="related">Curious about synthesis? <a class="inline" href="#project/wavetable">See how the homepage wavetable makes sound</a></p>'
      : "") +
    '<div class="gallery">' +
    images.filter((image) => image !== lead).map((image) => figure(image)).join("") +
    '</div></section><section class="case-chapter reach"><h2>Get in touch</h2><div><p>Interested in the implementation or hiring for your team? I’m available for full-time software engineering and applied machine learning roles starting in March 2027.</p><a class="inline" href="mailto:luiz@luizblum.com">luiz@luizblum.com ' + icon("mail") + '</a></div></section><section class="case-chapter"><h2>Other projects</h2><div class="other">' +
    order
      .filter((key) => key !== id)
      .map(key => card(key))
      .join("") +
    "</div></section>";
  markWave();
  window.scrollTo(0, 0);
  $("#study h1").focus({ preventScroll: true });
}
function figure(image, eager = false) {
  return `<figure><a href="${image.src}" target="_blank" rel="noopener" aria-label="Open full image in a new tab. ${image.caption}">
    <img loading="${eager ? "eager" : "lazy"}" src="${image.src}" alt=""></a>
    <figcaption>${image.caption}</figcaption></figure>`;
}

function retryDiagram() {
  return `<figure class="retry">
    <svg viewBox="0 0 500 286" role="img" aria-label="Four concurrent sends with the same sender and client message ID converge on one stored SQLite row.">
      <g class="traces">
        ${[75,121,167,213].map(y => `<path d="M76 ${y} H140 C232 ${y} 230 144 330 144 H420"/><circle cx="76" cy="${y}" r="8"/>`).join("")}
        <circle cx="420" cy="144" r="12"/>
      </g>
      <text x="42" y="40">4 sends</text><text x="458" y="40" text-anchor="end">1 stored message</text>
      <text class="key" x="250" y="260" text-anchor="middle">UNIQUE (sender_id, client_id)</text>
    </svg>
    <figcaption>All four requests returned the same message ID in the D1 integration test.</figcaption>
  </figure>`;
}

function openDetail() {
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $("#close").focus({ preventScroll: true });
  reveal(dialog, !document.body.classList.contains("keyboard"));
}
function closeProject() {
  if (!dialog.open) return;
  if (fromPage) history.back();
  else {
    history.replaceState(null, "", location.href.split("#")[0]);
    route();
  }
}
$("#close").onclick = closeProject;
dialog.oncancel = (e) => {
  e.preventDefault();
  closeProject();
};
dialog.onclick = (e) => {
  const r = dialog.getBoundingClientRect();
  if (
    e.target === dialog &&
    (e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom)
  )
    closeProject();
};
window.addEventListener("hashchange", route);
render();
route();
import "./globe.js";

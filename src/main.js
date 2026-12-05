import "./style.css";
import "./wavetable.js";
import { makeWave } from "./signal.js";
import signalSource from "./signal.js?raw";
import { projects } from "./projects.js";
const $ = (s) => document.querySelector(s);
const icon = (name) =>
  '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const order = [
  "slugcollective",
  "resonance",
  "audition",
  "speko",
  "expression",
  "smartqueue",
];
const summary = {
  slugcollective:
    "Built group matching and private messaging on Cloudflare Workers. Tested concurrent retries to verify each message is stored once.",
  resonance:
    "Connected text search to a pgvector index of synth presets. Built the FastAPI endpoint that turns edits into playable WAV previews.",
  audition:
    "Led a 13-person team that shipped a Godot demo. Trained a PyTorch model to rank guitar solos from 768 listener comparisons.",
  speko:
    "Visualized speech recognition model selection as a Three.js race with side-by-side transcripts.",
  expression:
    "Trained a 141,675-parameter CNN to control tic-tac-toe by webcam, reaching 71.5% validation accuracy.",
  smartqueue:
    "Built a Spotify queue that reorders tracks using skips, likes and listening history stored in PostgreSQL.",
};
const extra = {
  slugcollective: [
    [
      "Open club beta (sign-in required)",
      "https://beta.slugcollective.workers.dev/",
    ],
    [
      "Test run",
      "https://github.com/LuizCauet/slug-collective/actions/runs/41967058543/job/127046389319",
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
const copy = {
  slugcollective: [
    "Built a community app for musicians at UC Santa Cruz. Members find collaborators through shared music taste and can message each other privately.",
    "At production nights, musicians check in with a QR code. Hosts can review the suggested groups before sharing them with everyone. The screenshots use fictional members.",
    "A retry should never send the same message twice. In a concurrency test, four requests with the same client message ID produced one stored message.",
  ],
  audition: [
    "Led a 13-person student team that shipped a Windows demo. Built gameplay systems in Godot and connected the game to a website that tracks contestants and winners.",
    "To train the ranking model, listeners chose between pairs of guitar solos. The voting site collected 768 comparisons across 100 solos.",
    "On 20 held-out solos, the PyTorch model reached a Spearman rank correlation of 0.81 against the listener-derived rankings.",
  ],
  speko: [
    "Turned speech recognition routing into a 3D marble race. Record a sentence and each model takes a lane. The winner shows which model Speko chose for your voice. You can compare the transcripts at the finish line.",
  ],
  expression: [
    "Connected a compact facial expression classifier to a webcam-controlled tic-tac-toe game. With the same training budget and seed, adding a convolutional layer improved validation accuracy from 62.6% to 71.5% on 1,000 images. The final model has 141,675 trainable parameters.",
  ],
  smartqueue: [
    "Built a Spotify player that reorders the queue as you listen. Skips, likes and listening history change the weights used to pick upcoming tracks.",
    "The Next.js interface includes search, library browsing and queue controls. Supabase stores preferences between sessions and limits each listener to their own data.",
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
function markWave() {
  const paths = document.querySelectorAll(".waves path");
  document.querySelector(".waves .selected")?.classList.remove("selected");
  paths[Number($("#wave").value) - 1]?.classList.add("selected");
}
$("#wave").addEventListener("input", markWave);
window.addEventListener("pageshow", markWave);
const covers = {
  slugcollective:
    '<img class="slug" src="/assets/Experience Logos/The Slug Collective Logo.png" alt="">',
  resonance: "<strong>Resonance</strong>" + waves(),
  audition: "<strong>The Audition</strong>",
  smartqueue: '<img src="/assets/SmartQueue/c o s m o s.png" alt="">',
};
let expanded = false;
const dialog = $("dialog");
function card(id) {
  const p = projects[id];
  return (
    '<a class="card" href="#project/' +
    id +
    '"><div aria-hidden="true" class="cover ' +
    id +
    '">' +
    (covers[id] || '<img src="' + p.images[0].src + '" alt="">') +
    '</div><div class="caption"><h3>' +
    p.title +
    " " +
    icon("out") +
    "</h3><p>" +
    summary[id] +
    "</p></div></a>"
  );
}
function render() {
  $("#work h2").textContent = expanded ? "All projects" : "Selected work";
  $("#all").setAttribute("aria-expanded", String(expanded));
  $("#all").innerHTML = expanded
    ? "Show selected " + icon("left")
    : "All projects (6) " + icon("right");
  $("#cards").innerHTML = order
    .slice(0, expanded ? 6 : 3)
    .map(card)
    .join("");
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
function route() {
  const hash = location.hash;
  if (hash === "#projects") {
    expanded = true;
    render();
    $("#work").scrollIntoView();
  }
  if (hash === "#contact") $("#about").scrollIntoView();
  if (hash === "#home") window.scrollTo(0, 0);

  const id = location.hash.split("/")[1];
  if (hash === "#project/wavetable") {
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
      <p>Canvas plots the samples as a line. Web Audio loops those same samples 220 times per second to play an A. Moving the slider changes the mix of harmonics, so the tone changes while the pitch stays fixed.</p>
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
  if (!location.hash.startsWith("#project/") || !order.includes(id)) {
    if (dialog.open) {
      dialog.close();
      opener?.focus({ preventScroll: true });
    }
    fromPage = false;
    return;
  }
  $(".bar span").textContent = "Project details";
  const p = projects[id],
    links = [[p.linkText, p.url], ...(extra[id] || [])];
  const paragraphs = copy[id] || p.contentBlocks;
  const images = [
    ...p.images,
    ...(p.extraImages || []).filter(
      (i) => !p.images.some((j) => j.src === i.src),
    ),
  ];
  $("#detail").innerHTML =
    '<div class="eyebrow">' +
    p.tag +
    '</div><h2 id="project-title">' +
    p.title +
    "</h2>" +
    paragraphs.map((t) => "<p>" + t + "</p>").join("") +
    '<div class="links">' +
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
    "</div>" +
    (id === "resonance"
      ? '<p class="related">Curious about synthesis? <a class="inline" href="#project/wavetable">See how the homepage wavetable makes sound</a></p>'
      : "") +
    images
      .map(
        (i) =>
          '<figure><img loading="lazy" src="' +
          i.src +
          '" alt=""><figcaption>' +
          i.caption +
          "</figcaption></figure>",
      )
      .join("");
  openDetail();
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

import "./style.css";
import "./wavetable.js";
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
    "Built QR check-in and group matching for musicians with Cloudflare Workers and D1.",
  resonance:
    "Connected pgvector preset search to a Next.js client and built a FastAPI endpoint for edited audio previews.",
  audition:
    "Built Godot gameplay systems and trained a PyTorch model to rank guitar solos using 768 listener comparisons.",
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
function waves() {
  let lines = "";
  for (let j = 0; j < 64; j++) {
    let d = "";
    for (let x = 0; x <= 600; x += 3) {
      const t = x / 600,
        y =
          230 +
          j * 2.6 +
          Math.sin(9 * t + j * 0.037) * 108 * Math.sin(Math.PI * t) +
          28 * Math.sin(19 * t - j * 0.04);
      d += (x ? "L" : "M") + x + " " + y.toFixed(1);
    }
    lines += '<path d="' + d + '"/>';
  }
  return (
    '<svg class="waves" viewBox="0 0 600 400" preserveAspectRatio="none">' +
    lines +
    "</svg>"
  );
}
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
  if (!location.hash.startsWith("#project/") || !order.includes(id)) {
    if (dialog.open) {
      dialog.close();
      opener?.focus({ preventScroll: true });
    }
    fromPage = false;
    return;
  }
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
  dialog.showModal();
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

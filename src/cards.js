import { projects } from "./projects.js";

export const icon = (name) =>
  '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
export const order = [
  "slugcollective",
  "resonance",
  "sluggy",
  "expression",
  "audition",
  "smartqueue",
  "speko",
];
const covers = {
  slugcollective:
    '<img class="slug" src="/assets/Experience Logos/The Slug Collective Logo.png" alt="">',
  resonance: "<strong>Resonance</strong>",
  audition: '<img src="/assets/The Audition/cover.png" alt="">',
  smartqueue: '<img src="/assets/SmartQueue/c o s m o s.png" alt="">',
};
export function card(id, staticLink = false) {
  const p = projects[id];
  return (
    `<a class="card" data-project="${id}" href="` +
    (staticLink ? p.url : "#project/" + id) +
    '"><div aria-hidden="true" class="cover ' +
    id +
    '">' +
    (covers[id] || '<img src="' + p.images[0].src + '" alt="">') +
    '</div><div class="caption"><h3>' +
    p.title +
    " " +
    icon("right") +
    "</h3><p>" +
    p.summary +
    "</p></div></a>"
  );
}

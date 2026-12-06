const engineeringStudies = {
  speko: {
    problem:
      "“I paid four dollars for a pair of pears at Pier Four.” Say that out loud and a speech recognizer has a few decisions to make. Which model would Speko choose, and how would it spell each word?",
    scope:
      "Speko chooses the model. My part was capturing the audio, connecting Express to Speko and turning the response into a race in React Three Fiber.",
    architecture:
      "The browser converts a recording or upload to 16 kHz mono WAV. An Express server sends the clip to Speko and returns the transcript and model identity. The race uses that response to determine the winner.",
    flow: [
      "Record or upload",
      "Convert to WAV",
      "Route through Speko",
      "Animate the race",
      "Compare transcripts",
    ],
    decisions: [
      [
        "Give the obstacles a meaning",
        "Published rankings for quality, latency and cost give marbles an advantage at different obstacles. The race illustrates those tradeoffs. Finish times are simulated.",
      ],
      [
        "Verify the winner",
        "The model named in the live response gets the crown, even if it was missing from the original lineup. If transcription fails, the race ends without a winner.",
      ],
    ],
    results:
      "Speko chose Soniox stt-rt-v5 for my recording. Its transcript kept “pair of pears” intact and wrote “$4” and “Pier 4.” Another model spelled out both numbers. The podium lets you compare those choices on the same clip.",
    next: "Repeat the comparison across speakers and background noise, scoring transcription errors separately from differences in number formatting.",
  },
  slugcollective: {
    problem:
      "The music club I founded at UC Santa Cruz grew to over 100 members. On production nights, hosts need to see who actually showed up and find people who might enjoy making a track together. A QR check-in gives them the roster. Shared artists give them a first draft of the groups.",
    scope:
      "From the browser to the database, the app was my responsibility. That included sign-in, music imports, private chat, the host tools and deployment to Cloudflare Workers.",
    flow: [
      "Saved music taste",
      "QR event join",
      "Taste-based draft groups",
      "Host review & publication",
      "Production session",
    ],
    architecture:
      "A responsive JavaScript client calls an authenticated Cloudflare Worker API backed by D1 / SQLite. Discord OAuth establishes identity, and club invites gate first-time registration. Spotify export parsing runs in a browser Web Worker; only reviewed artist aggregates are saved. Versioned event drafts separate host edits from published assignments.",
    decisions: [
      [
        "Make retries safe across conversations",
        "Each retry carries the original client message ID. SQLite enforces uniqueness on that ID paired with the sender, so concurrent requests can create only one row. The integration test checks both sides of that rule. The recipient sees one message, and reusing the ID in a different conversation returns HTTP 409. <a href='https://github.com/LuizCauet/slug-collective/blob/a43db7545d0919c2ca794107fd43dd5bacd00720/db/schema.js#L9'>See the unique index</a>.",
      ],
      [
        "Keep matching explainable",
        "Shared artists receive community-frequency weights, with uncommon artists contributing more. Event grouping prioritizes artist overlap and uses genres as a fallback. This gives hosts a starting point even when two people have no favorite artists in common.",
      ],
      [
        "Review drafts before changing the room",
        "Admins choose a preferred group size, sort attendees, inspect weak matches, and move members before publishing. Roster and draft revisions reject stale updates. Late arrivals wait for manual placement, and published groups stay stable until an explicit update.",
      ],
      [
        "Keep raw imports on the device",
        "Spotify ZIP and JSON exports are parsed locally. Members review the extracted artists before saving; raw listening archives and unrelated account fields are not uploaded. Manual artist entry remains available.",
      ],
      [
        "Enforce access in the API",
        "Server-side membership, admin, and conversation-participant checks govern access. Authenticated writes require same-origin and CSRF validation. Unique constraints make message retries and event joins idempotent; account deletion removes associated sessions and event taste snapshots.",
      ],
    ],
    results:
      "Grouping tests covered simulated rosters of 50, 100 and 200 people. The <a href='https://github.com/LuizCauet/slug-collective/actions/runs/41967058543/job/127046389319'>November 5 CI run</a> passed 123 tests, including the concurrent chat test.",
    next:
      "Do people who share favorite artists actually enjoy working together? Feedback after a session would help answer that. Larger rosters would also be useful for timing the grouping algorithm in the deployed app.",
  },

  expression: {
    problem:
      "Recognize happy, neutral, and surprised facial expressions within a 150,000-parameter model budget, then translate webcam predictions into tic-tac-toe moves. The recovered coursework model had 5.4 million parameters, motivating a smaller architecture and a measured optimization process.",
    scope:
      "Originally co-developed with Ananya Jakilati for CMPM 146: Game AI, Winter 2026. My follow-up work covers compact CNN design, GPU experiments, evaluation corrections, inference diagnostics, and webcam-controller improvements.",
    flow: [
      "Webcam frame",
      "Face detection & crop",
      "Five-layer CNN",
      "Smoothed predictions",
      "Game action",
    ],
    architecture:
      "OpenCV detects a face and produces a padded grayscale crop replicated across three channels at 150 × 150 pixels. The TensorFlow/Keras model rescales pixels, applies five 3 × 3 convolutions with 24, 40, 64, 80, and 80 filters, and uses three max-pooling stages. Global average pooling feeds a 64-unit dense layer, 30% dropout, and a three-class softmax. The model has 141,675 trainable parameters. The controller averages five frames and requires sufficient confidence before accepting an expression.",
    decisions: [
      [
        "Fit the parameter budget",
        "Global average pooling replaces a large flattened dense head. The final model stays below the assignment's 150,000-parameter limit while retaining convolutional capacity for expression recognition.",
      ],
      [
        "Combine spatial features before averaging",
        "An extra 80-filter convolution before global average pooling increases the theoretical receptive field from 30 × 30 to 46 × 46 input pixels. Under matched longer-run settings, validation accuracy rose from 62.6% to 71.5%. Added depth and capacity also contribute, so the comparison does not isolate receptive field alone.",
      ],
      [
        "Diagnose learning before changing the network",
        "A fixed 96-image training subset reached 100% accuracy in an extended memorization diagnostic. Separate BatchNorm experiments exposed a mismatch between training and inference statistics. The retained model uses no BatchNorm. The report records 23 experiment events, including unsuccessful changes and interrupted runs.",
      ],
      [
        "Keep predictions and actions aligned",
        "Model outputs and game actions originally used different class orders. Explicit label mapping and checksum-verified metadata prevent silent class swaps. Face crops, temporal smoothing, confidence gating, and camera cleanup make the controller more robust to uncertain predictions and capture failures.",
      ],
    ],
    results:
      "CNN validation accuracy improved by 25.4 percentage points (46.1% → 71.5%) from the first compact prototype to the current model. This overall comparison combines architecture changes and a longer training budget, moving from CPU to GPU. A separate matched four-layer baseline reached 62.6%, giving the current model an 8.9-point advantage under the same maximum epochs, stopping rule, optimizer, split, and seed. The selected checkpoint came from epoch 82, using 4,000 training images and 1,000 validation images. These are single-seed validation results; the current model's test accuracy and live webcam accuracy have not been measured.",
    next: "Repeat across seeds, investigate optimization and data quality, and fix model choices before a final test comparison. Measure webcam behavior across lighting and capture conditions. Recognizing a visible expression does not establish a person's internal emotional state.",
  },
  resonance: {
    problem:
      "Musicians describe sounds by character, but preset libraries are organized by names and categories. Resonance connects those descriptions to synthesizer presets through semantic retrieval.",
    scope:
      "I co-designed the retrieval-augmented generation pipeline. A teammate built the initial retrieval service. From there, I <a href='https://github.com/andrewweckwerth/Resonance/commit/7d3e2218643b98ad07ae96076f7cc3f922b64f2a'>connected the Next.js client to search</a> and <a href='https://github.com/andrewweckwerth/Resonance/commit/9af9adb88251ac3942925e0ba5e977f3ec203d0d'>built the FastAPI edit and preview endpoint</a>.",
    flow: [
      "Natural-language prompt",
      "CLAP embedding",
      "Vector similarity search",
      "Five presets",
      "Edit and hear a WAV",
    ],
    architecture:
      "CLAP embeds a sound description and pgvector retrieves five matching presets. For follow-up edits, an LLM proposes parameter changes. The API applies them to the selected preset and requests a new audio preview.",
    decisions: [
      [
        "Shared audio-text embeddings",
        "CLAP places text and audio in a shared representation, enabling semantic retrieval instead of requiring exact preset names. Results depend on how well the embeddings capture the sound characteristics in the prompt.",
      ],
      [
        "Keep audio rendering off the event loop",
        "Rendering a synth note is synchronous. Running the renderer in an executor leaves the FastAPI event loop free to serve other requests while the musician waits. The endpoint returns the edited preset, the parameter changes and, when rendering succeeds, a WAV preview.",
      ],
      [
        "Containerized deployment",
        "The Docker image bundles the ML dependencies so the cloud VM runs the same stack as the development environment.",
      ],
    ],
    results:
      "Finding a promising preset used to take me about a minute of browsing. With Resonance, typing a description and seeing the first matches took roughly 4–5 seconds. Both figures are estimates from personal use.",
    next: "Measure how often musicians find a suitable preset in the first five results and time the same search tasks across both workflows.",
  },
  smartqueue: {
    problem:
      "A skip might mean “never again” or just “not right now.” How much should one skip change the rest of the queue, and how much should it matter tomorrow?",
    scope:
      "The project covered the player, Spotify sign-in and playback, and the scoring logic that turns saved listening history into a new track order.",
    flow: [
      "Listening interactions",
      "Preference state",
      "Weighted recommendations",
      "Queue ordering",
      "Spotify playback",
    ],
    architecture:
      "A Next.js / React client provides queue controls, library browsing, and search. A weighted recommendation algorithm uses listening signals to reorder the queue. Supabase provides authentication, row-level security, and state persistence, while the Spotify SDK connects the application to playback.",
    decisions: [
      [
        "Weighted recommendations",
        "With an explicit weight for each signal, it’s possible to trace why a track moved and tune how much a skip or a like counts.",
      ],
      [
        "Persist preferences across sessions",
        "PostgreSQL keeps the listening history between sessions, so yesterday’s likes can still affect today’s queue.",
      ],
      [
        "User-scoped access policies",
        "Authentication and row-level security govern access to persisted user state. Personalized controls in the interface are backed by data access policies.",
      ],
    ],
    results:
      "The player supports library search and queue edits, and listening preferences carry over between sessions. Whether that leads to fewer skips is still an open question.",
    next:
      "Compare skip rates against an unchanged queue. Then try reconnecting and playing from two sessions at once to check that both see the same preferences.",
  },
  audition: {
    problem:
      "In our game, a fictional investor judges guitar solos. I wanted the opponent to play something that would impress that particular judge. Could we learn that narrow preference from listeners choosing between pairs of solos?",
    scope:
      "As project lead and one of the gameplay programmers, I helped take the Windows demo through release. For the separate ranking experiment, I built the voting site and trained the PyTorch model. Connecting a solo generator to Godot is still proposed work.",
    flow: [
      "100 guitar solos",
      "768 pairwise votes",
      "Listener Elo scores",
      "Train a ranker",
      "Compare held-out ranks",
    ],
    architecture:
      "The ranking experiment is the first part of a proposed generator. The full design starts with synthetic and musician-created solo sequences. Human pairwise comparisons establish preference rankings; extracted musical features train a model that becomes the genetic algorithm's fitness function. Selection, crossover, and mutation then search for high-scoring solos. A local FastAPI service is planned to expose generation to Godot through HTTP.",
    decisions: [
      [
        "Represent music as discrete events",
        "The design represents solos as timed notes, holds, and rests. Its initial format normalizes pitch to scale degrees, allowing note relationships to transfer between keys. A later dataset specification uses pitch-duration tuples and fixed 128-step sequences to make timing and generation constraints explicit.",
      ],
      [
        "Learn the evaluator, search the sequence space",
        "Instead of asking one model to generate and judge music, the primary approach learns a fitness function from human preferences and uses a genetic algorithm to generate candidates. This separates the learned objective from the search operators: selection, crossover, and mutation.",
      ],
      [
        "Collect pairwise judgments",
        "Listeners hear two solos at a time and pick the one that would impress the investor. The voting site stores each sequence and tracks wins, losses, match counts and Elo ratings. Those ratings give the model a ranking to learn from.",
      ],
      [
        "Expose generation through local HTTP",
        "The design proposes FastAPI/Uvicorn as a separate local process, with Godot requesting generated solos over HTTP. This creates a clear service boundary, but adds process management, latency, and failure handling to the integration work. Fallback behavior is identified as a design consideration.",
      ],
    ],
    results:
      "Listeners made 768 head-to-head comparisons across 100 solos on the voting site. On 20 held-out solos, the saved PyTorch model achieved a Spearman rank correlation of 0.81 with listener-derived Elo scores. This measures how closely the two orderings agree.",
    next: "Evaluate ranking on additional solos and measure generation latency before integrating the proposed local generation API.",
  },
};

function renderRankingEvidence() {
  return '<figure class="engineering-evidence"><a href="/assets/The Audition/Hendrix-Rankings.png" target="_blank" rel="noopener" aria-label="Open the full ranking dashboard in a new tab"><img loading="lazy" src="/assets/The Audition/Hendrix-Rankings.png" alt="Hendrix Comparison dashboard showing 100 solo sequences, 768 comparisons, and an Elo-ranked sequence table"></a><figcaption><strong>Custom ranking website and sequence database.</strong> The dashboard stores solo sequences and tracks ratings, wins, losses, and comparison counts. This snapshot shows 100 sequences and 768 comparisons; 58% is progress toward the estimated comparison target.</figcaption></figure>';
}

export function renderEngineeringStudy(key) {
  const study = engineeringStudies[key];
  const decisions = study.decisions.map(([title, body]) =>
    `<article class="decision"><h3>${title}</h3><p>${body}</p></article>`
  ).join("");
  return `
    <section class="case-chapter split"><h2>The problem</h2><div>
      <p>${study.problem}</p><h3>My role</h3><p>${study.scope}</p>
    </div></section>
    <section class="case-chapter split"><h2>Results</h2><p>${study.results}</p></section>
    <section class="case-chapter split"><h2>${key === "audition" ? "Ranking experiment" : "Architecture"}</h2><div>
      <ol class="system-flow" aria-label="Workflow">${study.flow.map(step => `<li>${step}</li>`).join("")}</ol>
      <p>${study.architecture}</p>
    </div></section>
    <section class="case-chapter split"><h2>Technical decisions</h2><div>
      ${decisions}${key === "audition" ? renderRankingEvidence() : ""}
    </div></section>
    <section class="case-chapter split"><h2>What’s next</h2><p>${study.next}</p></section>`;
}

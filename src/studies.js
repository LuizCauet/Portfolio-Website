const engineeringStudies = {
  speko: {
    problem:
      "I wanted to see what happens when I give a speech router a tricky sentence. I tried “I paid four dollars for a pair of pears at Pier Four.” Which model would Speko choose, and how would it spell each word?",
    scope:
      "I built the audio capture, the Express integration with Speko and the 3D race in React Three Fiber. Speko selects the model for the recording.",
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
      "Members of the music collective I founded need an easier way to find collaborators and form production groups at meetings. Shared listening offers a concrete starting point for a conversation or a track.",
    scope:
      "End-to-end product and backend development: discovery, music imports, authentication, private messaging, event attendance, grouping, and deployment.",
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
        "Keep matching explainable",
        "Shared artists receive community-frequency weights, with uncommon artists contributing more. Event grouping prioritizes artist overlap and uses genres as a fallback. This is a deterministic scoring baseline and bounded grouping heuristic, not a trained ML model or a claimed globally optimal partition.",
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
      "I tested event grouping on simulated rosters of 50, 100 and 200. In a separate D1 integration test, four concurrent sends with the same request ID stored one chat message. The November 5 CI run passed all 123 tests.",
    next: "Evaluate match relevance with opt-in feedback, measure grouping performance on larger rosters in the deployed environment, and validate the event workflow during club sessions. Community size is not a measured app adoption count.",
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
      "I co-designed the retrieval-augmented generation (RAG) pipeline, connected the Next.js search interface to CLAP and pgvector, and built the Python/FastAPI endpoint that applies preset edits and returns WAV previews.",
    flow: [
      "Natural-language prompt",
      "CLAP embedding",
      "Vector similarity search",
      "Matching presets",
    ],
    architecture:
      "CLAP embeds a sound description and pgvector retrieves five matching presets. For follow-up edits, an LLM proposes parameter changes. The API applies them to the selected preset and requests a new audio preview.",
    decisions: [
      [
        "Shared audio-text embeddings",
        "CLAP places text and audio in a shared representation, enabling semantic retrieval instead of requiring exact preset names. Results depend on how well the embeddings capture the sound characteristics in the prompt.",
      ],
      [
        "A Python API boundary",
        "FastAPI exposes the ML workflow to the Next.js client, keeping embedding and retrieval logic in the backend while the interface handles interaction.",
      ],
      [
        "Containerized deployment",
        "Docker packages the ML workflow for the cloud VM. Packaging the workflow keeps its dependencies together across development and deployment.",
      ],
    ],
    results:
      "I estimate it took 4–5 seconds to type a sound description and see matches, compared with about 60 seconds of manual browsing.",
    next: "Measure how often musicians find a suitable preset in the first five results and time the same search tasks across both workflows.",
  },
  smartqueue: {
    problem:
      "Static playlists do not respond to changing listening preferences. SmartQueue adapts queue ordering using skips, likes, and listening patterns, with preferences retained across sessions.",
    scope:
      "Recommendation logic, persistent user state, authenticated access, and Spotify playback controls.",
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
        "An explicit weighted algorithm connects listening signals to queue ordering. The scoring logic stays explicit: listening signals influence ordering through weights that can be inspected and adjusted.",
      ],
      [
        "Persist preferences across sessions",
        "Stored interaction history allows the queue to use prior preferences instead of starting over each session. This makes persistent state part of the recommendation workflow.",
      ],
      [
        "User-scoped access policies",
        "Authentication and row-level security govern access to persisted user state. Personalized controls in the interface are backed by data access policies.",
      ],
    ],
    results:
      "The application supports adaptive queue ordering, persistent preferences, library browsing, and search. I use it daily. Daily use provides a practical feedback loop for refining the queue experience.",
    next: "Useful next validation would compare skip rates against an unchanged queue and test state consistency across reconnects and concurrent sessions. ",
  },
  audition: {
    problem:
      "The Audition needs opponent guitar solos that feel intelligent and threatening. The Hendrix Engine is designed to optimize for the game's fictional investor: a deliberately narrow definition of impressive music, rather than a general model of musical creativity.",
    scope:
      "I led the 13-person game team, wrote Godot gameplay code and built the listener voting site and PyTorch ranker. The team shipped a Windows demo.",
    flow: [
      "Ranked solo sequences",
      "Feature extraction",
      "Learned fitness model",
      "Genetic search",
      "Solo sequence → Godot",
    ],
    architecture:
      "The proposed pipeline starts with synthetic and musician-created solo sequences. Human pairwise comparisons establish preference rankings; extracted musical features train a model that becomes the genetic algorithm's fitness function. Selection, crossover, and mutation then search for high-scoring solos. A local FastAPI service is planned to expose generation to Godot through HTTP.",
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
        "I built a comparison website and sequence database to collect listener preferences between pairs of solos. The workflow stores sequences and maintains Elo ratings, wins, losses, and match counts, turning judgments under the investor criteria into ranking data for the model.",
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
  return '<figure class="engineering-evidence"><img loading="lazy" src="/assets/The Audition/Hendrix-Rankings.png" alt="Hendrix Comparison dashboard showing 100 solo sequences, 768 comparisons, and an Elo-ranked sequence table"><figcaption><strong>Custom ranking website and sequence database.</strong> The dashboard stores solo sequences and tracks ratings, wins, losses, and comparison counts. This snapshot shows 100 sequences and 768 comparisons; 58% is progress toward the estimated comparison target.</figcaption></figure>';
}

export function renderEngineeringStudy(key) {
  const study = engineeringStudies[key];
  return (
    '<div class="case-intro"><p class="eyebrow">ENGINEERING CASE STUDY</p><h2>The problem</h2><p>' +
    study.problem +
    '</p><dl class="case-scope"><dt>Scope</dt><dd>' +
    study.scope +
    "</dd></dl></div>" +
    '<section class="case-chapter"><div><h2>Architecture</h2><p>' +
    study.architecture +
    '</p><ol class="system-flow" aria-label="Conceptual system flow">' +
    study.flow.map((step) => "<li>" + step + "</li>").join("") +
    '</ol><p class="diagram-note">Conceptual system flow</p></div></section>' +
    '<section class="case-chapter"><div><h2>Technical decisions</h2>' +
    study.decisions
      .map(
        (item) =>
          '<article class="decision"><div><h3>' +
          item[0] +
          "</h3><p>" +
          item[1] +
          "</p></div></article>",
      )
      .join("") +
    (key === "audition" ? renderRankingEvidence() : "") +
    "</div></section>" +
    '<section class="case-chapter"><div><h2>Results</h2><p>' +
    study.results +
    "</p>" +
    '<div class="next-step"><h3>Next validation steps</h3><p>' +
    study.next +
    "</p></div></div></section>"
  );
}

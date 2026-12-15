const engineeringStudies = {
  speko: {
    problem:
      "I wanted a quick way to see which speech recognition model Speko picked for a clip and how other models transcribed the same words.",
    scope:
      "I built the recording and upload controls, connected the app to Speko through Express and animated the race in React Three Fiber.",
    architecture:
      "The browser converts the clip to a 16 kHz mono WAV file. Express sends it to Speko and passes the transcript and model name back to the browser.",
    features: [
      "The browser accepts microphone recordings and uploaded audio files.",
      "A 3D marble race reveals which transcription model Speko selected for the clip.",
      "A side-by-side view highlights how different models transcribed the same recording.",
    ],
    flow: ["Record or upload", "Transcribe", "Show the winner", "Compare transcripts"],
    decisions: [
      [
        "Use Speko’s pick as the winner",
        "Each marble represents a model. Speko’s choice wins the race. The animation is simulated, so the finish times don’t measure transcription speed.",
      ],
    ],
    results:
      "You can compare the transcripts side by side. In my recording, one model wrote “$4” and another wrote “four dollars.”",
  },
  slugcollective: {
    problem:
      "“Wait, you listen to them too?” is one of the best ways to make new friends. But in a room full of strangers, how do you find the one other person who knows the obscure artist you’ve had on repeat?",
    scope:
      "I developed the whole app. It started as an experiment to see how quickly I could prototype the idea with Codex.",
    features: [
      "A Web Worker parses Spotify listening history in the browser to build an artist profile. Members can also add artists manually.",
      "A ranking algorithm scores shared artists by how rarely they appear across club profiles.",
      "Role filters narrow collaborator searches to musicians, producers, photographers or designers.",
      "Private message threads retain the shared artist or project that started the conversation.",
      "A matchmaking algorithm forms groups for production night based on shared artists, using genres as a fallback.",
    ],
    flow: ["Choose artists", "Find members", "See shared favorites", "Start a conversation"],
    architecture:
      "Members sign in with Discord. A Cloudflare Worker checks club membership and reads artist profiles from D1, a SQLite database. The same profiles power member discovery and group matching at events.",
    decisions: [
      [
        "Give rare matches more weight",
        "If almost everyone in the club listens to an artist, that overlap tells you very little. The fewer members who list an artist, the more that match counts. Members can see the names behind each recommendation.",
      ],
      [
        "Keep listening history private",
        "A Web Worker parses Spotify exports locally. Members review the artist list before saving it, and the raw archive stays on their device.",
      ],
      [
        "Let hosts adjust groups",
        "The app drafts groups using shared artists, falling back to genres when overlap is sparse. Hosts can move people before publishing and place late arrivals without reshuffling the room.",
      ],
    ],
    results:
      "Within 24 hours of the first commit, I had a beta running on Cloudflare with profiles, artist matching and private chat. I later added event grouping and tested it with simulated rosters of 50, 100 and 200 attendees.",
  },
  expression: {
    problem:
      "How do you play tic-tac-toe with just your face? Our controller had to tell a smile, a neutral expression and a look of surprise apart using a model with fewer than 150,000 parameters.",
    scope:
      "Ananya Jakilati and I built the original controller for Game AI at UC Santa Cruz. I later redesigned the network, ran controlled experiments and fixed how the game maps predictions to moves.",
    features: [
      "Three expressions map to the three positions along each axis of the board. Neutral selects 0, a smile selects 1 and surprise selects 2.",
      "The controller checks confidence across five frames before letting the player confirm a selection with Enter.",
    ],
    flow: [
      "Webcam frame",
      "Face detection & crop",
      "Five-layer CNN",
      "Smoothed predictions",
      "Game action",
    ],
    architecture:
      "OpenCV crops the player’s face from each webcam frame. A convolutional neural network (CNN) estimates the probability of each expression. The controller averages five frames and waits for a confident prediction before making a move.",
    decisions: [
      [
        "Fit the parameter budget",
        "Global average pooling replaces a large flattened dense head. The final model stays below the assignment's 150,000-parameter limit while retaining convolutional capacity for expression recognition.",
      ],
      [
        "Combine spatial features before averaging",
        "An extra 80-filter convolution before global average pooling increases the theoretical receptive field from 30 × 30 to 46 × 46 input pixels. That gives the model a wider view of the face before it combines features across the image.",
      ],
      [
        "Diagnose learning before changing the network",
        "I checked that the network could memorize 96 images, then compared its predictions in training and inference modes. The batch normalization statistics differed enough to change predictions, so I left that layer out.",
      ],
      [
        "Keep predictions and actions aligned",
        "The model and the game listed the three expressions in different orders. I mapped each output to a named expression so a correct prediction triggers the intended move.",
      ],
    ],
    results:
      "Adding a fifth convolutional layer raised accuracy on 1,000 validation images from 62.6% to 71.5%. Both models trained on the same 4,000 images with the same seed, optimizer, epoch limit and stopping rule. The five-layer model used 141,675 trainable parameters.",
  },
  resonance: {
    problem:
      "Musicians describe sounds by character, but synthesizer preset libraries are organized by instrument categories and names like “Banana Wob.” Those labels rarely tell you whether a bass sounds warm and rounded or has a sharp, buzzy attack.",
    scope:
      "I co-designed the retrieval-augmented generation pipeline. A teammate built the initial retrieval service. From there, I <a href='https://github.com/andrewweckwerth/Resonance/commit/7d3e2218643b98ad07ae96076f7cc3f922b64f2a'>connected the Next.js client to search</a> and <a href='https://github.com/andrewweckwerth/Resonance/commit/9af9adb88251ac3942925e0ba5e977f3ec203d0d'>built the FastAPI edit and preview endpoint</a>.",
    features: [
      "Natural-language search matches a description against the sound of each preset.",
      "Audio previews let musicians compare the five closest matches before choosing a preset.",
      "Follow-up prompts adjust the selected preset’s synth parameters without starting a new search.",
      "The preview API validates the LLM’s suggested edits to catch invented synth parameters. It returns the validated changes and renders the edited sound as a WAV file.",
    ],
    flow: [
      "Natural-language prompt",
      "CLAP embedding",
      "Vector similarity search",
      "Five presets",
      "Edit and hear a WAV",
    ],
    architecture:
      "Contrastive Language–Audio Pretraining (CLAP) trains a model on audio clips paired with text descriptions. It turns both into embeddings. A description like “warm bass with a soft attack” lands close to recordings that sound like it. A pgvector search returns the five closest preset matches.",
    decisions: [
      [
        "Edit a preset you can already hear",
        "Once a musician picks a result, the language model suggests changes to that preset’s synth parameters. A request like “make it brighter” keeps the selected sound as the starting point.",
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
      "Finding a promising preset used to take me about a minute of browsing. With Resonance, typing a description and seeing the first matches took roughly 4–5 seconds.",
    next: "I want to turn Resonance into a plugin so producers can search, audition and tweak presets directly within their DAW.",
  },
  smartqueue: {
    problem:
      "A playlist can fit your taste without fitting your mood. On Spotify, skipping a song gets you past that one track, but you can end up skipping half the playlist. I wanted to stay in the playlist I picked and have the rest of it adapt as I listened.",
    scope:
      "I designed and built SmartQueue on my own. I created the interface, integrated Spotify sign-in and playback, set up the database and wrote the adaptive queue algorithm.",
    features: [
      "Spotify sign-in connects the player to the listener’s library and playlists.",
      "The Spotify Web Playback SDK streams tracks directly in the browser.",
      "The queue algorithm weighs likes and skips separately to reorder the remaining tracks in the current playlist.",
      "Six built-in themes customize the player and queue.",
    ],
    flow: ["Play a track", "Like or skip", "Update preferences", "Reorder upcoming songs"],
    architecture:
      "The Next.js interface handles library browsing, search and queue controls. The Spotify Web Playback SDK plays music in the browser. Supabase stores each listener’s preferences in PostgreSQL.",
    decisions: [
      [
        "Weight likes and skips separately",
        "A skip can just mean “not right now.” Giving likes and skips separate weights lets me tune how strongly each action influences the order of upcoming tracks.",
      ],
      [
        "Keep listening histories separate",
        "PostgreSQL row-level security limits each signed-in listener to their own preference data.",
      ],
    ],
    results:
      "A like or skip changes the order of the remaining songs while keeping the selection inside the listener’s chosen playlist.",
  },
  sluggy: {
    problem:
      "Build a robot that starts facing any direction, finds a stationary opponent, hits it twice with ping-pong balls and scores through the marked opening on two different towers, all in one 120-second round with no intervention and no reloading. We had five weeks, a team of three and a $150 parts budget.",
    scope:
      "I was software lead. I developed the original robot concept in my midterm and revised it with the team, drew the system block diagram, assigned the controller ports, soldered the connector cables and 9.9 V rail, and wired the robot. I led firmware development, wrote the hardware interfaces and implemented the hierarchical controller. I also built Sluggy State Lab, a browser simulator for testing detector layouts and navigation logic before committing to hardware. Tanvi Singh led electrical work (power regulation, bumper circuits, beacon detector) and Ahson Momin led mechanical design and fabrication.",
    features: [
      "Beacon search: the robot rotates until its 2 kHz infrared detector finds the opponent, then fires the flywheel launcher.",
      "Perimeter following: four floor tape detectors keep the front-left detector on the boundary tape, with rear detectors correcting drift and both front detectors together signaling a corner.",
      "Tower scoring: a fifth detector watches for the white banner under the correct opening and triggers the shot, then a clearing state avoids re-detecting the same banner.",
      "Collision recovery: wooden bumper bars on switches detect contact across the robot's width and run a fixed maneuver to break contact and reacquire the line.",
      "Sluggy State Lab: a browser simulator that replays seeded starts, highlights the active state and lets us move detectors on a drawing of the robot instead of drilling new holes.",
    ],
    flow: ["Find opponent beacon", "Shoot opponent", "Acquire perimeter tape", "Follow tape to towers", "Score on banner"],
    architecture:
      "The firmware is C on a UNO32, built in MPLAB X on the course Events and Services framework. Hardware modules expose simple interfaces, so navigation code refers to a detector by its position rather than its input port, and each module has its own test entry point. Event checkers pack the five tape detector readings into a bitmask, so the controller sees the full sensor state even when the highest-priority event does not change. A hierarchical state machine routes events between opponent shooting, tape alignment and roaming, and collision recovery, which keeps interruptions like a bump from being handled separately in every navigation state.",
    decisions: [
      [
        "Follow the tape instead of mapping the field",
        "The black tape marking the field perimeter already leads past every tower. Following it turned tower-finding into line-following and removed any need to estimate position on the field. The cost: navigation quality now depends entirely on staying on the line, in one direction, with a consistent orientation to the towers.",
      ],
      [
        "Simulate detector layouts before drilling",
        "Moving a tape detector on the robot meant new holes, rewiring and retuning. State Lab models the field, the detector positions and the state machine at 240 steps per second, so we could try layouts and transition rules in the browser and replay the exact seeded start that failed. Batch runs over thousands of simulated starts, including 1,006 seeded cases and 144 targeted starts on the center cross, made the line following far more robust before we tested on the field.",
      ],
      [
        "Pack detector readings into a bitmask",
        "Several detectors can change between checker calls, and a rear detector can change while the front-left stays on tape. Reporting only the highest-priority event would miss that. The checker posts the complete five-bit mask with every event, and the controller keeps the most recent mask so a timer expiration can act on current readings even if nothing changed during the settling interval.",
      ],
      [
        "Tune for the robot we actually had",
        "Simulation assumed ideal detectors and constant drive speeds. On the field, detector delay and motor reversal meant right turns after left turns fell short of 90 degrees. Lengthening those turns by 25% gave consistent alignment. The gap between the model and the robot is why field testing stayed in the loop after thousands of successful simulated runs.",
      ],
    ],
    results:
      "We passed the minimum specification checkoff on December 7, 2026, meeting the two-of-three-runs criterion. In one 77-second run the robot hit the opponent twice in four shots, scored on both towers, bumped into the opponent on the way to the second tower, recovered, reacquired the perimeter and finished with 43 seconds to spare. Total spend was $83.25 of the $150 budget. Known weaknesses: sensitivity to side contact and inconsistent ball release, where flywheel vibration occasionally let extra balls past the solenoid gate.",
    next: "I would split collision recovery into states that return control to the event service between movements, record repeated contacts to test whether a different escape path helps, and verify each component through the controller as soon as it arrives. The beacon detector's oscillation fault cost us about five days because it surfaced during integration instead of at receipt.",
  },
  audition: {
    problem:
      "Our fictional investors would take a catchy hook over a flashy guitar solo. We wanted the player’s rival to improvise the kind of music they thought would sell. How could we teach a computer to share their taste?",
    scope:
      "I led the 13-person team behind The Audition and programmed gameplay for the Windows demo. While developing the game in one class, I pitched the Hendrix Engine as our Game AI final project. I led the four-person engine team and co-designed the entire pipeline with Vivian Kim, William Liu and Elijah Martiniano. I also trained the PyTorch network that scores each solo.",
    features: [
      "The Hendrix Engine generates a new guitar solo for the opponent during each duel.",
      "The opponent plays in the same key and scale as the player and follows the game’s note transition rules.",
      "A PyTorch neural network scores each candidate solo against the fictional investors’ musical preferences.",
      "A genetic algorithm combines high-scoring riffs and varies their pitches to create new solos that fit a 32-beat turn.",
    ],
    flow: ["Generate solos", "Compare pairs", "Calculate Elo ratings", "Train the network", "Evolve new solos"],
    architecture:
      "We used a language model to generate 100 guitar solos in the form of sequences of notes and rests, each with a specified duration. The four of us listened to pairs of solos and voted as the investors. Each vote updated the two solos’ Elo ratings. We used a convolutional neural network to predict those ratings from note pitches and durations. The network serves as the genetic algorithm’s fitness function. It scores each solo so the algorithm can select the top half as parents for the next generation.",
    decisions: [
      [
        "Define what the investors would buy",
        "Before voting, we agreed to reward simple melodies, repeated motifs with small surprises and a clear ending. We marked down flashy runs and unresolved tension. Those choices shaped the training data and, ultimately, the riffs our opponent plays.",
      ],
      [
        "Fit every solo into one turn",
        "A turn lasts 128 time steps. Four long notes can fill the same turn as dozens of short ones. I padded the sequences to a common length and masked the padding so only the music contributes to the network’s score.",
      ],
      [
        "Preserve a riff’s rhythm",
        "Mixing individual notes from two parents often produced frantic solos. We got more recognizable melodies by splicing the parents at a single point. Mutations change or swap pitches while keeping the rhythm intact.",
      ],
    ],
    results:
      "We made 768 head-to-head comparisons. On 20 held-out solos, the model’s ranking had a Spearman correlation of 0.81 with our Elo ranking.",
  },
};

function renderRankingEvidence() {
  return '<figure class="engineering-evidence"><a href="/assets/The Audition/Hendrix-Rankings.png" target="_blank" rel="noopener" aria-label="Open the full ranking dashboard in a new tab"><img loading="lazy" src="/assets/The Audition/Hendrix-Rankings.png" alt="Hendrix Comparison dashboard showing 100 solo sequences, 768 comparisons, and an Elo-ranked sequence table"></a><figcaption><strong>The voting dashboard.</strong> We used it to track each solo’s Elo rating, wins, losses and number of comparisons.</figcaption></figure>';
}

export function renderEngineeringStudy(key) {
  const study = engineeringStudies[key];
  const results = `<section class="case-chapter split"><h2>Results</h2><p>${study.results}</p></section>`;
  const architecture = `<section class="case-chapter split"><h2>${key === "audition" ? "Hendrix Engine" : "Architecture"}</h2><div>
      <ol class="system-flow" aria-label="Workflow">${study.flow.map(step => `<li>${step}</li>`).join("")}</ol>
      <p>${study.architecture}</p>
    </div></section>`;
  const decisions = study.decisions.map(([title, body]) =>
    `<article class="decision"><h3>${title}</h3><p>${body}</p></article>`
  ).join("");
  return `
    <section class="case-chapter split"><h2>The problem</h2><div>
      <p>${study.problem}</p><h3>My role</h3><p>${study.scope}</p>
    </div></section>
    ${study.features ? `<section class="case-chapter split"><h2>Features</h2><ul class="features">${study.features.map(item => `<li>${item}</li>`).join("")}</ul></section>` : ""}
    ${key === "audition" ? architecture + results : results + architecture}
    <section class="case-chapter split"><h2>Notable Technical Decisions</h2><div>
      ${decisions}${key === "audition" ? renderRankingEvidence() : ""}
    </div></section>
    ${study.next ? `<section class="case-chapter split"><h2>What’s next</h2><p>${study.next}</p></section>` : ""}`;
}

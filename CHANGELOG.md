# Changelog

All notable changes to Life Solution. Format follows Keep a Changelog;
versions follow Semantic Versioning.

## [Unreleased]

### Added
- **Every dream now changes the picture.** The film used to draw four props
  between thirteen dreams — land borrowed the house, a degree was a mortarboard
  floating in the sky, and picking a wedding changed nothing at all. Each dream
  that has scenery now has its own, drawn in `src/components/DreamProps.jsx`
  and arriving alone in the year it was planned for:

  | Dream | What arrives |
  |---|---|
  | Higher studies | The client puts on cap, gown and hood, and holds the rolled degree |
  | Children's education | The children put the same kit on |
  | Buy a land | The deed held up in two hands — survey plan, signature and seal |
  | Build or buy a house | The house, standing behind the household |
  | Buy a vehicle | The car, pulling in from the right |
  | Foreign travel | An aeroplane, flying in from the left and holding in the sky |
  | Wedding, children's wedding | A flower arch, set back up the hill |
  | Retirement | A bench under a lamp, further back still |

  The degree is worn rather than stood beside: "my higher studies" is the
  client's own dream, so it is the figure already on screen who graduates. The
  shirt sleeves fade out as the gown fades in, so nobody is briefly armless,
  and the board settles onto the head a beat later.

  The frame still opens bare — the household on grass under an open sky — and
  fills one thing at a time. During the reversal each one leaves again, in
  order, and the gown comes back off.

  Family health, parents, business and settling loans have no scenery yet. They
  keep their card, their dot on the axis and their spoken line.
- **`npm run shots` photographs the film while it runs.** The scene is SVG at
  coordinates that were reasoned about rather than looked at, which is how a
  prop ends up standing in front of somebody's face. This plays the real film
  in the real runtime and writes frames to `tools/shots/`, including the
  crowded case no client would ever pick. It also asserts that exactly one
  subtitle is on screen.
- **The three typefaces are bundled.** `Inter`, `Outfit` and `Noto Sans
  Sinhala` were named in the design tokens and never loaded, so every
  surface fell back to Segoe UI and Sinhala depended on the laptop
  happening to carry Iskoola Pota. All three now ship in `src/fonts/` as
  one variable file each — 206 kB for the set — fetched by `npm run fonts`
  and never asked for at runtime. Fonts are the second binary exception D2
  allows, and all three are SIL OFL 1.1.
- **A calm score on the screens the client is talked through.** Four slow
  chords, thirty-two seconds round, warm rather than bright. It sits at
  `BED_AMBIENT` (0.055), roughly a third of the film's bed, and drops to
  almost nothing whenever Jeni speaks. The film still scores itself and the
  intro still carries its own audio.

  Intake and the dream table stay silent, and their hover tones are gone.
  Those two screens are data entry — the advisor is typing a stranger's
  income and their children's ages while the client watches, and anything
  repeating underneath that reads as a machine beeping at them.
- **A smoke test that mounts every route.** `npm run smoke` loads the built
  app in Electron, seeds a complete session, and visits all eight routes at
  1024×680 in English, at 1920×1080 in Sinhala, and signed out — failing on
  any console error, exception, blank render or missing font. Both of the
  historical white-screen defects passed lint and build; this is the check
  that would have caught them.
- **A content-security policy on the packaged app.** `connect-src 'none'`
  and `default-src 'none'` make D1 something the runtime enforces rather
  than something a reviewer has to notice: a stray `fetch` or a CDN font
  added later cannot leave the machine. Injected at build time only, so hot
  reload still works.

### Changed
- **The smash is two smaller cars that travel, then meet.** They start
  off both edges and close; the glass then breaks across the whole
  display, not as a mark in the middle.
- **The film score now follows the picture instead of dropping out.**
  The open years sit on the unused cinematic bed; the smash ducks
  the unease bed rather than killing it; a thin fracture pad holds
  the reverse; glass gets its own crack; the road has a low rumble
  under the cars. Voice still ducks the bed, but not to silence.
  A female client is no longer told "he is alive."
- **The household stands in the middle of the film.** The house walks
  in from the left. The land sheet is a 2D site plan now — plot
  boundary, building, road, north arrow and chainage — not a
  diamond in a box. It still comes from the right, shakes, and
  settles into the client's hand.
- **Light in the film only where the story is warm.** The open years
  carry sun-shafts and pollen; a dream landing sends one gold ring
  across the family; arrived scenery keeps a sun-kiss; the last year
  warms the frame. The accident and the hospital are left as they
  were — more light there would dress the wrong beat.
- **The family in the film is drawn as people, not toons.** Round balloon
  heads, closed happy-eyes and chunky sausage limbs are gone. Each figure
  has a jaw, a neck, open brown eyes, a waist, and hair that falls past
  the shoulders on the women. Skin is a warmer Sri Lankan tone. The
  graduation kit still fits the same body.
- **When the years are complete, flowers bloom around the family.** The
  payoff used to scatter coloured dots across the sky. It now opens a
  small garden at the grass — eight blooms, a few petals lifting once —
  and holds them through the "not one promise broken" beat. Reduced
  motion keeps the flowers still and skips the petals.
- **The timeline is read out plainly instead of hinted at.** Each year that
  holds a dream used to be announced as "at the end of the third year", with
  the dream named only on the card. It now says the year, the age the client
  will be in it and the dream itself in one sentence — "2031. You are 39. Your
  dream for this year — build or buy a house." The age is theirs, so the line
  cannot be pre-recorded; it is spoken dynamically, and in Sinhala goes through
  the same transliteration as the rest of the session. Where the age was never
  given, the sentence drops that clause rather than guessing.

  The ten `year_1` … `year_10` entries in `src/data/narration.js` are gone with
  it, so nobody edits a line the film no longer speaks.
- **Dreams no longer drift away from the family.** The props sat in the layer
  that slides under the camera push while the household sat still, so by the
  last year the house had wandered 130 units away from the people living in it.
  They now hold with the family; the sky, hills and ground still drift.
- **The recorded voice is a Microsoft neural engine, not Piper.** English
  is `en-US-AvaNeural` and Sinhala is native `si-LK-ThiliniNeural` — the
  Sinhala lines are no longer an English model speaking Sinhala phonemes.
  All 118 files in `public/voice/` are re-rendered at 24 kHz / 96 kbps.
  `node tools/generate-voice.mjs --force` rebuilds them; Piper remains
  available in `tools/build-voice.mjs` as a fully offline fallback.
- **The score is held down for as long as a line actually runs.** Ducking
  used to be a guess — drop the music, then raise it again after four
  seconds whether the sentence had finished or not. The voice-over manager
  now holds the duck from the moment a line starts until it reports back by
  any of its four routes, so the music can no longer swell up mid-sentence.
- **A limiter across the output.** The film can stack the crash, the dread
  drone, the heart monitor and the score on one beat, which sums into
  distortion on a laptop speaker and reads as a broken app rather than as
  drama.

### Fixed
- **The client's name is never spoken.** After they type it, Jeni says
  "What a good name" / "හරිම හොඳ නමක්" and the session continues. The
  film, the intake summary and the report story used to greet them by
  name; those lines now address "you". The name still appears on screen
  — the intro card, the film title, the report heading — it is just not
  read aloud, so a Sinhala name is no longer fed to an English voice.
- **The film's dream total was unreadable, and in the sky.** The running
  figure used the console's light `--ink` on a white card, so "LKR 16 000 000"
  was on the frame and still invisible. It now sits centred under the
  timeline, in Inter, in the same dark ink as the rest of the film chrome.
- **The Stage 2 empty state went nowhere.** "Go to the form" routed to
  `/chat`, which does not exist, so an advisor who opened Dreams first
  landed on a blank hash. It now goes to `/survey`.
- **Jeni was silent on the dream table.** The first-pick line was on the
  card and never spoken. She now reads `jeni_first_pick` when the table
  opens.
- **Film captions drifted from the recordings.** Accident, hospital,
  reversal and closing lines on screen were a second, slightly different
  script from the mp3. They now show the same words that are heard.
- **Light film chrome used the console's light ink.** Dream names on the
  year badge, the play-screen title and the overlay copy were `--ink`
  (#EDF3FC) on white, so they were in the DOM and still unreadable. They
  now use the same dark ink as the title.
- **The opening greeting and the film recap now have recordings.**
  `jeni_hello` ("What a good name.") and `recap_cover` were spoken by the
  system voice because the mp3s did not exist yet. Both languages are
  recorded.
- **The film ends on the list, spoken.** After the zero, the same dream
  table from the plan fades in — year, name, amount — and the voice reads
  the total, then the line that the cover has to be at least as big as the
  dream. The figures are the client's. Nothing is invented.
- **The everyday clothes leave when the degree arrives.** The gown used to
  sit on top of the shirt, so the person on screen never looked like they had
  changed. Shirt, trousers and sleeves now fade out as the cap, gown, hood and
  scroll fade in — same figure, different kit. The land file is larger, held
  in two hands, and titled `PROPERTY DETAILS` as asked.
- **Film chrome no longer pops on.** The year badge, the dream name, the
  caption, the replay control and the cut to the hospital all used to appear
  in a single frame. Each now fades and lifts in over half a second, and when
  a dream lands the picture starts moving before the name on the badge, so the
  frame does not fill all at once. `prefers-reduced-motion` still cuts the
  motion to nothing.
- **The sun no longer walks the sky.** It used to track the plan — low in the
  east at year one, high and west by the last — which read as a clock rather
  than as a day, and pulled the light across the family's faces. It now holds
  at noon. Time is on the axis underneath.
- **The dream card sat on the house.** It floated off the timeline node, so a
  dream in year two or three landed in the middle of the frame — over the
  graduate, the roof, the car. The year, the dream and the amount now sit
  together in the year badge at the top left. The lit dot on the axis is still
  what records that the goal was reached.
- **Two subtitles on the film at once.** The floating voice caption is mounted
  for the whole session, and the film writes its own caption in the client's
  own names and numbers, so both sat on the frame at the same time saying the
  same thing in different words. The overlay now stands down on `/journey` and
  the film owns its subtitle. `npm run shots` fails if more than one is up.
- **The subtitle ran ahead of the voice.** Lines are read one after another,
  but the caption went up the moment the line was queued — so the words on
  screen belonged to the next sentence while the previous one was still being
  spoken. `speakLine` and `speakDynamic` now take an `onStart`, fired when the
  line actually begins. It fires in silent mode too: with no voice available,
  the caption is the only thing carrying the script.
- **At 1024×680 the running total ran across the whole sky.** Below 1180px it
  dropped out of position and into the flow as a full-width white bar, which
  is the only band the film has for a roof, a mortarboard or an aeroplane —
  and it painted over the year badge, which had therefore never been seen at
  the minimum supported size. It stays a corner card here too, just smaller.
- **The dreams stayed brightly lit through the accident.** The sky, ground and
  foreground all darken when the film turns; the props did not, so a sunlit
  house and a graduate in full colour sat pasted over a night road.
- **The speaker button now means silence.** It only ever moved the Web Audio
  master gain, and narration is an `<audio>` element and the speech engine —
  neither of which that gain can reach. Turning sound off in front of a
  client left Jeni talking. All three are switched together, and the
  confirming click is swallowed on the way off.
- **Sinhala rendered in a font with no Sinhala in it.** Anything reached by
  `--font-display` — headings, every monetary figure, the step numbers — was
  asking Outfit for glyphs it does not have. Every stack now ends in Noto
  Sans Sinhala and each face is declared over the range it actually covers,
  so the browser resolves per character and a Sinhala word renders correctly
  even on a surface that forgot its `.si` class.
- **Every film narration line ducked the music twice**, arming two restore
  timers, neither of which was tracked or cancelled. One duck, one tracked
  timer, and the level is recomputed from current state rather than assumed.
- **Replaying the film left the score running** over the ready screen.
- **The studio kept whatever mood was auditioned in it.** Closing it hands
  the score back to the screen underneath.
- **`<html lang>` never changed.** It said `en` through an entire Sinhala
  session, which is what a screen reader reads it as.

## [2.0.0] — 2026-09-08

Everything from here down to 1.0.0 ships in this release: the film that opens
the session, Jeni herself, the card-stack intake, the scored soundtrack and the
four voice routes. `package.json` is stamped 2.0.0, so the installer no longer
reports the version of the release before it — the open item left at the end of
the section below.

## The name in the film, the details on the card stack

### Added
- **Jeni is a machine.** The drawn woman is retired; the assistant beside the
  intake, in the film's name card and at the head of the goal thread is now a
  hovering robot — white shell, navy plate, gold trim, a gold-rimmed visor with
  two lit eyes. She floats rather than stands, so nothing about her has to
  pretend to be a person: the hands drift a beat behind the body, the antenna
  and the chest core pulse, the visor carries scanlines, and a jet spills out
  from under the hem. The mouth is a five-bar equaliser that moves only while
  audio is genuinely playing; the same three bars appear on the thread avatar.
  Head tilt and wide eyes for listening, a lean and a gesture for speaking, a
  wave and a hop for the greeting. Under `prefers-reduced-motion` she holds
  still and lit, and the captions carry the speech.
- **Sinhala is recorded from Sinhala.** Piper phonemises with eSpeak NG, which
  speaks Sinhala, so the recordings are made from the Sinhala text itself
  rather than from a romanisation: ඔබේ නම is rendered `/ˈobeː nˈɐmə/` instead of
  "oh-bay nah-mah". Measured across every line in the script, 99.8% of the
  phonemes eSpeak produces for Sinhala are ones the voice model already knows.
  All 59 Sinhala lines are re-rendered this way.
- **An amount is read back in threes as it is typed.** 44456400 appears as
  `44 456 400` in the monthly-income field and in every dream amount, so forty-
  four lakhs cannot be mistaken for four crores at the moment the figure is
  entered. `MoneyInput` is one component behind both: the grouping is display
  only, `onChange` still hands up plain digits, and the caret is counted in
  digits rather than characters so a separator appearing to its left does not
  throw it to the end of the field. Backspace against a separator takes the
  digit in front of it rather than a space the field would put straight back,
  non-digits are dropped, and a leading zero is not stored.
- **The film ends on the name.** When the intro video reaches its end — or the
  client skips — the frame dims and a glass card opens over it with Jeni beside
  one field labelled "Your name", already holding the caret. Nothing is said
  aloud here: the name is handed to stage one through the router, so the intake
  screen opens already knowing who it is talking to, greets the client by name
  once, and shows the name as an answered row rather than asking again.
- **A spoken summing-up before the goals.** Once the details are in, Jeni says
  four lines built entirely from the client's own answers: their age and the
  working years left before sixty, who depends on the income, what that income
  adds up to across those years, and that every rupee of it is spent by
  decisions made one at a time. The same lines appear on a card, with the
  illustrative disclaimer the lifetime figure requires (D7) directly beneath.

### Changed
- **Stage 1 is the card stack again, with Jeni beside it.** The message thread
  is retired; `/chat`, `ChatIntake.jsx` and `ChatAnswer.jsx` are removed and the
  stepper's first step points at `/survey`. Questions reveal one at a time as
  before, but Jeni now asks each one aloud: the card carrying it appears the
  moment she starts, so the words are readable while she says them, and its
  controls arrive when she stops. The space those controls will take is held
  open by a waiting indicator, so nothing on the page jumps.
- `Survey.jsx` keeps only the orchestration; the cards, the choice grid, the
  child rows and the collapsed answered row moved to `SurveyQuestion.jsx`, and
  `answerText` moved to the question schema in `data/questions.js`. The inline
  styles those pieces carried are now classes in `chat.css`.
- **Restart** clears the draft and returns to the film rather than blanking the
  form in place, so the next client gets the whole session. It no longer calls
  `window.confirm`, which is on the banned list.

- **The film leaves half a second early.** Each of the three greeting videos
  ends on a held frame; playback now hands over to the name card `0.5s` before
  the last frame. The cut is timed from where playback actually is rather than
  from `timeupdate`, which only fires four times a second, and the timer is
  cleared on pause and on unmount.

### Changed
- **The narration is recorded in a higher-quality voice.** `en_GB-cori-high`
  replaces `en_GB-jenny_dioco-medium` — the same British female register at
  Piper's "high" tier rather than "medium" (a 114MB model against 63MB, both
  at 22.05kHz). It carries every Sinhala phoneme eSpeak produces, same as
  before. All 118 lines are re-rendered. The voice is one constant at the top
  of `tools/build-voice.mjs`; `jenny` and `alba` are still on disk, so going
  back is one word and one `--force` run.
- **Every amount is grouped in threes, everywhere.** `num()` now separates
  with a no-break space — `LKR 1 250 000` — matching the way a figure is
  typed into the field. The speech engine takes the separators back out
  before it reads a number, so a total is still said as one figure and not
  as three.
- **She speaks more slowly.** The default rate drops from 0.78 to 0.70, the
  Sinhala phonetic route from 0.71 to 0.64, and the recorded narration is
  re-rendered at `length_scale` 1.36 with a 0.70s beat between sentences.
  A machine that already carries a stored speech config keeps only the
  choices the advisor made by hand; the pace comes from the new defaults.
- **A voice is only ever chosen from the engines installed on the machine.**
  The old ranking preferred anything called "natural", "neural" or "online",
  and a Microsoft Online voice streams from a server — a runtime network call
  (D1) hidden inside the voice picker. Online voices are now filtered out of
  the studio's list and can never be selected automatically. Among what is
  left the order is: a natural female engine, any natural one, then the
  known-good names.
- **The installer is rebuilt and stamped 2.0.0**
  (`release/Life Solution Setup 2.0.0.exe`, 95 MB). It carries the three intro
  films and the narration inside `app.asar`. It is still unsigned and still uses
  the default Electron icon.

### Fixed
- **Syllable hyphens were making the voice choppy.** A written phonetic like
  "pra-dhaa-na" reaches an English engine as four words, each with its own
  stress. eSpeak NG speaks Sinhala, so this could be measured rather than
  argued: phonemise the Sinhala with its `si` voice, phonemise the spelling
  with `en-gb`, compare. Over 60 lines, syllable-by-syllable spelling lands
  76% away from the Sinhala and running the syllables together lands 63%; on
  the hand-written lines the same change moves 71.8% to 62.6%. The hyphens
  stay in the data files, where they make an entry readable, and are stripped
  on the way to the engine.
- **Sinhala typed during the session reached the voice as letters.** A name, a
  figure, a total — none of it can be given a hand-written transcription in
  advance, so it went to an English engine as Sinhala script and came out as
  nothing or as spelled-out characters. `utils/sinhala.js` now writes any
  Sinhala text the way the hand-written lines are written — ආයුබෝවන් becomes
  `aa-yu-boh-wan` — so the whole session is spoken in one accent. Checked
  against the transcriptions already in the script: it reproduces them, down
  to `pra-dhaa-na`, `chith-ra-pa-ta-yak` and `sing-ha-la`.
- **Names and loan words are said as words, not spelled out.**
  `data/pronunciation.js` holds the exceptions the letter-by-letter rules get
  wrong — ජෙනී is "Jenny", ලැප්ටොප් is "laptop", රු. is "rupees" — and an
  advisor can add a word without opening a component.
- **`node tools/build-voice.mjs` could no longer start.** The data modules it
  loads had picked up an extensionless import, which Node does not resolve, so
  the narration could not be re-rendered at all. Those imports now carry `.js`.
- **`jeni_begin` had no recording** and fell through to the Windows voice
  mid-conversation. The Sinhala side now also covers every line that has no
  hand-written transcription, by spelling it out the same way the live voice
  does: 59 lines in each language, up from 52 in Sinhala.

### Removed
- The eight orphaned recordings of the retired opening lines
  (`jeni_ask_name`, `jeni_morning`, `jeni_afternoon`, `jeni_evening` in both
  languages). Nothing had played them since the film stopped asking for the
  name aloud.
- **The spoken opening.** `jeni_ask_name` and the three greeting lines
  (`jeni_morning`, `jeni_afternoon`, `jeni_evening`) are out of `VOICE_LINES`,
  along with `greeting()` and `greetingId()` — nothing plays them now that the
  film ends on a field and Jeni greets by name in stage one instead. The
  recordings themselves are left in `public/voice/` untouched.

### Fixed
- **Admin Central was a white screen.** `AdminDashboard` used `AnimatePresence`
  without importing it, so the route threw on mount — lint and build both clean,
  exactly the class of defect D9 exists for. The import is back and the add-user
  panel animates again.
- **`SummaryReport` called a hook conditionally.** The narration `useEffect` sat
  below the "nothing to show yet" early return, so the hook order changed with
  the stored record. The record check now lives in a thin outer component and
  the report itself is a child whose hooks always run. Everything the page shows
  — including the script Jeni reads — is derived by one `buildReport(record,
  lang)` behind a `useMemo`, so an unrelated re-render can no longer restart her
  mid-sentence, and the two headings she speaks are the ones the page prints.
- `VideoIntro` had an unused `useEffect` import and hard-coded its overlay
  entirely in inline styles; both are gone.

## Jeni opens the session

### Changed
- **The session opens on Jeni, not on a form.** The welcome screen — its scene, its
  headline and the Mr./Ms./Ven. question — is gone. The intro film hands straight over to
  `/chat`, where Jeni is on screen animated from the first frame: she waves and nods
  through the greeting, introduces herself, then asks for the name. Nothing is asked of
  the client before she has introduced herself. `Welcome.jsx`, the `WELCOME` and
  `HONORIFICS` copy, `honorificById` and every `.welcome-*` style are removed with it.
- **Every line is now spoken in full before the next begins.** The conversation runs
  through `utils/dialogue.js`, a queue that shows the typing dots, puts the words on
  screen, speaks them, and only then moves on. The old fixed `setTimeout` delays — 2800ms
  after the greeting, 2000ms after the name — meant a line that ran long was cut off by
  the one behind it. The client's answer control appears on `onIdle`, so it can no longer
  arrive while she is still mid-sentence.
- **Nothing plays behind her.** Background music is stopped on every screen but the film,
  which keeps its scored soundtrack. `startMusic` is gone from `/chat`, `/dreams` and the
  legacy `/survey`; the route guard in `App.jsx` now stops music anywhere but `/journey`.

### Fixed
- **Whole stretches of dialogue went unspoken.** `onUtteranceEnd` in `utils/speech.js` was
  a single callback slot, and the voice-over manager had registered its own completion
  handler there at import. Any screen calling `onUtteranceEnd(...)` silently replaced it,
  and calling `onUtteranceEnd(null)` on unmount removed it for the rest of the session. So
  the first line spoken by the system voice never reported back, `speaking` stayed true
  forever, and every line queued behind it — from "Hello {name}" onward — was never
  spoken at all. Starts and ends are now subscriptions with unsubscribe functions, and the
  manager's own wiring cannot be unhooked by a screen.
- **A line that ends without an end event no longer stalls the app.** Every route reports
  completion exactly once, guarded by a token so a late event from an abandoned line is
  ignored, and backed by a watchdog sized from the audio's own duration or the reading
  time of the words. With no voice on the machine at all, lines still take their reading
  time so the conversation keeps its rhythm.
- **The questions had no words behind them.** `speakLine` resolved text only against the
  film's `LINES`, so `q_age`, `jeni_intro` and the rest resolved to `null` — no caption,
  and no text for the speech engine when the recorded file was missing. `data/voiceLines.js`
  now merges the film lines, Jeni's lines and the question labels into one registry.
- **Sinhala dynamic lines were read as Sinhala script by an English voice.** Jeni's
  greeting with the client's name and her closing reflection now carry `siSay` phonetics,
  the same arrangement the film narration uses.
- Jeni's last line was hidden behind the answer control when it appeared, and the
  auto-scroll used `scrollIntoView`, which walked up the ancestors and dragged the whole
  page sideways. The thread now scrolls itself, and follows the control when it resizes.
- The next question's buttons flashed on screen for a frame before Jeni had asked it.

## [Unreleased]

### Added
- **Jeni is a person now.** A drawn half-body character (`JeniCharacter.jsx`) who is on
  screen from the first frame of the welcome and stands beside the intake thread. She
  breathes, blinks and sways when nobody is talking to her; the mouth, head and one hand
  move only while audio is genuinely playing, driven by `onSpeechEnd` / `onUtteranceEnd`
  rather than a timer.
- **She speaks from the start**, rather than posting messages. Sixteen fixed lines plus the
  ten question labels are rendered to audio at build time by `tools/build-voice.mjs`
  (en 62 files, si 52 files, 3.9 MB) and resolve through the existing four-route chain;
  anything carrying a name or a number goes to the system voice instead.
- **A scored soundtrack** replacing the single background loop. Five moods — `calm`,
  `building`, `full`, `unease`, `sustained` — each its own ensemble of pads, drone, bell,
  arpeggio and pulse. `setMood()` crossfades between them, so the film never hard-cuts
  from one feeling to the next, and `setIntensity()` opens the filter and fills in the
  arpeggio as the plan is paid for. Silence at zero.
- **More motion in the film**: the sun now crosses the sky as the years pass, tied to
  `yearMark / horizon`; grass sways, a butterfly crosses the garden and a kite flies when
  the household has children. The crash lays skid marks a beat before contact, throws
  windscreen glass with the panels, and leaves smoke hanging afterwards.
- Music behind the conversation on `/chat`, which was silent on a direct load.
- `CLAUDE.md` — prime directives, definition of done, anti-patterns, storage-key
  contract, build commands and the two historical runtime-only defects.
- `PLAN.md` — the v2.0 phase plan with a checkbox per deliverable.
- `AUDIT.md` — Phase A audit with measured contrast, flash-rate, audio-loudness and
  re-render findings, and a prioritised P0/P1/P2 backlog.
- Version control: repository initialised, current tree committed as the v1.0.0
  baseline.

### Fixed
- Jeni's message rows carried `m.from` verbatim as a class, so every line she spoke also
  matched the `.jeni` panel rule and inherited its border, shadow and `height: 100%` —
  a 48px bubble sitting in a 154px card. Rows are now `from-jeni` / `from-client`.
- She greeted and asked for the name in one breath and then asked for it again. The
  greeting and the question are now one line each, and `OPENING.askName` reads as the
  sentence the rendered audio already spoke.
- At the supported minimum of 1024×680 the header brand wrapped onto three lines into the
  stepper, and Jeni was hidden outright by a 1060px breakpoint. The brand no longer
  shrinks, the stepper tightens instead, and she narrows to fit rather than disappearing.
- Grass tufts were drawn at y=214 in a viewBox whose bottom edge is y=146, so they never
  rendered.

### Changed
- Rebuilt the Windows installer from the current source
  (`release/Life Solution Setup 1.0.0.exe`, 82 MB). The previously installed copy
  predated this session's fixes.

### Notes
- Verified by running the film end to end and reading the audio graph: 252 oscillators
  across ~95 seconds, all stop-scheduled, no leak. Frequency capture confirms each mood
  actually plays — `full` on C/F/G (349.23, 392, 523.25), `unease` on the minor second
  (233.08, 311.13), `sustained` on 55/110/164.81 — and that the phases cross-fade.
- The rebuilt installer still reports version 1.0.0, the same as the copy already
  installed, despite containing different code. Version stamping is Phase K4.

## [1.0.0] — 2026-09-01

First working release: four-stage advisor session (intake, dreams, film, plan),
narrated ~100-second film, printable plan, NSIS Windows installer, SRS Rev. 1.

## Premium pass — UI, film and sound

### Design system
- New palette: deep indigo ground, warm brass accent, blue-biased neutrals,
  replacing the generic violet/blue gradients. Every text pair measured
  against WCAG 2.1 AA before shipping.
- Fixed 9 of 9 previously failing contrast pairs. Muted text went from
  3.66:1 to 6.08:1; interactive borders from 1.22:1 to 3.37:1.
- Gold is now an accent, never a button fill under white text (it could
  only reach 3.22:1). Indigo carries the actions at 9.71:1.
- Tinted elevation, refined radii, 44px minimum control height,
  focus-visible rings throughout.
- `prefers-reduced-motion` now honoured app-wide through a single
  `--motion` token; previously it was respected nowhere.

### The film
- Goal cards now clear one by one as the next year opens, so the frame
  stays on the family rather than filling with labels.
- The accident is now a ten-wheel lorry bearing down from the right with
  its headlights leading. The frame cuts at contact; the impact is heard,
  never depicted.
- Warmer grading at the payoff, colder and darker through the accident.
- Vignette, fine grain, glass cards and deeper shadows on the stage.

### Sound
- The crash was measured at 11.1 dB above the music bed, arriving out of
  a hard cut to silence — a jump-scare in a quiet room. It is now 5.4 dB
  over the bed, the music ducks instead of cutting, and an air-horn leads
  the impact so it is anticipated.
- Milestones are a struck bell with fifth and octave rather than a single
  sine beep; the payoff arpeggio now settles onto a held chord.

### Unchanged
- No logic touched: storage contract, schedule structure, needs figures,
  narration script and routing all as they were.

## Narration voice

### Added
- The film is now narrated by a real neural voice (Piper, en_GB Jenny)
  rather than the Windows SAPI voice. 36 lines in each language,
  pre-generated to `public/voice/<lang>/*.mp3` — 2.4 MB total.
- `tools/build-voice.mjs` regenerates the audio from `narration.js`.
  Piper and the 60 MB voice model live in `.voicebuild/`, which is
  git-ignored and never ships. The app makes no network call at runtime.
- Delivery is deliberately unhurried: phonemes stretched 1.22x, 0.55s
  between sentences, and slight noise on duration so it does not sound
  metronomic. 112s of English, 185s of Sinhala.
- Sinhala is read from the phonetic transcription already in the script.
  Far better than the Windows voice, still not a native recording.

### Fixed
- Vite no longer watches `release/`; packaging used to kill the dev
  server with an EBUSY on electron-builder's temp files.

## Dark blue console, welcome scene and Jeni

### Added
- A welcome screen that opens the session: a life that worked, at golden
  hour — house, car, family — held for a beat before the invitation
  appears. Mr./Ms./Ven. is chosen here and carried into the record.
- **Jeni**, an assistant who runs the intake as a conversation. She
  greets by the hour, asks for a name, then walks the same ten questions
  the form used, and closes with one observation drawn from the answers
  the client just gave.
- Jeni sits beside the goal table in Stage 2 and acknowledges each
  choice, cycling through seven reactions so none repeats back to back.
- Every word she says lives in `src/data/jeni.js`, in both languages.

### Changed
- The whole product is now a deep blue console; the film and the money
  are the only bright things on it. All 18 measured pairs pass AA.
- Gold is the accent and the only warm colour on screen.
- The film's picture gains height and the axis loses it.
- The printed plan stays light: print overrides the palette.

### Unchanged
- The questions, their conditions and their validation; the storage
  contract; the needs figures; the narration and the film schedule.

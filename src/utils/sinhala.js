/* ============================================================
   SINHALA, WRITTEN SO AN ENGLISH VOICE CAN READ IT
   ------------------------------------------------------------
   Windows has no Sinhala voice. Every scripted line therefore
   carries a hand-written `siSay` — the same words spelled the
   way an English engine has to see them.

   Nothing typed during the session can be written by hand: the
   client's own name, a figure, a total. Those used to reach the
   engine as Sinhala script, which it either skipped or read as
   letters. This turns any Sinhala text into the same phonetic
   spelling the hand-written lines use, so the whole session is
   spoken in one accent.

   Sinhala is an abugida: a consonant carries an inherent "a"
   unless a vowel sign replaces it or hal kirīma (්) removes it.
   A dead consonant closes the syllable in front of it — ගන්න is
   ga-n-na, written "ganna" — and starts the word when there is no
   syllable yet, so ප්‍රධාන is "pradhaana".

   The syllables run together on purpose. eSpeak NG speaks Sinhala,
   so what a word should sound like can be measured rather than
   guessed: phonemise the Sinhala with its `si` voice, phonemise a
   spelling with `en-gb`, and compare. Over 60 lines of the script,
   spelling by syllable — "pra-dhaa-na" — lands 76% away from the
   Sinhala, and running them together lands 63%. Every hyphen makes
   the engine start a new word, with a new stress on it.

   Words the table gets wrong, and every loan word, are listed in
   data/pronunciation.js instead. Add to that file, not this one.
   ============================================================ */

import { SAY_AS, SHORT_FORMS } from '../data/pronunciation.js';

const HAL = '\u0DCA';
const ZWJ = '\u200D';
const ANUSVARA = '\u0D82';
const VISARGA = '\u0D83';

/** The half-nasal consonants. The nasal closes the syllable in front, the
    way it is heard: හොඳ is "hon-da", not "ho-nda". */
const PRENASAL = { 'ඟ': ['n', 'g'], 'ඦ': ['n', 'j'], 'ඬ': ['n', 'd'], 'ඳ': ['n', 'd'], 'ඹ': ['m', 'b'] };

/** A consonant, without its inherent vowel. */
const CONSONANT = {
  'ක': 'k', 'ඛ': 'kh', 'ග': 'g', 'ඝ': 'gh', 'ඞ': 'ng', 'ඟ': 'ng',
  'ච': 'ch', 'ඡ': 'chh', 'ජ': 'j', 'ඣ': 'jh', 'ඤ': 'ny', 'ඥ': 'gny', 'ඦ': 'nj',
  'ට': 't', 'ඨ': 'th', 'ඩ': 'd', 'ඪ': 'dh', 'ණ': 'n', 'ඬ': 'nd',
  'ත': 'th', 'ථ': 'th', 'ද': 'd', 'ධ': 'dh', 'න': 'n', 'ඳ': 'nd',
  'ප': 'p', 'ඵ': 'ph', 'බ': 'b', 'භ': 'bh', 'ම': 'm', 'ඹ': 'mb',
  'ය': 'y', 'ර': 'r', 'ල': 'l', 'ව': 'w', 'ළ': 'l', 'ෆ': 'f',
  'ශ': 'sh', 'ෂ': 'sh', 'ස': 's', 'හ': 'h',
};

/** A vowel sign, replacing the inherent "a". */
const SIGN = {
  '\u0DCF': 'aa', '\u0DD0': 'a', '\u0DD1': 'aa', '\u0DD2': 'i', '\u0DD3': 'ee',
  '\u0DD4': 'u', '\u0DD6': 'oo', '\u0DD8': 'ru', '\u0DD9': 'e', '\u0DDA': 'ay',
  '\u0DDB': 'ai', '\u0DDC': 'o', '\u0DDD': 'oh', '\u0DDE': 'au', '\u0DDF': 'lu',
};

/** A vowel standing on its own. */
const VOWEL = {
  'අ': 'a', 'ආ': 'aa', 'ඇ': 'a', 'ඈ': 'aa', 'ඉ': 'i', 'ඊ': 'ee',
  'උ': 'u', 'ඌ': 'oo', 'ඍ': 'ri', 'එ': 'e', 'ඒ': 'ay', 'ඓ': 'ai',
  'ඔ': 'o', 'ඕ': 'oh', 'ඖ': 'au',
};

const isSinhala = (s) => /[\u0D80-\u0DFF]/.test(s);

/** One word of Sinhala script as hyphenated syllables. */
function syllables(word) {
  const out = [];
  let pending = '';                     // a dead consonant with nowhere to sit yet

  /** Start a syllable, taking any dead consonant waiting at the front. */
  const push = (syllable) => { out.push(pending + syllable); pending = ''; };

  /** Close the syllable already spoken, or hold the sound for the next one. */
  const close = (tail) => { if (out.length) out[out.length - 1] += tail; else pending += tail; };

  for (let i = 0; i < word.length; i += 1) {
    const ch = word[i];
    if (ch === ZWJ) continue;

    if (ch === ANUSVARA) { close('ng'); continue; }
    if (ch === VISARGA) { close('h'); continue; }

    if (VOWEL[ch]) { push(VOWEL[ch]); continue; }

    if (PRENASAL[ch]) close(PRENASAL[ch][0]);
    const cons = PRENASAL[ch] ? PRENASAL[ch][1] : CONSONANT[ch];
    if (!cons) { if (out.length) close(ch); else pending += ch; continue; }

    const next = word[i + 1];
    if (next === HAL) { close(cons); i += 1; continue; }
    if (SIGN[next]) { push(cons + SIGN[next]); i += 1; continue; }
    push(cons + 'a');
  }

  return out.join('') + pending;
}

/**
 * Sinhala text as something an English voice can say. Anything that is not
 * Sinhala — a name in Latin letters, a figure — is handed back untouched.
 */
export function toSpokenSinhala(text) {
  if (!text || !isSinhala(String(text))) return String(text ?? '');

  const written = Object.entries(SHORT_FORMS)
    .reduce((acc, [short, said]) => acc.split(short).join(said), String(text));

  return written.replace(/[\u0D80-\u0DFF\u200D]+/g, (run, at, whole) => {
    if (SAY_AS[run]) return SAY_AS[run];
    const said = syllables(run);

    /* "රුපියල් 150000ක්" — the ක් on the end of a figure is grammar, not a
       word. Left in, the engine spells the letter out after the number. */
    if (/\d/.test(whole[at - 1] || '') && !/[aeiou]/.test(said)) return '';

    return said;
  });
}

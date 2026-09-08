/* ============================================================
   THE CONVERSATION RUNNER
   ------------------------------------------------------------
   Jeni says one thing at a time, and finishes saying it.

   A screen hands this a queue of lines. For each one it shows the
   typing dots for a beat, puts the words on screen, speaks them,
   and only then moves to the next. Nothing is driven by a guessed
   delay, so no line is ever cut off by the one behind it and none
   is skipped when the machine reads more slowly than expected.

   When the queue empties it calls `onIdle`, which is how a screen
   knows it is the client's turn: the answer controls appear when
   she has actually stopped talking, not while she is mid-sentence.
   ============================================================ */

import { speakLine, speakDynamic, stopVoiceover } from './voiceover';
import { spoken } from '../data/jeni';

const THINK_MS = 520;   // the pause before she starts, as typing dots
const BEAT_MS = 300;    // the breath between one line and the next

/**
 * A step is `{ text: { en, si, siSay? }, voiceId?, wave?, think?, after? }`.
 *
 * @param lang      ()        — the language right now, read as each line starts
 *                              so a switch mid-conversation is picked up
 * @param onTyping  (boolean) — show or hide the typing dots
 * @param onSay     (step)    — put this line's words on screen
 * @param onIdle    ()        — the queue is empty; the client's turn
 */
export function createDialogue({ lang, onTyping, onSay, onIdle }) {
  let queue = [];
  let running = false;
  let cancelled = false;
  const timers = new Set();

  const wait = (ms) => new Promise((resolve) => {
    const id = setTimeout(() => { timers.delete(id); resolve(); }, ms);
    timers.add(id);
  });

  const speak = (step) => new Promise((resolve) => {
    let settled = false;
    const done = () => { if (!settled) { settled = true; resolve(); } };
    const now = typeof lang === 'function' ? lang() : lang;
    if (step.voiceId) speakLine(step.voiceId, now, { onEnd: done });
    else speakDynamic(spoken(step.text, now), now, { onEnd: done });
  });

  async function run() {
    if (running) return;
    running = true;
    while (queue.length && !cancelled) {
      const step = queue.shift();
      onTyping(true);
      await wait(step.think ?? THINK_MS);
      if (cancelled) break;
      onTyping(false);
      onSay(step);
      await speak(step);
      if (cancelled) break;
      await wait(step.after ?? BEAT_MS);
    }
    running = false;
    onTyping(false);
    if (!cancelled) onIdle?.();
  }

  return {
    /** Queue one or more lines. They play in the order given. */
    say(...steps) {
      queue.push(...steps.filter(Boolean));
      run();
    },
    /** Drop everything pending and go quiet. Safe to call twice. */
    cancel() {
      cancelled = true;
      queue = [];
      timers.forEach(clearTimeout);
      timers.clear();
      onTyping(false);
      stopVoiceover();
    },
  };
}

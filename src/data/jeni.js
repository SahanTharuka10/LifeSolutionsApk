/* ============================================================
   JENI — the assistant who runs the conversation
   ------------------------------------------------------------
   Every word Jeni says lives here, in both languages. She is
   warm and brief: the client is answering questions about their
   family and their money, and a chatty assistant would wear thin
   fast.

   Two rules the copy follows:

     She reacts to the choice, never judges the person. "Good
     choice" is fine; "you should have started earlier" is not.

     She never claims authority she does not have. She has no
     opinion on whether a goal is affordable — that is the plan's
     job, and it is arithmetic, not encouragement.
   ============================================================ */

import { num } from '../utils/format.js';

/* ---------- the opening exchange ----------
   The film ends on one quiet field: the client types their name and goes
   on. Jeni says nothing until stage one, where she greets them once, by
   name, and explains what she is about to ask for. */

export const OPENING = {
  nameLabel: { en: 'Your name', si: 'ඔබේ නම' },
  namePlaceholder: { en: 'Type your name', si: 'ඔබේ නම ලියන්න' },
  hello: {
    en: 'Hello {name}. It is good to meet you.',
    si: 'ආයුබෝවන් {name}. ඔබව හමුවීම සතුටක්.',
  },
  intro: {
    en: "I am Jeni. I will ask you a few short things about yourself — it takes about two minutes, and none of it leaves this laptop.",
    si: 'මම ජෙනී. මම ඔබ ගැන කුඩා දේවල් කිහිපයක් අහනවා — විනාඩි දෙකයි, ඒ කිසිවක් මේ ලැප්ටොප් එකෙන් පිටතට යන්නේ නෑ.',
  },
  begin: {
    en: 'Let us begin.',
    si: 'එහෙනම් පටන් ගමු.',
  },
};

/** The greeting with the client's own name, written for the speech engine.
    Sinhala has no voice on Windows, so it is spelled out the way the film
    narration is. */
export const helloSay = (name, lang) => (lang === 'SI' || lang === 'si'
  ? `Aayu-boh-wan ${name}. Oba-wa ha-mu-wee-ma sa-thu-tak.`
  : `Hello ${name}. It is good to meet you.`);

/* ---------- after the intake, before the goals ---------- */

/**
 * One observation drawn from what the client just told us. Every line
 * is a plain fact about their own answers — no statistic, no claim
 * about the wider world, nothing that needs a source.
 */
export function reflection(a) {
  const age = Number(a.age) || 30;
  const kids = Number(a.childrenCount || 0);
  const yearsToSixty = Math.max(0, 60 - age);

  if (kids > 0 && a.spouseWorking === 'no') {
    return {
      en: `So one income supports ${kids === 1 ? 'a child' : `${kids} children`} and two adults. That makes what we do next matter.`,
      si: `එහෙනම් එක ආදායමකින් ${kids === 1 ? 'දරුවෙක්' : `දරුවන් ${kids} දෙනෙක්`} සහ වැඩිහිටියන් දෙදෙනෙක් යැපෙනවා. ඊළඟට කරන දේ වැදගත් වෙන්නේ ඒකයි.`,
      siSay: `E-he-nam eka aa-daa-ya-ma-kin ${kids === 1 ? 'da-ru-wek' : `da-ru-wan ${kids} de-nek`} saha wa-di-hi-ti-yan de-de-nek ya-pe-na-waa. Ee-lan-ga-ta ka-ra-na day wa-da-gath wen-nay ay-ka-yi.`,
    };
  }
  if (kids > 0) {
    return {
      en: `${kids === 1 ? 'One child' : `${kids} children`}, and about ${yearsToSixty} working years ahead of you. That is the window we are planning inside.`,
      si: `දරුවන් ${kids}ක්, ඉස්සරහට වැඩ කරන අවුරුදු ${yearsToSixty}ක් විතර. අපි සැලසුම් කරන්නේ ඒ කාලය ඇතුළේ.`,
      siSay: `Da-ru-wan ${kids}k, is-sa-ra-ha-ta wada ka-ra-na awu-ru-du ${yearsToSixty}k wi-tha-ra. Api sa-la-sum ka-ran-nay ay kaa-la-ya a-thu-lay.`,
    };
  }
  if (age <= 30) {
    return {
      en: `${age} — you have about ${yearsToSixty} working years ahead. Starting a plan at your age costs less than it ever will again.`,
      si: `වයස ${age} — ඉස්සරහට වැඩ කරන අවුරුදු ${yearsToSixty}ක් විතර තියෙනවා. මේ වයසේදී පටන් ගන්න එක ඉදිරියට වඩා ලාභයි.`,
      siSay: `Wa-ya-sa ${age}. Is-sa-ra-ha-ta wada ka-ra-na awu-ru-du ${yearsToSixty}k wi-tha-ra thi-ye-na-waa. May wa-ya-say-dee pa-tan gan-na eka i-di-ri-ya-ta wa-daa laa-bha-yi.`,
    };
  }
  return {
    en: `About ${yearsToSixty} working years ahead of you. Let us see what you want them to add up to.`,
    si: `ඉස්සරහට වැඩ කරන අවුරුදු ${yearsToSixty}ක් විතර. ඒවායින් ඔබට ඕන මොකක්ද කියලා බලමු.`,
    siSay: `Is-sa-ra-ha-ta wada ka-ra-na awu-ru-du ${yearsToSixty}k wi-tha-ra. Ay-waa-yin oba-ta oh-na mo-kak-da ki-ya-laa ba-la-mu.`,
  };
}

/** The words of an `{ en, si, siSay }` line as the speech engine should hear
    them: English as written, Sinhala spelled out for an English voice. */
export const spoken = (line, lang) => (lang === 'SI' || lang === 'si'
  ? (line.siSay || line.si)
  : line.en);

/* ---------- the summing-up, spoken before the goals ----------

   Four lines that say back what the client just told us and do one piece
   of arithmetic on it. Every figure comes from their own answers; nothing
   here is a claim about the world, so nothing here needs a source. The
   money line carries `SUMMARY_NOTE` on screen beside it.

   The tone rule: state, never warn. "Most families lose everything" is out.
   "This is what passes through your hands, and you decide where it goes"
   is the argument, and it is arithmetic. */

/** The illustrative disclaimer that must appear with the lifetime figure. */
export const SUMMARY_NOTE = {
  en: "Illustrative only — a straight line at today's income, before any increase, tax or inflation.",
  si: 'නිදර්ශනයක් පමණයි — අද ආදායමෙන් සරල ගණනයක්. වැඩිවීම්, බදු හෝ උද්ධමනය ගණන් ගෙන නැහැ.',
};

function dependants(a, kids) {
  const parents = a.dependentParents === 'both' || a.dependentParents === 'one';
  const oneEarner = a.maritalStatus === 'married' && a.spouseWorking === 'no';

  if (kids > 0 && parents) {
    return {
      en: `${kids === 1 ? 'A child' : `${kids} children`} and your parents depend on what you earn.`,
      si: `${kids === 1 ? 'දරුවෙක්' : `දරුවන් ${kids} දෙනෙක්`} සහ ඔබේ දෙමාපියන් ඔබ උපයන දේ මත යැපෙනවා.`,
      siSay: `${kids === 1 ? 'Da-ru-wek' : `Da-ru-wan ${kids} de-nek`} saha obay de-maa-pi-yan oba u-pa-ya-na day matha ya-pe-na-waa.`,
    };
  }
  if (kids > 0) {
    return {
      en: `${kids === 1 ? 'A child depends' : `${kids} children depend`} on what you earn, and those are the years they grow up in.`,
      si: `${kids === 1 ? 'දරුවෙක්' : `දරුවන් ${kids} දෙනෙක්`} ඔබ උපයන දේ මත යැපෙනවා. ඒ අවුරුදු තමයි එයාලා ලොකු මහත් වෙන කාලය.`,
      siSay: `${kids === 1 ? 'Da-ru-wek' : `Da-ru-wan ${kids} de-nek`} oba u-pa-ya-na day matha ya-pe-na-waa. Ay awu-ru-du tha-ma-yi e-yaa-laa lo-ku ma-hath we-na kaa-la-ya.`,
    };
  }
  if (parents) {
    return {
      en: 'Your parents depend on what you earn.',
      si: 'ඔබේ දෙමාපියන් ඔබ උපයන දේ මත යැපෙනවා.',
      siSay: 'Obay de-maa-pi-yan oba u-pa-ya-na day matha ya-pe-na-waa.',
    };
  }
  if (oneEarner) {
    return {
      en: 'Your household lives on one income, and it is yours.',
      si: 'ඔබේ ගෙදර යැපෙන්නේ එක ආදායමකින්. ඒක ඔබේ ආදායමයි.',
      siSay: 'Obay ge-da-ra ya-pen-nay eka aa-daa-ya-ma-kin. Ay-ka obay aa-daa-ya-ma-yi.',
    };
  }
  return {
    en: 'Nobody depends on that income yet. Starting now costs less than it ever will again.',
    si: 'තවම කවුරුවත් ඒ ආදායම මත යැපෙන්නේ නෑ. දැන් පටන් ගන්න එක ඉදිරියට වඩා ලාභයි.',
    siSay: 'Tha-wa-ma kaw-ru-wath ay aa-daa-ya-ma matha ya-pen-nay naa. Dan pa-tan gan-na eka i-di-ri-ya-ta wa-daa laa-bha-yi.',
  };
}

/**
 * What she says once the details are in: four lines, said one at a time.
 * `TO_DREAMS` follows it as the hand-over.
 */
export function summary(a) {
  const name = String(a.fullName || '').trim().split(/\s+/)[0];
  const age = Number(a.age) || 30;
  const years = Math.max(1, 60 - age);
  const income = Number(a.monthlyIncome) || 0;
  const lifetime = income * 12 * years;
  const kids = Number(a.childrenCount || 0);

  return [
    {
      en: `So, ${name}. You are ${age}, with about ${years} working years between here and sixty.`,
      si: `එහෙනම්, ${name}. ඔබට වයස ${age}යි, මෙතන ඉඳන් හැට වෙනකම් වැඩ කරන අවුරුදු ${years}ක් විතර තියෙනවා.`,
      siSay: `E-he-nam, ${name}. Oba-ta wa-ya-sa ${age}yi, me-tha-na in-dan ha-ta we-na-kam wada ka-ra-na awu-ru-du ${years}k wi-tha-ra thi-ye-na-waa.`,
    },
    dependants(a, kids),
    {
      en: `At ${num(income)} rupees a month, about ${num(lifetime)} rupees passes through your hands between now and then.`,
      si: `මාසෙකට රුපියල් ${num(income)}ක් නම්, දැන් ඉඳන් එතෙක් ඔබේ අතින් රුපියල් ${num(lifetime)}ක් විතර යනවා.`,
      siSay: `Maa-se-ka-ta ru-pi-yal ${num(income)} nam, dan in-dan e-thek obay a-thin ru-pi-yal ${num(lifetime)} wi-tha-ra ya-na-waa.`,
    },
    {
      en: 'Every rupee of it is earned by you, and spent by decisions made one at a time.',
      si: 'ඒ හැම රුපියලක්ම උපයන්නේ ඔබයි. ඒවා වියදම් වෙන්නේ ඔබ එකින් එක ගන්න තීරණවලින්.',
      siSay: 'Ay hama ru-pi-ya-lak-ma u-pa-yan-nay oba-yi. Ay-waa wi-ya-dam wen-nay oba e-kin eka gan-na thee-ra-na-wa-lin.',
    },
  ];
}

export const TO_DREAMS = {
  en: 'Now let us talk about what you are saving towards.',
  si: 'දැන් ඔබ ඉතුරු කරන්නේ මොනවාටද කියලා කතා කරමු.',
};

/* ---------- reactions while goals are chosen ----------
   Cycled in order so the same client never hears one twice in a row.
   They acknowledge the decision and nothing more. */

export const PICK_REACTIONS = [
  { en: 'Good choice.', si: 'හොඳ තේරීමක්.' },
  { en: 'Noted. That one matters to a lot of families.', si: 'සටහන් කරගත්තා. ගොඩක් පවුල්වලට ඒක වැදගත්.' },
  { en: 'A sensible one to plan for.', si: 'සැලසුම් කරන්න බුද්ධිමත් දෙයක්.' },
  { en: 'Added. You are building a real picture now.', si: 'එකතු කරා. දැන් ඔබ හරි චිත්‍රයක් හදනවා.' },
  { en: 'That is a decision, not a wish. Good.', si: 'ඒක තීරණයක්, පැතුමක් නෙවෙයි. හොඳයි.' },
  { en: 'Right. Put a year on it and it becomes a plan.', si: 'හරි. අවුරුද්දක් දැම්මම ඒක සැලසුමක් වෙනවා.' },
  { en: 'Good. Nothing here is decided for you.', si: 'හොඳයි. මෙතන කිසිවක් ඔබ වෙනුවෙන් තීරණය කරලා නෑ.' },
];

export const REMOVE_REACTION = {
  en: 'Taken off. You can put it back any time.',
  si: 'අයින් කරා. ඕන වෙලාවක ආපහු දාන්න පුළුවන්.',
};

export const FIRST_PICK = {
  en: 'Tick anything you want to reach. The money and the year appear right there.',
  si: 'ඔබට ළඟා වෙන්න ඕන ඕනෑම දෙයක් තෝරන්න. මුදලයි අවුරුද්දයි එතැනම එනවා.',
};

export const READY_TO_WATCH = {
  en: 'That is your plan. Shall I turn it into a short film?',
  si: 'ඒක තමයි ඔබේ සැලසුම. මම ඒක කෙටි චිත්‍රපටයක් කරන්නද?',
};

/* ============================================================
   WHAT JENI SAYS OUT LOUD
   ------------------------------------------------------------
   She is on screen from the first moment, so she speaks rather
   than posting messages. These are her fixed lines, keyed by id
   so tools/build-voice.mjs can render each one to
   public/voice/<lang>/jeni_<id>.mp3.

   `siSay` is the Sinhala written phonetically for the English
   engine, the same arrangement the film narration uses — there
   is no Sinhala voice on Windows and none in Piper.

   Anything carrying the client's own name or numbers is absent
   here on purpose: it cannot be pre-recorded, so it is spoken
   by the system voice and always appears as text as well.
   ============================================================ */

export const VOICE_LINES = {
  intro: {
    en: 'I am Jeni. I will ask you a few short things about yourself. It takes about two minutes, and none of it leaves this laptop.',
    si: 'මම ජෙනී. මම ඔබ ගැන කුඩා දේවල් කිහිපයක් අහනවා. විනාඩි දෙකයි, ඒ කිසිවක් මේ ලැප්ටොප් එකෙන් පිටතට යන්නේ නෑ.',
    siSay: 'Mama Jeni. Mama oba gana ku-daa day-wal ki-hi-pa-yak a-ha-na-waa. Wi-naa-di de-ka-yi, ay ki-si-wak may laptop eken pi-ta-ta yan-nay naa.',
  },
  begin: {
    en: 'Let us begin.',
    si: 'එහෙනම් පටන් ගමු.',
    siSay: 'E-he-nam pa-tan ga-mu.',
  },
  to_dreams: {
    en: 'Now let us talk about what you are saving towards.',
    si: 'දැන් ඔබ ඉතුරු කරන්නේ මොනවාටද කියලා කතා කරමු.',
    siSay: 'Dan oba i-thu-ru ka-ran-nay mo-na-waa-ta-da ki-ya-laa ka-thaa ka-ra-mu.',
  },
  first_pick: {
    en: 'Tick anything you want to reach. The money and the year appear right there.',
    si: 'ඔබට ළඟා වෙන්න ඕන ඕනෑම දෙයක් තෝරන්න. මුදලයි අවුරුද්දයි එතැනම එනවා.',
    siSay: 'Oba-ta lan-gaa wen-na oh-na oh-naa-ma de-yak thoh-ran-na. Mu-da-la-yi awu-rud-da-yi e-tha-na-ma e-na-waa.',
  },
  ready_to_watch: {
    en: 'That is your plan. Shall I turn it into a short film?',
    si: 'ඒක තමයි ඔබේ සැලසුම. මම ඒක කෙටි චිත්‍රපටයක් කරන්නද?',
    siSay: 'Ay-ka tha-ma-yi obay sa-la-su-ma. Mama ay-ka ke-ti chith-ra-pa-ta-yak ka-ran-na-da?',
  },
  removed: {
    en: 'Taken off. You can put it back any time.',
    si: 'අයින් කරා. ඕන වෙලාවක ආපහු දාන්න පුළුවන්.',
    siSay: 'A-yin ka-raa. Oh-na we-laa-wa-ka aa-pa-hu daan-na pu-lu-wan.',
  },

  react_0: { en: 'Good choice.', si: 'හොඳ තේරීමක්.', siSay: 'Hon-da thay-ree-mak.' },
  react_1: { en: 'Noted. That one matters to a lot of families.', si: 'සටහන් කරගත්තා. ගොඩක් පවුල්වලට ඒක වැදගත්.', siSay: 'Sa-ta-han ka-ra-gath-thaa. Go-dak pa-wul-wa-la-ta ay-ka wa-da-gath.' },
  react_2: { en: 'A sensible one to plan for.', si: 'සැලසුම් කරන්න බුද්ධිමත් දෙයක්.', siSay: 'Sa-la-sum ka-ran-na bud-dhi-math de-yak.' },
  react_3: { en: 'Added. You are building a real picture now.', si: 'එකතු කරා. දැන් ඔබ හරි චිත්‍රයක් හදනවා.', siSay: 'Eka-thu ka-raa. Dan oba hari chith-ra-yak ha-da-na-waa.' },
  react_4: { en: 'That is a decision, not a wish. Good.', si: 'ඒක තීරණයක්, පැතුමක් නෙවෙයි. හොඳයි.', siSay: 'Ay-ka thee-ra-na-yak, pa-thu-mak ne-we-yi. Hon-da-yi.' },
  react_5: { en: 'Right. Put a year on it and it becomes a plan.', si: 'හරි. අවුරුද්දක් දැම්මම ඒක සැලසුමක් වෙනවා.', siSay: 'Hari. Awu-rud-dak dam-ma-ma ay-ka sa-la-su-mak we-na-waa.' },
  react_6: { en: 'Good. Nothing here is decided for you.', si: 'හොඳයි. මෙතන කිසිවක් ඔබ වෙනුවෙන් තීරණය කරලා නෑ.', siSay: 'Hon-da-yi. Me-tha-na ki-si-wak oba we-nu-wen thee-ra-na-ya ka-ra-laa naa.' },
};

export const reactionId = (i) => `react_${i % PICK_REACTIONS.length}`;

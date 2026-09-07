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

/** Greeting by the hour, so she opens the way a person would. */
export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 12) return { en: 'Good morning', si: 'සුබ උදෑසනක්' };
  if (h < 17) return { en: 'Good afternoon', si: 'සුබ දහවලක්' };
  return { en: 'Good evening', si: 'සුබ සන්ධ්‍යාවක්' };
}

export const HONORIFICS = [
  { id: 'mr',  en: 'Mr.',  si: 'මහතා' },
  { id: 'ms',  en: 'Ms.',  si: 'මහත්මිය' },
  { id: 'ven', en: 'Ven.', si: 'පූජ්‍ය' },
];

export const honorificById = (id) => HONORIFICS.find((h) => h.id === id) || HONORIFICS[0];

/* ---------- the opening exchange ---------- */

export const OPENING = {
  askName: {
    en: 'may I know your good name?',
    si: 'ඔබේ නම දැනගන්න පුළුවන්ද?',
  },
  namePlaceholder: { en: 'Type your name', si: 'ඔබේ නම ලියන්න' },
  hello: {
    en: 'Hello {name}. How are you?',
    si: 'ආයුබෝවන් {name}. කොහොමද?',
  },
  intro: {
    en: "I am Jeni. I will ask you a few short things about yourself — it takes about two minutes, and none of it leaves this laptop.",
    si: 'මම ජෙනී. මම ඔබ ගැන කුඩා දේවල් කිහිපයක් අහනවා — විනාඩි දෙකයි, ඒ කිසිවක් මේ ලැප්ටොප් එකෙන් පිටතට යන්නේ නෑ.',
  },
  ready: { en: "Shall we start?", si: 'පටන් ගමුද?' },
};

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
    };
  }
  if (kids > 0) {
    return {
      en: `${kids === 1 ? 'One child' : `${kids} children`}, and about ${yearsToSixty} working years ahead of you. That is the window we are planning inside.`,
      si: `දරුවන් ${kids}ක්, ඉස්සරහට වැඩ කරන අවුරුදු ${yearsToSixty}ක් විතර. අපි සැලසුම් කරන්නේ ඒ කාලය ඇතුළේ.`,
    };
  }
  if (age <= 30) {
    return {
      en: `${age} — you have about ${yearsToSixty} working years ahead. Starting a plan at your age costs less than it ever will again.`,
      si: `වයස ${age} — ඉස්සරහට වැඩ කරන අවුරුදු ${yearsToSixty}ක් විතර තියෙනවා. මේ වයසේදී පටන් ගන්න එක ඉදිරියට වඩා ලාභයි.`,
    };
  }
  return {
    en: `About ${yearsToSixty} working years ahead of you. Let us see what you want them to add up to.`,
    si: `ඉස්සරහට වැඩ කරන අවුරුදු ${yearsToSixty}ක් විතර. ඒවායින් ඔබට ඕන මොකක්ද කියලා බලමු.`,
  };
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

/* ---------- the welcome screen ---------- */

export const WELCOME = {
  eyebrow: { en: 'Life Solution', si: 'ලයිෆ් සොලුෂන්' },
  headline: {
    en: 'Every life worth living\nis worth protecting.',
    si: 'ජීවත් වෙන්න වටින හැම ජීවිතයක්ම\nආරක්ෂා කරන්නත් වටිනවා.',
  },
  sub: {
    en: 'A house, a car, a family, a plan that held. Let us look at yours.',
    si: 'ගෙයක්, වාහනයක්, පවුලක්, ඉටු වුණු සැලසුමක්. ඔබේ එක බලමු.',
  },
  cta: { en: "Let's start your life journey", si: 'ඔබේ ජීවන ගමන පටන් ගමු' },
  honorificLabel: { en: 'You are', si: 'ඔබ' },
};

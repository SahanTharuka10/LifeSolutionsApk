import { t, num } from '../utils/format.js';

/* ============================================================
   Survey schema — progressive disclosure
   Each question appears only after the previous one is answered.
   `showIf(a)` hides a question entirely when it is irrelevant,
   so the client only ever sees what applies to them.
   ============================================================ */

export const GROUPS = {
  personal: { en: 'About You', si: 'ඔබ ගැන' },
  family: { en: 'Your Family', si: 'ඔබේ පවුල' },
  money: { en: 'Work & Income', si: 'රැකියාව හා ආදායම' },
};

/* `labelSay` is the Sinhala label written phonetically, so Jeni can
   read the question out loud. There is no Sinhala speech voice on
   Windows and none in Piper; this is the same arrangement the film
   narration uses. */
export const QUESTIONS = [
  {
    id: 'fullName', group: 'personal', type: 'text',
    label: { en: 'What is your full name?', si: 'ඔබේ සම්පූර්ණ නම කුමක්ද?' },
    labelSay: 'Obay sam-poor-na nama ku-mak-da?',
    hint: { en: 'As it should appear on the plan document.', si: 'රක්ෂණ ලේඛනයේ පළවිය යුතු ආකාරයට.' },
    placeholder: { en: 'e.g. Sahan Tharuka Perera', si: 'උදා: සහන් තරුක පෙරේරා' },
    validate: (v) => (String(v || '').trim().length >= 3 ? null : { en: 'Please enter the full name.', si: 'කරුණාකර සම්පූර්ණ නම ඇතුළත් කරන්න.' }),
  },
  {
    id: 'age', group: 'personal', type: 'number', suffix: { en: 'years', si: 'වයස' },
    label: { en: 'How old are you?', si: 'ඔබේ වයස කීයද?' },
    labelSay: 'Obay wa-ya-sa kee-ya-da?',
    placeholder: { en: 'e.g. 25', si: 'උදා: 25' },
    min: 18, max: 75,
    validate: (v) => (Number(v) >= 18 && Number(v) <= 75 ? null : { en: 'Age must be between 18 and 75.', si: 'වයස 18 සහ 75 අතර විය යුතුය.' }),
  },
  {
    id: 'gender', group: 'personal', type: 'choice', columns: 2,
    label: { en: 'Gender', si: 'ස්ත්‍රී / පුරුෂ භාවය' },
    labelSay: 'Sth-ree, ho pu-ru-sha bhaa-wa-ya.',
    options: [
      { value: 'male', en: 'Male', si: 'පුරුෂ' },
      { value: 'female', en: 'Female', si: 'ස්ත්‍රී' },
    ],
  },
  {
    id: 'maritalStatus', group: 'family', type: 'choice', columns: 2,
    label: { en: 'What is your marital status?', si: 'ඔබේ විවාහක තත්ත්වය කුමක්ද?' },
    labelSay: 'Obay wi-waa-ha-ka thath-thwa-ya ku-mak-da?',
    options: [
      { value: 'single', en: 'Unmarried', si: 'අවිවාහක' },
      { value: 'married', en: 'Married', si: 'විවාහක' },
      { value: 'divorced', en: 'Divorced', si: 'දික්කසාද' },
      { value: 'widowed', en: 'Widowed', si: 'වැන්දඹු' },
    ],
  },
  {
    id: 'spouseWorking', group: 'family', type: 'choice', columns: 2,
    showIf: (a) => a.maritalStatus === 'married',
    label: { en: 'Does your spouse earn an income?', si: 'ඔබේ කලත්‍රයා ආදායමක් උපයනවාද?' },
    labelSay: 'Obay ka-lath-ra-yaa aa-daa-ya-mak u-pa-ya-na-waa-da?',
    options: [
      { value: 'yes', en: 'Yes, they work', si: 'ඔව්, රැකියාවක් කරයි' },
      { value: 'no', en: 'No, I am the only earner', si: 'නැත, උපයන්නේ මම පමණයි' },
    ],
  },
  {
    id: 'childrenCount', group: 'family', type: 'choice', columns: 5,
    showIf: (a) => ['married', 'divorced', 'widowed'].includes(a.maritalStatus),
    label: { en: 'How many children do you have?', si: 'ඔබට දරුවන් කී දෙනෙක් සිටිනවාද?' },
    labelSay: 'Oba-ta da-ru-wan kee de-nek si-ti-na-waa-da?',
    hint: { en: 'Count everyone who depends on you.', si: 'ඔබ මත යැපෙන සියලු දෙනා ගණන් කරන්න.' },
    options: [
      { value: '0', en: 'None', si: 'නැත' },
      { value: '1', en: '1', si: '1' },
      { value: '2', en: '2', si: '2' },
      { value: '3', en: '3', si: '3' },
      { value: '4', en: '4+', si: '4+' },
    ],
  },
  {
    id: 'children', group: 'family', type: 'childAges',
    showIf: (a) => Number(a.childrenCount || 0) > 0,
    label: { en: 'Tell me about each child', si: 'එක් එක් දරුවා ගැන කියන්න' },
    labelSay: 'Ek ek da-ru-waa gana ki-yan-na.',
    hint: { en: 'Name and age of each one — this shapes the education plan.', si: 'එක් එක් දරුවාගේ නම හා වයස — අධ්‍යාපන සැලසුම මෙයින් තීරණය වේ.' },
  },
  {
    id: 'dependentParents', group: 'family', type: 'choice', columns: 3,
    label: { en: 'Do your parents depend on you financially?', si: 'ඔබේ දෙමාපියන් ඔබ මත මූල්‍යමය වශයෙන් යැපෙනවාද?' },
    labelSay: 'Obay de-maa-pi-yan oba matha mool-ya-ma-ya wa-sha-yen ya-pe-na-waa-da?',
    options: [
      { value: 'both', en: 'Yes, both', si: 'ඔව්, දෙදෙනාම' },
      { value: 'one', en: 'One of them', si: 'එක් අයෙක්' },
      { value: 'none', en: 'No', si: 'නැත' },
    ],
  },
  {
    id: 'occupation', group: 'money', type: 'choice', columns: 2,
    label: { en: 'What is your main source of income?', si: 'ඔබේ ප්‍රධාන ආදායම් මාර්ගය කුමක්ද?' },
    labelSay: 'Obay pra-dhaa-na aa-daa-yam maar-ga-ya ku-mak-da?',
    options: [
      { value: 'government', en: 'Government job', si: 'රාජ්‍ය රැකියාව' },
      { value: 'private', en: 'Private sector', si: 'පෞද්ගලික අංශය' },
      { value: 'business', en: 'Own business', si: 'ව්‍යාපාරයක්' },
      { value: 'selfemp', en: 'Self-employed / daily income', si: 'ස්වයං රැකියාව / දෛනික ආදායම' },
      { value: 'foreign', en: 'Foreign employment', si: 'විදේශ රැකියාව' },
    ],
  },
  {
    id: 'monthlyIncome', group: 'money', type: 'number', money: true, prefix: 'LKR',
    label: { en: 'Your monthly income', si: 'ඔබේ මාසික ආදායම' },
    labelSay: 'Obay maa-si-ka aa-daa-ya-ma.',
    hint: { en: 'A rough figure is enough. This is never shared.', si: 'ආසන්න අගයක් ප්‍රමාණවත්. මෙය කිසිවෙකුට බෙදා නොහැරේ.' },
    placeholder: { en: 'e.g. 85000', si: 'උදා: 85000' },
    min: 0,
    validate: (v) => (Number(v) > 0 ? null : { en: 'Please enter an amount.', si: 'කරුණාකර මුදලක් ඇතුළත් කරන්න.' }),
  },
];

/** Questions that apply to the current answers, in order. */
export function visibleQuestions(answers) {
  return QUESTIONS.filter((q) => !q.showIf || q.showIf(answers));
}

/** True when the question has a usable answer. */
export function isAnswered(q, answers) {
  const v = answers[q.id];
  if (q.type === 'childAges') {
    const n = Number(answers.childrenCount || 0);
    const list = Array.isArray(v) ? v : [];
    return list.length === n && list.every((c) => c && String(c.age).trim() !== '' && Number(c.age) >= 0);
  }
  if (v === undefined || v === null) return false;
  if (String(v).trim() === '') return false;
  return !q.validate || !q.validate(v);
}

/** Index of the first unanswered visible question (-1 when the survey is complete). */
export function firstUnansweredIndex(answers) {
  const vis = visibleQuestions(answers);
  return vis.findIndex((q) => !isAnswered(q, answers));
}

/** A stored answer written out for the collapsed row, in either language. */
export function answerText(q, answers, lang) {
  const v = answers[q.id];
  if (q.type === 'choice') {
    const o = q.options.find((x) => x.value === v);
    return o ? t(o, lang) : '';
  }
  if (q.type === 'childAges') {
    return (v || [])
      .map((c, i) => `${c.name || `${lang === 'SI' ? 'දරුවා' : 'Child'} ${i + 1}`} · ${c.age}`)
      .join('   |   ');
  }
  if (q.id === 'monthlyIncome') return `LKR ${num(v)}`;
  if (q.id === 'age') return `${v} ${lang === 'SI' ? 'අවුරුදු' : 'years'}`;
  return String(v ?? '');
}


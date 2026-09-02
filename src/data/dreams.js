/* ============================================================
   DREAM CATALOGUE — Stage 2
   ------------------------------------------------------------
   Every dream a client might be saving towards. Each entry
   knows when it is relevant: `showIf(a)` reads the Stage 1
   answers, so an unmarried client is asked about their wedding
   and a parent is asked about school fees — never both.

   `typical(a)` seeds a realistic starting amount from the
   client's own income, so the advisor is adjusting a number
   rather than inventing one. Edit these freely.
   ============================================================ */

export const DREAM_CATALOGUE = [
  {
    id: 'higher_studies',
    icon: 'GraduationCap',
    color: '#6366F1',
    name: { en: 'My higher studies', si: 'මගේ උසස් අධ්‍යාපනය' },
    note: { en: 'Degree, masters, or a professional qualification', si: 'උපාධියක්, ශාස්ත්‍රපති හෝ වෘත්තීය සුදුසුකමක්' },
    showIf: (a) => Number(a.age) <= 42,
    narration: {
      en: 'the year you finally go back and finish what you started.',
      si: 'ඔබ ආරම්භ කළ දේ අවසන් කරන්නට නැවත යන වසර.',
    },
    typical: () => 1200000,
  },
  {
    id: 'house',
    icon: 'Home',
    color: '#0EA5E9',
    name: { en: 'Build or buy a house', si: 'නිවසක් හදනවා / ගන්නවා' },
    note: { en: 'Your own address, finally', si: 'අවසානයේ ඔබේම ලිපිනයක්' },
    narration: {
      en: 'the keys are yours, and the deed carries your name alone.',
      si: 'යතුරු ඔබේ අතට. ඔප්පුවේ ඇත්තේ ඔබේම නම.',
    },
    typical: (a) => Math.max(6000000, Number(a.monthlyIncome || 0) * 12 * 5),
  },
  {
    id: 'land',
    icon: 'Map',
    color: '#14B8A6',
    name: { en: 'Buy a land', si: 'ඉඩමක් ගන්නවා' },
    note: { en: 'A perch of your own to build on later', si: 'පසුව ගොඩනඟන්නට ඔබේම බිම් කැබැල්ලක්' },
    narration: {
      en: 'a piece of ground with your name on it, waiting for later.',
      si: 'ඔබේම නමින් බිම් කැබැල්ලක් — පසුව සඳහා රැකගෙන.',
    },
    typical: () => 2500000,
  },
  {
    id: 'vehicle',
    icon: 'Car',
    color: '#F59E0B',
    name: { en: 'Buy a vehicle', si: 'වාහනයක් ගන්නවා' },
    note: { en: 'Bike, three-wheeler, car or van', si: 'මෝටර් සයිකලයක්, ත්‍රීරෝදයක්, කාර් හෝ වෑන් රථයක්' },
    narration: {
      en: 'no more waiting in the rain for a bus.',
      si: 'තවත් වැස්සේ බස් එකක් බලා සිටීමක් නැත.',
    },
    typical: () => 3500000,
  },
  {
    id: 'wedding',
    icon: 'Heart',
    color: '#EC4899',
    name: { en: 'My wedding', si: 'මගේ විවාහය' },
    note: { en: 'The day itself, and starting the home', si: 'එදිනත්, අලුත් ගෙදර පටන් ගැනීමත්' },
    showIf: (a) => a.maritalStatus === 'single',
    narration: {
      en: 'the day you have been saving for since the beginning.',
      si: 'මුල සිටම ඔබ ඉතුරු කරමින් සිටි දිනය.',
    },
    typical: () => 1500000,
  },
  {
    id: 'child_education',
    icon: 'BookOpen',
    color: '#8B5CF6',
    name: { en: "Children's education", si: 'දරුවන්ගේ අධ්‍යාපනය' },
    note: { en: 'School, tuition, university fees', si: 'පාසල, උපකාරක පන්ති, විශ්වවිද්‍යාල ගාස්තු' },
    showIf: (a) => Number(a.childrenCount || 0) > 0,
    narration: {
      en: 'the university gate, and the fees already waiting.',
      si: 'විශ්වවිද්‍යාල දොරටුව — ගාස්තුත් සූදානම්ව.',
    },
    typical: (a) => 1800000 * Math.max(1, Number(a.childrenCount || 1)),
  },
  {
    id: 'child_wedding',
    icon: 'Gift',
    color: '#F43F5E',
    name: { en: "Children's wedding", si: 'දරුවන්ගේ විවාහය' },
    note: { en: 'The day you hand them over', si: 'ඔවුන් අත් හරින දිනය' },
    showIf: (a) => (a.children || []).some((c) => Number(c?.age) >= 12),
    narration: {
      en: 'the day you hand them over, with nothing owed to anyone.',
      si: 'කිසිවෙකුට ණයක් නැතිව ඔවුන් අත් හරින දිනය.',
    },
    typical: () => 2000000,
  },
  {
    id: 'family_health',
    icon: 'HeartPulse',
    color: '#EF4444',
    name: { en: 'Family health fund', si: 'පවුලේ සෞඛ්‍ය අරමුදල' },
    note: { en: 'Money set aside for hospitals, not borrowed', si: 'රෝහල් සඳහා ණය නොගෙන වෙන් කළ මුදලක්' },
    narration: {
      en: 'money set aside for hospitals, so nobody has to borrow.',
      si: 'රෝහල් සඳහා වෙන් කළ මුදලක් — කිසිවෙකුට ණය ගන්නට වන්නේ නැත.',
    },
    typical: (a) => Math.max(1000000, Number(a.monthlyIncome || 0) * 12),
  },
  {
    id: 'parents',
    icon: 'Users',
    color: '#F97316',
    name: { en: 'For my parents', si: 'මගේ දෙමාපියන් වෙනුවෙන්' },
    note: { en: 'Their treatment, their comfort, their pilgrimage', si: 'ඔවුන්ගේ ප්‍රතිකාර, පහසුව, වන්දනා ගමන්' },
    narration: {
      en: 'the people who carried you, carried in return.',
      si: 'ඔබ උසුලාගත් අය, මෙවර ඔබ විසින් උසුලනු ලැබේ.',
    },
    typical: () => 800000,
  },
  {
    id: 'travel',
    icon: 'Plane',
    color: '#06B6D4',
    name: { en: 'Foreign travel', si: 'විදේශ සංචාර' },
    note: { en: 'The trip you keep postponing', si: 'ඔබ දිගින් දිගටම කල් දමන ගමන' },
    narration: {
      en: 'the trip you kept postponing, finally booked.',
      si: 'ඔබ දිගින් දිගටම කල් දැමූ ගමන, අවසානයේ වෙන් කරගෙන.',
    },
    typical: () => 600000,
  },
  {
    id: 'business',
    icon: 'Briefcase',
    color: '#10B981',
    name: { en: 'Start or grow a business', si: 'ව්‍යාපාරයක් අරඹනවා / වර්ධනය කරනවා' },
    note: { en: 'Capital that does not come from a lender', si: 'ණය දෙන්නෙකුගෙන් නොලැබෙන ප්‍රාග්ධනයක්' },
    narration: {
      en: 'your own capital, with no interest owed to anyone.',
      si: 'ඔබේම ප්‍රාග්ධනය — කිසිවෙකුට පොලියක් ගෙවීමක් නැත.',
    },
    typical: () => 2000000,
  },
  {
    id: 'debt_free',
    icon: 'Unlock',
    color: '#84CC16',
    name: { en: 'Settle every loan', si: 'සියලු ණය ගෙවා දමනවා' },
    note: { en: 'The month nothing is deducted', si: 'කිසිවක් අඩු නොවන පළමු මාසය' },
    narration: {
      en: 'the first month nothing is deducted.',
      si: 'කිසිවක් අඩු නොවන පළමු මාසය.',
    },
    typical: (a) => Math.max(500000, Number(a.monthlyIncome || 0) * 12 * 2),
  },
  {
    id: 'retirement',
    icon: 'Sunset',
    color: '#A855F7',
    name: { en: 'Retirement fund', si: 'විශ්‍රාම අරමුදල' },
    note: { en: 'A salary that continues after work stops', si: 'රැකියාව නැවතුණත් දිගටම ලැබෙන ආදායමක්' },
    narration: {
      en: 'the year work becomes a choice, not a need.',
      si: 'රැකියාව අවශ්‍යතාවක් නොව, තේරීමක් වන වසර.',
    },
    typical: (a) => Math.max(3000000, Number(a.monthlyIncome || 0) * 12 * 3),
  },
];

/** Dreams that make sense for this client. */
export function availableDreams(answers) {
  return DREAM_CATALOGUE.filter((d) => !d.showIf || d.showIf(answers));
}

export const dreamById = (id) => DREAM_CATALOGUE.find((d) => d.id === id);

/** Chosen dreams, oldest target year first — the order the journey plays in. */
export function selectedDreams(plan) {
  const picked = plan?.dreams || {};
  return Object.entries(picked)
    .filter(([, v]) => v && Number(v.amount) > 0 && Number(v.year) > 0)
    .map(([id, v]) => ({
      ...dreamById(id),
      amount: Number(v.amount),
      year: Number(v.year),
    }))
    .filter((d) => d.id)
    .sort((a, b) => a.year - b.year || b.amount - a.amount);
}

export const dreamTotal = (plan) =>
  selectedDreams(plan).reduce((sum, d) => sum + d.amount, 0);

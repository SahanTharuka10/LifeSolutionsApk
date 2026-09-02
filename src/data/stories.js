/* ============================================================
   STORY ENGINE
   ------------------------------------------------------------
   Ten stories. Each one scores itself against the client's
   answers; the highest score wins, so one client hears exactly
   one story — the one that fits their life.

   Every story is written from the client's own numbers: their
   name, age, income, children and their ages. Nothing is
   generic.

   The illustrative cost figures (hospital bills, treatment
   costs) live in COSTS below — edit them in one place.
   ============================================================ */

import { firstName, moneyShort, num, currentYear } from '../utils/format';
import { suggestedCover, estimatePremium } from './packages';
import { selectedDreams, dreamTotal } from './dreams';

/** The dream plan the client just built, if there is one. */
function loadPlan() {
  try { return JSON.parse(localStorage.getItem('ls_dream_plan') || 'null'); } catch { return null; }
}

/** Illustrative Sri Lankan cost references — edit as needed. */
export const COSTS = {
  majorSurgery: 850000,
  icuPerDay: 45000,
  cancerTreatment: 2500000,
  heartBypass: 1600000,
  dialysisPerYear: 900000,
  universityPerYear: 450000,
  funeralAndSettling: 400000,
};

const RETIRE_AGE = 60;
const UNI_AGE = 19;

/** Everything a story might need, derived once from the answers. */
export function buildContext(a) {
  const age = Number(a.age) || 30;
  const income = Number(a.monthlyIncome) || 0;
  const kids = (Array.isArray(a.children) ? a.children : [])
    .map((c, i) => ({
      name: (c?.name || '').trim() || null,
      age: Number(c?.age) || 0,
      index: i,
    }))
    .sort((x, y) => y.age - x.age);

  const yearsLeft = Math.max(0, RETIRE_AGE - age);
  const cover = suggestedCover('life_shield', income);

  // Stage 2 tells us far more about what this person wants than a
  // multiple-choice question ever did, so the stories read from it.
  const plan = loadPlan();
  const dreams = selectedDreams(plan);
  const wants = (id) => dreams.some((d) => d.id === id);

  return {
    a,
    name: firstName(a.fullName) || 'friend',
    fullName: (a.fullName || '').trim(),
    age,
    gender: a.gender,
    yearsLeft,
    retireYear: currentYear() + yearsLeft,
    income,
    annual: income * 12,
    futureEarnings: income * 12 * yearsLeft,
    kids,
    kidCount: kids.length,
    eldest: kids[0] || null,
    youngest: kids[kids.length - 1] || null,
    soleEarner: a.maritalStatus === 'married' && a.spouseWorking === 'no',
    married: a.maritalStatus === 'married',
    savings: a.savingsRate,
    housing: a.housing,
    vehicle: a.vehicle,
    occupation: a.occupation,
    healthFlag: a.healthFlag,
    existingCover: a.existingCover,
    concern: a.concern,
    parents: a.dependentParents,
    cover,
    premium: estimatePremium('life_shield', age, cover),
    dreams,
    dreamTotal: dreamTotal(plan),
    horizon: plan?.horizon || 10,
    wants,
  };
}

/** Years until a child reaches university age. */
const toUni = (childAge) => Math.max(0, UNI_AGE - childAge);
const childLabel = (c, lang) => c?.name || (lang === 'si' ? 'ඔබේ දරුවා' : 'your child');

export const STORIES = [
  /* ---------------------------------------------------------- 1 */
  {
    id: 'young_earner',
    packages: ['life_shield', 'accident_cover'],
    title: { en: 'The Cheapest Year You Will Ever Get', si: 'ඔබට ලැබෙන ලාභම වසර මෙයයි' },
    score: (c) => (c.age <= 30 ? 60 : 0) + (!c.married ? 25 : 0) + (c.kidCount === 0 ? 15 : 0) + (c.wants('wedding') ? 15 : 0),
    body: {
      en: (c) => [
        `${c.name}, you are ${c.age} today. That single number is worth more than everything else on this page.`,
        `A life policy is priced on your age at the day you sign — and that price never rises again. At ${c.age}, cover of ${moneyShort(c.cover, 'en')} costs you about ${moneyShort(c.premium, 'en')} a month. Wait until you are 40 and the same cover costs nearly double, every month, for the rest of the term. Not because the insurer is unkind, but because by then your body has ten more years on it.`,
        `Between now and ${c.retireYear}, when you turn ${RETIRE_AGE}, you will earn roughly ${moneyShort(c.futureEarnings, 'en')}. That entire future rests on one thing staying intact: you. Right now nothing has gone wrong, no doctor has written anything on your file, and every door is open to you. That is exactly why today is the cheapest this will ever be.`,
        `The people who buy at ${c.age} are not the ones expecting something to happen. They are the ones who understood that the price of waiting is paid later, in full, with interest.`,
      ],
      si: (c) => [
        `${c.name}, ඔබට අද වයස අවුරුදු ${c.age}ක්. මේ පිටුවේ ඇති අනෙක් සියල්ලටම වඩා වටිනා අංකය එයයි.`,
        `ජීවිත රක්ෂණයක වාරිකය තීරණය වන්නේ ඔබ අත්සන් තබන දිනයේ ඔබේ වයස අනුවයි — එම වාරිකය ඉන් පසු කිසිදා ඉහළ නොයයි. වයස ${c.age}දී ${moneyShort(c.cover, 'si')} ආවරණයකට ඔබට වැය වන්නේ මාසිකව ${moneyShort(c.premium, 'si')} පමණයි. අවුරුදු 40 වනතුරු බලා සිටියොත්, එම ආවරණයටම දෙගුණයකට ආසන්න මුදලක්, සෑම මාසයකම, කාලය අවසන් වන තුරු ගෙවිය යුතුය. රක්ෂණ සමාගම නපුරු නිසා නොවේ — එවිට ඔබේ ශරීරයට තවත් අවුරුදු දහයක් එකතු වී ඇති නිසාය.`,
        `අද සිට ඔබට අවුරුදු ${RETIRE_AGE} සම්පූර්ණ වන ${c.retireYear} වන විට, ඔබ දළ වශයෙන් ${moneyShort(c.futureEarnings, 'si')} උපයනු ඇත. එම මුළු අනාගතයම රඳා පවතින්නේ එක් දෙයක් ආරක්ෂිතව පැවතීම මතයි — එනම් ඔබ මතයි. මේ මොහොතේ කිසිවක් වැරදී නැත, කිසිදු වෛද්‍යවරයෙක් ඔබේ වාර්තාවේ කිසිවක් ලියා නැත, සෑම දොරක්ම ඔබට විවෘතයි. හරියටම එබැවින්ම, මෙය ලාභම මොහොතයි.`,
        `වයස ${c.age}දී රක්ෂණයක් ගන්නා අය යමක් සිදුවේ යැයි බලාපොරොත්තු වන අය නොවේ. පමා වීමේ මිල පසුව, පොලියත් සමඟ, සම්පූර්ණයෙන් ගෙවිය යුතු බව තේරුම් ගත් අයයි.`,
      ],
    },
    stats: (c, L) => [
      { label: { en: 'Your earnings still ahead of you', si: 'ඔබට තවම උපයාගත හැකි මුදල' }, value: moneyShort(c.futureEarnings, L), tone: 'primary' },
      { label: { en: 'Monthly cost at your age today', si: 'අද ඔබේ වයසට මාසික වාරිකය' }, value: `LKR ${num(c.premium)}`, tone: 'success' },
      { label: { en: 'Same cover if you start at 40', si: 'වයස 40දී අරඹන්නේ නම් එම ආවරණයටම' }, value: `LKR ${num(estimatePremium('life_shield', 40, c.cover))}`, tone: 'danger' },
    ],
  },

  /* ---------------------------------------------------------- 2 */
  {
    id: 'sole_breadwinner',
    packages: ['life_shield', 'hospital_care'],
    title: { en: 'The Salary That Must Not Stop', si: 'නතර නොවිය යුතු වැටුප' },
    score: (c) => (c.soleEarner ? 70 : 0) + (c.kidCount > 0 ? 25 : 0) + (c.parents !== 'none' ? 10 : 0),
    body: {
      en: (c) => [
        `${c.name}, in your home there is one salary. Yours.`,
        `Every month ${moneyShort(c.income, 'en')} comes in, and everything is built on it — the food, the school fees, the electricity, the medicine for the elders. ${c.kidCount > 0 ? `${c.kidCount} ${c.kidCount === 1 ? 'child depends' : 'children depend'} on it. ` : ''}Nobody in that house has to think about money, and that is your quiet achievement.`,
        `Now picture one Tuesday morning where that salary simply does not arrive. Not reduced — gone. The family does not fall apart on the first day. They manage for a month on what is in the account. By the third month the savings are thin, by the sixth someone is asking a relative for help, and within a year the choices being made are not about comfort, they are about survival.`,
        `Over the ${c.yearsLeft} years you have left until ${RETIRE_AGE}, that salary adds up to ${moneyShort(c.futureEarnings, 'en')}. Insurance is simply the instrument that keeps paying it when you cannot. For about ${moneyShort(c.premium, 'en')} a month, the family receives ${moneyShort(c.cover, 'en')} — enough to hold the household steady while they find their feet, instead of losing the house in the first year.`,
        `You have already done the hard part, ${c.name}. You earn it. This only makes sure it keeps arriving.`,
      ],
      si: (c) => [
        `${c.name}, ඔබේ නිවසේ ඇත්තේ එක් වැටුපක් පමණයි. ඔබේ වැටුප.`,
        `සෑම මාසයකම ${moneyShort(c.income, 'si')} ලැබේ, සියල්ල ගොඩනැගී ඇත්තේ ඒ මතයි — කෑම, පාසල් ගාස්තු, විදුලි බිල, වැඩිහිටියන්ගේ බෙහෙත්. ${c.kidCount > 0 ? `දරුවන් ${c.kidCount} දෙනෙක් ඒ මත යැපෙයි. ` : ''}එම නිවසේ කිසිවෙකුට මුදල් ගැන කල්පනා කිරීමට අවශ්‍ය නැත — එය ඔබේ නිහඬ ජයග්‍රහණයයි.`,
        `දැන් සිතන්න, එක් අඟහරුවාදා උදෑසනක එම වැටුප හුදෙක් නොලැබෙන බව. අඩු වූයේ නොවේ — සම්පූර්ණයෙන්ම නැති වූ බව. පළමු දිනයේම පවුල බිඳ වැටෙන්නේ නැත. ගිණුමේ ඇති මුදලින් මාසයක් ගෙවා දමයි. තුන්වන මාසය වන විට ඉතුරුම් සිහින් වේ, හයවන මාසය වන විට යමෙක් ඥාතියෙකුගෙන් උදව් ඉල්ලයි, වසරක් ඇතුළත ගනු ලබන තීරණ පහසුව ගැන නොව, ජීවත්වීම ගැන වේ.`,
        `අවුරුදු ${RETIRE_AGE} වන තුරු ඔබට ඉතිරිව ඇති අවුරුදු ${c.yearsLeft} තුළ, එම වැටුප ${moneyShort(c.futureEarnings, 'si')} දක්වා එකතු වේ. රක්ෂණය යනු ඔබට නොහැකි වූ විට එය දිගටම ගෙවන උපකරණය පමණි. මාසිකව ${moneyShort(c.premium, 'si')} පමණ මුදලකට, පවුලට ${moneyShort(c.cover, 'si')} ලැබේ — පළමු වසරේදීම නිවස අහිමි වීම වෙනුවට, ඔවුන් නැවත පය ගසන තුරු ගෙදර ස්ථාවරව තබා ගැනීමට ප්‍රමාණවත් මුදලක්.`,
        `අමාරු කොටස ඔබ දැනටමත් කර අවසන්, ${c.name}. ඔබ එය උපයනවා. මෙය කරන්නේ එය දිගටම ලැබෙන බව සහතික කිරීම පමණයි.`,
      ],
    },
    stats: (c, L) => [
      { label: { en: 'Monthly income at risk', si: 'අවදානමේ ඇති මාසික ආදායම' }, value: `LKR ${num(c.income)}`, tone: 'danger' },
      { label: { en: 'Paid to your family', si: 'ඔබේ පවුලට ලැබෙන මුදල' }, value: moneyShort(c.cover, L), tone: 'primary' },
      { label: { en: 'Your monthly premium', si: 'ඔබේ මාසික වාරිකය' }, value: `LKR ${num(c.premium)}`, tone: 'success' },
    ],
  },

  /* ---------------------------------------------------------- 3 */
  {
    id: 'education_clock',
    packages: ['child_education', 'life_shield'],
    title: { en: 'The Clock Running on Their Education', si: 'දරුවන්ගේ අධ්‍යාපනය මත දුවන ඔරලෝසුව' },
    score: (c) => (c.kidCount > 0 ? 45 : 0) + (c.wants('child_education') ? 35 : 0) + (c.eldest && c.eldest.age >= 8 ? 20 : 0),
    body: {
      en: (c) => {
        const e = c.eldest;
        const yrs = e ? toUni(e.age) : 12;
        const label = childLabel(e, 'en');
        const total = COSTS.universityPerYear * 4 * Math.max(1, c.kidCount);
        return [
          `${c.name}, ${label} is ${e ? e.age : 10} years old today.`,
          `In ${yrs} years — that is ${currentYear() + yrs} — ${label} will be standing at a university gate, or an exam hall, or an airport. On that day the question will not be whether ${label} is clever enough. It will be whether the money is there. ${c.kidCount > 2 ? `And behind ${label}, ${c.kidCount - 1} more children are coming, each with a year of their own.` : c.kidCount === 2 ? `And behind ${label}, one more child is coming, with a year of their own.` : ''}`,
          `A degree in Sri Lanka today costs around ${moneyShort(COSTS.universityPerYear, 'en')} a year once fees, accommodation and books are counted. For ${c.kidCount > 1 ? `your ${c.kidCount} children` : 'one child'}, that is close to ${moneyShort(total, 'en')} — and in ${yrs} years it will be more, not less.`,
          `Here is the part most parents miss. You can save for this. But if something happens to you halfway, the saving stops on that day, and ${label} inherits an unfinished plan. An education policy does not stop. If you are not there, the company pays the remaining premiums itself and ${label} still receives the full amount, in the exact year it is needed.`,
          `That is the difference between hoping the fees will be found and knowing they are already waiting.`,
        ];
      },
      si: (c) => {
        const e = c.eldest;
        const yrs = e ? toUni(e.age) : 12;
        const label = childLabel(e, 'si');
        const total = COSTS.universityPerYear * 4 * Math.max(1, c.kidCount);
        return [
          `${c.name}, ${label}ට අද වයස අවුරුදු ${e ? e.age : 10}ක්.`,
          `තව අවුරුදු ${yrs}කින් — එනම් ${currentYear() + yrs} වර්ෂයේදී — ${label} සිටගෙන සිටින්නේ විශ්වවිද්‍යාල දොරටුවක, විභාග ශාලාවක, නැතහොත් ගුවන් තොටුපොළක. එදින ප්‍රශ්නය වන්නේ ${label} දක්ෂ ද යන්න නොවේ. මුදල් තිබේද යන්නයි. ${c.kidCount > 2 ? `${label}ට පිටුපසින්, තවත් දරුවන් ${c.kidCount - 1} දෙනෙක් සිටී — එක් එක් අයට තමන්ගේම වර්ෂයක් සමඟ.` : c.kidCount === 2 ? `${label}ට පිටුපසින්, තවත් දරුවෙක් සිටී — ඒ දරුවාටත් තමන්ගේම වර්ෂයක් තිබේ.` : ''}`,
          `අද ශ්‍රී ලංකාවේ උපාධියකට ගාස්තු, නවාතැන් හා පොත් සමඟ වසරකට ${moneyShort(COSTS.universityPerYear, 'si')} පමණ වැය වේ. ${c.kidCount > 1 ? `ඔබේ දරුවන් ${c.kidCount} දෙනාට` : 'එක් දරුවෙකුට'} එය ${moneyShort(total, 'si')}ට ආසන්නයි — තව අවුරුදු ${yrs}කින් එය අඩු නොව, වැඩි වනු ඇත.`,
          `බොහෝ දෙමාපියන්ට මඟ හැරෙන කොටස මෙයයි. ඔබට මේ සඳහා ඉතුරු කළ හැක. නමුත් අඩක් ගෙවී ගිය තැන ඔබට යමක් සිදු වුවහොත්, එදිනම ඉතුරු කිරීම නතර වේ, ${label}ට උරුම වන්නේ අවසන් නොකළ සැලසුමකි. අධ්‍යාපන රක්ෂණයක් නතර නොවේ. ඔබ නොසිටියද, ඉතිරි වාරික සමාගම විසින්ම ගෙවා, ${label}ට අවශ්‍ය හරි වර්ෂයේදීම සම්පූර්ණ මුදල ලැබේ.`,
          `ගාස්තු හොයාගත හැකි වේවි යැයි බලාපොරොත්තු වීම හා, එය දැනටමත් රැකගෙන සිටින බව දැනගෙන සිටීම අතර වෙනස එයයි.`,
        ];
      },
    },
    stats: (c, L) => {
      const e = c.eldest;
      const yrs = e ? toUni(e.age) : 12;
      return [
        { label: { en: 'Years until university', si: 'විශ්වවිද්‍යාලයට ඉතිරි කාලය' }, value: `${yrs}`, tone: 'primary' },
        { label: { en: 'Estimated total education cost', si: 'ඇස්තමේන්තුගත මුළු අධ්‍යාපන වියදම' }, value: moneyShort(COSTS.universityPerYear * 4 * Math.max(1, c.kidCount), L), tone: 'danger' },
        { label: { en: 'Guaranteed to the child', si: 'දරුවාට සහතික මුදල' }, value: moneyShort(c.cover, L), tone: 'success' },
      ];
    },
  },

  /* ---------------------------------------------------------- 4 */
  {
    id: 'daily_road',
    packages: ['accident_cover', 'hospital_care'],
    title: { en: 'The Road You Take Every Morning', si: 'ඔබ සෑම උදෑසනකම යන මාවත' },
    score: (c) => (c.wants('vehicle') ? 55 : 0) + (c.age < 45 ? 15 : 0),
    body: {
      en: (c) => [
        `${c.name}, you are on the road every single day.`,
        `You know that stretch better than anyone — the same turn, the same bus that cuts in, the same rain. Nothing has happened in all these years, and that is precisely why it feels safe. But you are not being paid to take that risk. You take it for free, twice a day, to earn ${moneyShort(c.income, 'en')} a month.`,
        `Suppose one evening it goes wrong. Not fatally — just badly. A fracture, a surgery, six weeks of rest. The surgery alone runs to about ${moneyShort(COSTS.majorSurgery, 'en')}, and if there are two nights in ICU that is another ${moneyShort(COSTS.icuPerDay * 2, 'en')}. Then comes the quieter cost: ${c.occupation === 'business' || c.occupation === 'selfemp' ? 'you cannot work, so nothing comes in at all' : 'your leave runs out somewhere in the second month'}. Three months without income is ${moneyShort(c.income * 3, 'en')} gone from a household that was already fully committed.`,
        `Accident cover is the least expensive protection there is, because the insurer knows most days end safely. For a small monthly amount your treatment is paid directly, and a monthly sum arrives while you are recovering — so the accident costs you a few weeks, not a few years.`,
        `You cannot control the other driver, ${c.name}. You can control what it costs you.`,
      ],
      si: (c) => [
        `${c.name}, ඔබ දිනපතාම මාවතේ ගමන් කරනවා.`,
        `ඒ මාර්ගය ඔබ දන්නා තරම් වෙන කවුරුත් දන්නේ නැහැ — එකම හැරවුම, ඉදිරියට කැපෙන එකම බස් රථය, එකම වැස්ස. මේ අවුරුදු ගණනාව පුරාම කිසිවක් සිදු වී නැත, එබැවින්ම එය ආරක්ෂිත බවක් දැනේ. නමුත් එම අවදානම ගැනීම වෙනුවෙන් ඔබට කිසිවක් ගෙවන්නේ නැත. මාසිකව ${moneyShort(c.income, 'si')} උපයා ගැනීමට, දිනකට දෙවරක්, ඔබ එය නොමිලේ දරනවා.`,
        `එක් සැන්දෑවක එය වැරදුණා යැයි සිතන්න. මාරාන්තික නොවේ — නමුත් බරපතලයි. අස්ථියක් කැඩීමක්, සැත්කමක්, සති හයක විවේකයක්. සැත්කම පමණක් ${moneyShort(COSTS.majorSurgery, 'si')} පමණ වේ, ICU හි රාත්‍රී දෙකක් ගත වුවහොත් තවත් ${moneyShort(COSTS.icuPerDay * 2, 'si')}ක්. ඉන්පසු එන්නේ නිහඬ වියදමයි: ${c.occupation === 'business' || c.occupation === 'selfemp' ? 'ඔබට වැඩ කළ නොහැකි නිසා ආදායමක් කිසිසේත් නොලැබේ' : 'දෙවන මාසය මැද කොහේදී ඔබේ නිවාඩු ඉවර වේ'}. මාස තුනක් ආදායමකින් තොරව යනු, දැනටමත් සම්පූර්ණයෙන් වෙන් වී තිබූ ගෙදරකින් ${moneyShort(c.income * 3, 'si')}ක් අහිමි වීමයි.`,
        `අනතුරු ආවරණය ලාභම ආරක්ෂාවයි, මන්ද බොහෝ දින ආරක්ෂිතව අවසන් වන බව රක්ෂණ සමාගමද දන්නා නිසාය. කුඩා මාසික මුදලකට ඔබේ ප්‍රතිකාර සෘජුවම ගෙවේ, සුවය ලබන කාලය තුළ මාසික දීමනාවක්ද ලැබේ — එවිට එම අනතුරෙන් ඔබට අහිමි වන්නේ අවුරුදු කිහිපයක් නොව, සති කිහිපයක් පමණි.`,
        `අනෙක් රියදුරා පාලනය කිරීමට ඔබට නොහැක, ${c.name}. එයින් ඔබට වැය වන්නේ කොපමණද යන්න පාලනය කළ හැක.`,
      ],
    },
    stats: (c, L) => [
      { label: { en: 'Cost of one major surgery', si: 'එක් සැත්කමක වියදම' }, value: moneyShort(COSTS.majorSurgery, L), tone: 'danger' },
      { label: { en: 'Income lost in 3 months off work', si: 'මාස 3ක් වැඩ නොකර සිටීමේ පාඩුව' }, value: moneyShort(c.income * 3, L), tone: 'danger' },
      { label: { en: 'Accident cover from', si: 'අනතුරු ආවරණය මාසිකව' }, value: `LKR ${num(estimatePremium('accident_cover', c.age, 2000000))}`, tone: 'success' },
    ],
  },

  /* ---------------------------------------------------------- 5 */
  {
    id: 'no_safety_net',
    packages: ['life_shield', 'hospital_care', 'retirement_plan'],
    title: { en: 'No EPF, No ETF, No Net', si: 'EPF නැත, ETF නැත, දැලක්ද නැත' },
    score: (c) => (c.occupation === 'business' || c.occupation === 'selfemp' ? 65 : 0) + (c.wants('business') ? 20 : 0),
    body: {
      en: (c) => [
        `${c.name}, you work for yourself. That is the freedom — and it is also the exposure.`,
        `A government or company employee has a floor beneath them: EPF, ETF, gratuity, paid medical leave, a pension at the end. You have none of that. What you have is your own two hands and the discipline to use them, and it brings in ${moneyShort(c.income, 'en')} a month. But the moment those hands stop, the income stops the same day. There is no HR department that keeps paying.`,
        `That is the real difference between you and a salaried friend. If both of you are admitted to hospital tomorrow, his salary still arrives at the end of the month. Yours does not. He returns to a job. You return to a business that has been closed for six weeks and customers who went elsewhere.`,
        `You have ${c.yearsLeft} working years ahead, worth roughly ${moneyShort(c.futureEarnings, 'en')}. A private plan builds the floor that no employer built for you — treatment paid when you are ill, income for the family if you cannot return, and a fund of your own for the years after ${RETIRE_AGE} when there is no pension coming.`,
        `You built the business yourself, ${c.name}. This is you building the safety net yourself too.`,
      ],
      si: (c) => [
        `${c.name}, ඔබ වැඩ කරන්නේ ඔබටමයි. එය ලැබෙන නිදහසයි — එයම ඔබේ අවදානමද වේ.`,
        `රජයේ හෝ පෞද්ගලික සේවකයෙකුට යටින් බිමක් තිබේ: EPF, ETF, ත්‍යාග මුදල්, වැටුප් සහිත වෛද්‍ය නිවාඩු, අවසානයේ විශ්‍රාම වැටුපක්. ඔබට ඉන් කිසිවක් නැත. ඔබට ඇත්තේ ඔබේම දෑතයි, ඒවා භාවිත කිරීමේ කැපවීමයි — එයින් මාසිකව ${moneyShort(c.income, 'si')} ලැබේ. නමුත් එම දෑත් නතර වූ මොහොතේම, එදිනම ආදායමද නතර වේ. දිගටම ගෙවන පුද්ගල අංශයක් නැත.`,
        `ඔබ සහ වැටුප් ලබන මිතුරෙකු අතර සැබෑ වෙනස එයයි. හෙට දෙදෙනාම රෝහල් ගත වුවහොත්, මාස අන්තයේදී ඔහුගේ වැටුප ලැබේ. ඔබේ ලැබෙන්නේ නැත. ඔහු නැවත රැකියාවකට යයි. ඔබ නැවත යන්නේ සති හයක් වසා තිබූ ව්‍යාපාරයකට හා වෙනත් තැනකට ගිය පාරිභෝගිකයන් වෙතටයි.`,
        `ඔබට ඉදිරියේ වැඩ කළ හැකි අවුරුදු ${c.yearsLeft}ක් ඇත, එහි වටිනාකම දළ වශයෙන් ${moneyShort(c.futureEarnings, 'si')}ක්. පෞද්ගලික සැලසුමක් මඟින් කිසිදු සේවා යෝජකයෙකු ඔබට නොතැනූ එම බිම ගොඩනඟයි — රෝගී වූ විට ප්‍රතිකාර ගෙවීම, නැවත පැමිණීමට නොහැකි නම් පවුලට ආදායමක්, සහ විශ්‍රාම වැටුපක් නොලැබෙන අවුරුදු ${RETIRE_AGE}ට පසු කාලයට ඔබේම අරමුදලක්.`,
        `ව්‍යාපාරය ඔබම ගොඩනැඟුවා, ${c.name}. මෙය ඔබම ඔබේ ආරක්ෂක දැල ගොඩනඟා ගැනීමයි.`,
      ],
    },
    stats: (c, L) => [
      { label: { en: 'Days of paid sick leave you have', si: 'ඔබට ඇති වැටුප් සහිත රෝගී නිවාඩු' }, value: '0', tone: 'danger' },
      { label: { en: 'Working years ahead', si: 'ඉදිරියේ ඇති සේවා කාලය' }, value: `${c.yearsLeft}`, tone: 'primary' },
      { label: { en: 'Their value to your family', si: 'එහි වටිනාකම' }, value: moneyShort(c.futureEarnings, L), tone: 'primary' },
    ],
  },

  /* ---------------------------------------------------------- 6 */
  {
    id: 'health_shadow',
    packages: ['critical_illness', 'hospital_care'],
    title: { en: 'The Illness That Announces Itself Early', si: 'කලින්ම ලකුණු පෙන්වන රෝගය' },
    score: (c) => (c.wants('family_health') ? 45 : 0) + (c.age >= 45 ? 30 : 0),
    body: {
      en: (c) => [
        `${c.name}, ${'a health fund is one of the things you are saving for'}. That is not a reason to look away from this page — it is the reason to read it carefully.`,
        `Conditions like diabetes, blood pressure and cholesterol rarely arrive alone. They are the early notice. What follows, ten or fifteen years later, tends to be the expensive kind: a bypass at around ${moneyShort(COSTS.heartBypass, 'en')}, dialysis at ${moneyShort(COSTS.dialysisPerYear, 'en')} every year it continues, or cancer treatment that passes ${moneyShort(COSTS.cancerTreatment, 'en')} before anyone has finished counting.`,
        `Families do find the money. That is the part nobody talks about honestly. They find it by selling the land, by breaking the child's fixed deposit, by borrowing at interest from people who are kind at first. The treatment happens — and the family spends the next decade recovering from paying for it.`,
        `There is a hard rule in this industry, ${c.name}: cover is issued on the health you have today, not the health you had. Every year you wait, the file gets longer and the terms get narrower. At ${c.age}, with what is on your record now, the door is still open.`,
        `A critical illness plan pays a lump sum the day a specialist confirms the diagnosis — before a single bill is due. The family spends that day thinking about treatment, not about who to call for money.`,
      ],
      si: (c) => [
        `${c.name}, ${'ඔබ ඉතුරු කරන දේවල් අතර සෞඛ්‍ය අරමුදලක්ද තිබේ'}. එය මේ පිටුවෙන් ඈත් වීමට හේතුවක් නොවේ — එය හොඳින් කියවීමට හේතුවයි.`,
        `දියවැඩියාව, රුධිර පීඩනය හා කොලෙස්ටරෝල් වැනි තත්ත්ව තනිවම එන්නේ කලාතුරකිනි. ඒවා පූර්ව දැනුම්දීමයි. අවුරුදු දහයක් පහළොවක් ගත වූ පසු පැමිණෙන්නේ මිල අධික වර්ගයයි: ${moneyShort(COSTS.heartBypass, 'si')} පමණ වන බයිපාස් සැත්කමක්, දිගටම කරගෙන යන සෑම වසරකටම ${moneyShort(COSTS.dialysisPerYear, 'si')} වන ඩයලසිස්, නැතහොත් ගණන් අවසන් වීමට පෙර ${moneyShort(COSTS.cancerTreatment, 'si')} ඉක්මවන පිළිකා ප්‍රතිකාර.`,
        `පවුල් එම මුදල් හොයාගන්නවා. කිසිවෙකු අවංකව කතා නොකරන කොටස එයයි. ඔවුන් එය හොයාගන්නේ ඉඩම විකුණලා, දරුවාගේ ස්ථාවර තැන්පතුව කඩලා, මුලදී කරුණාවන්ත වන අයගෙන් පොලියට ණය අරගෙනයි. ප්‍රතිකාර සිදු වේ — ඉන්පසු එය ගෙවීමෙන් යථා තත්ත්වයට පත්වීමට පවුලට තවත් දශකයක් ගත වේ.`,
        `මේ ක්ෂේත්‍රයේ දැඩි නීතියක් තිබේ, ${c.name}: ආවරණය ලබාදෙන්නේ ඔබට අද ඇති සෞඛ්‍ය තත්ත්වය අනුව මිස, ඔබට තිබූ තත්ත්වය අනුව නොවේ. බලා සිටින සෑම වසරකදීම ලිපිගොනුව දිගු වේ, කොන්දේසි පටු වේ. වයස ${c.age}දී, දැන් ඔබේ වාර්තාවේ ඇති දේ සමඟ, දොර තවමත් විවෘතයි.`,
        `බරපතල රෝග සැලසුමක් මුදල් ගෙවන්නේ විශේෂඥ වෛද්‍යවරයා රෝගය තහවුරු කරන දිනයේමයි — එක බිලක්වත් ගෙවීමට පෙර. එදින පවුල සිතන්නේ ප්‍රතිකාර ගැන මිස, මුදල් සඳහා කාට කතා කරමුද කියා නොවේ.`,
      ],
    },
    stats: (c, L) => [
      { label: { en: 'Cancer treatment can exceed', si: 'පිළිකා ප්‍රතිකාර ඉක්මවිය හැක' }, value: moneyShort(COSTS.cancerTreatment, L), tone: 'danger' },
      { label: { en: 'Heart bypass surgery', si: 'හෘද බයිපාස් සැත්කම' }, value: moneyShort(COSTS.heartBypass, L), tone: 'danger' },
      { label: { en: 'Paid on diagnosis day', si: 'රෝගය තහවුරු වූ දිනයේ ගෙවීම' }, value: moneyShort(3000000, L), tone: 'success' },
    ],
  },

  /* ---------------------------------------------------------- 7 */
  {
    id: 'zero_savings',
    packages: ['hospital_care', 'life_shield'],
    title: { en: 'What One Bad Week Would Cost You', si: 'නරක සතියක් ඔබට කොපමණ වැය කරාවිද' },
    score: (c) => (c.wants('debt_free') ? 50 : 0) + (c.dreamTotal > c.annual * 8 ? 25 : 0),
    body: {
      en: (c) => [
        `${c.name}, ${moneyShort(c.income, 'en')} comes in every month, and by the end of it, most of it has a name on it already.`,
        `That is not a failure. That is Sri Lanka in ${currentYear()} — the prices moved and the salaries did not. But it does mean something specific: there is no cushion. If a bill for ${moneyShort(COSTS.majorSurgery, 'en')} landed on you this Friday, it would not come out of savings. It would come out of somebody's kindness, or somebody's interest rate.`,
        `Watch how that goes. First the family money, then the jewellery, then a loan from a friend which quietly changes the friendship, and finally a lender who is very easy to borrow from and very hard to finish with. The illness ends in a few months. The debt from it runs for years, and it is paid out of the same ${moneyShort(c.income, 'en')} that was already fully spoken for.`,
        `Insurance exists precisely for people in your position — not for people with money lying spare. It converts an unpayable ${moneyShort(COSTS.majorSurgery, 'en')} shock into a fixed ${moneyShort(estimatePremium('hospital_care', c.age, 2500000), 'en')} a month that you can plan around. That is around ${Math.round((estimatePremium('hospital_care', c.age, 2500000) / Math.max(1, c.income)) * 100)}% of your income, and it stands between your family and the lender.`,
        `You cannot save your way out of a sudden bill, ${c.name}. You can insure your way out of one.`,
      ],
      si: (c) => [
        `${c.name}, සෑම මාසයකම ${moneyShort(c.income, 'si')} ලැබේ, මාසය අවසන් වන විට ඉන් වැඩි කොටසකට දැනටමත් නමක් තිබේ.`,
        `එය ඔබේ අසාර්ථකත්වයක් නොවේ. ${currentYear()} වසරේ ශ්‍රී ලංකාව එයයි — මිල ගණන් ඉහළ ගියා, වැටුප් ගියේ නැහැ. නමුත් එයින් නිශ්චිත දෙයක් අදහස් වේ: මෙට්ටයක් නැත. ${moneyShort(COSTS.majorSurgery, 'si')} බිලක් මේ සිකුරාදා ඔබ මතට වැටුණහොත්, එය ගෙවෙන්නේ ඉතුරුම් වලින් නොවේ. එය ගෙවෙන්නේ යමෙකුගේ කරුණාවෙන්, නැතහොත් යමෙකුගේ පොලී අනුපාතයෙන්.`,
        `එය යන ආකාරය බලන්න. මුලින්ම ගෙදර මුදල්, ඊළඟට රත්තරන් බඩු, ඊළඟට මිතුරෙකුගෙන් ණයක් — එය නිහඬව එම මිත්‍රත්වයම වෙනස් කරයි, අවසානයේ ණය දෙන්නෙක් — ඔහුගෙන් ණය ගැනීම ඉතා පහසුයි, ඉවර කිරීම ඉතා අමාරුයි. රෝගය මාස කිහිපයකින් අවසන් වේ. එයින් ඇති වූ ණය අවුරුදු ගණනක් දිවෙයි, එයද ගෙවෙන්නේ දැනටමත් සම්පූර්ණයෙන් වෙන් වී තිබූ එම ${moneyShort(c.income, 'si')} වලින්මයි.`,
        `රක්ෂණය තිබෙන්නේ හරියටම ඔබේ තත්ත්වයේ සිටින අය සඳහාය — අමතර මුදල් ඇති අය සඳහා නොවේ. එය ගෙවිය නොහැකි ${moneyShort(COSTS.majorSurgery, 'si')} කම්පනයක්, ඔබට සැලසුම් කළ හැකි ස්ථාවර මාසික ${moneyShort(estimatePremium('hospital_care', c.age, 2500000), 'si')} ක් බවට පත් කරයි. එය ඔබේ ආදායමෙන් ${Math.round((estimatePremium('hospital_care', c.age, 2500000) / Math.max(1, c.income)) * 100)}% ක් පමණයි — එය ඔබේ පවුල හා ණය දෙන්නා අතර සිටගෙන සිටී.`,
        `හදිසි බිලකින් ගැලවීමට ඉතුරු කිරීමෙන් පමණක් නොහැක, ${c.name}. නමුත් රක්ෂණයකින් ගැලවිය හැක.`,
      ],
    },
    stats: (c, L) => [
      { label: { en: 'Your emergency fund today', si: 'අද ඔබේ හදිසි අරමුදල' }, value: 'LKR 0', tone: 'danger' },
      { label: { en: 'One surgery costs', si: 'එක් සැත්කමක වියදම' }, value: moneyShort(COSTS.majorSurgery, L), tone: 'danger' },
      { label: { en: 'Fixed monthly instead', si: 'ඒ වෙනුවට ස්ථාවර මාසිකයක්' }, value: `LKR ${num(estimatePremium('hospital_care', c.age, 2500000))}`, tone: 'success' },
    ],
  },

  /* ---------------------------------------------------------- 8 */
  {
    id: 'house_loan',
    packages: ['life_shield', 'critical_illness'],
    title: { en: 'The House That Still Has to Be Paid For', si: 'තවමත් ගෙවා අවසන් නැති නිවස' },
    score: (c) => (c.wants('house') || c.wants('land') ? 58 : 0) + (c.married ? 15 : 0) + (c.kidCount > 0 ? 10 : 0),
    body: {
      en: (c) => [
        `${c.name}, the house is in your name. So is the loan.`,
        `Every month a portion of your ${moneyShort(c.income, 'en')} goes to the bank, and it will keep going for years yet. That is a decision you made for the family — walls that belong to them, a room for each child, an address that is finally yours.`,
        `Here is what the bank does not say at the signing table. The loan is attached to the property, not to your heartbeat. If your income stops, the instalments do not. The bank waits one month, sends a letter in the second, and by the sixth the file has moved to a department that does not know your name. A family that has just lost a parent then loses the house as well — and it is the same house you took the loan to protect them with.`,
        `A life policy written for the loan amount ends that risk in one line. If something happens to you, the outstanding balance is cleared${c.married ? ' and your spouse keeps the deed' : ' and the property stays in the family'}. Nobody negotiates with the bank. Nobody moves out.`,
        `You took the loan so they would always have a roof, ${c.name}. This is what makes sure they keep it.`,
      ],
      si: (c) => [
        `${c.name}, නිවස ඔබේ නමින්. ණයද එසේමයි.`,
        `සෑම මාසයකම ඔබේ ${moneyShort(c.income, 'si')} වලින් කොටසක් බැංකුවට යයි, තව අවුරුදු ගණනාවක් එය එසේම යනු ඇත. ඒ ඔබ පවුල වෙනුවෙන් ගත් තීරණයකි — ඔවුන්ට අයිති බිත්ති, එක් එක් දරුවාට කාමරයක්, අවසානයේ ඔබේම වූ ලිපිනයක්.`,
        `අත්සන් තබන මේසයේදී බැංකුව නොකියන දේ මෙයයි. ණය බැඳී ඇත්තේ දේපළට මිස, ඔබේ හෘද ස්පන්දනයට නොවේ. ඔබේ ආදායම නතර වුවද, වාරික නතර වන්නේ නැත. බැංකුව මාසයක් බලා සිටී, දෙවන මාසයේ ලිපියක් එවයි, හයවන මාසය වන විට ලිපිගොනුව ඔබේ නම නොදන්නා අංශයකට ගොස් ඇත. දෙමාපියෙකු අහිමි වූ පවුලකට නිවසද අහිමි වේ — ඔවුන් ආරක්ෂා කිරීමට ඔබ ණය ගත් එම නිවසමයි.`,
        `ණය මුදලට ගැලපෙන ලෙස ලියන ලද ජීවිත රක්ෂණයක් එම අවදානම එක් පේළියකින් අවසන් කරයි. ඔබට යමක් සිදු වුවහොත්, ඉතිරි ණය මුදල අවලංගු වේ${c.married ? ', ඔප්පුව ඔබේ කලත්‍රයා සතුව පවතී' : ', දේපළ පවුල සතුවම පවතී'}. බැංකුව සමඟ කිසිවෙකුට කතා කිරීමට අවශ්‍ය නැත. කිසිවෙකුට නිවසින් පිටවීමට අවශ්‍ය නැත.`,
        `ඔවුන්ට සැමවිටම සෙවණක් තිබෙන්නට ඔබ ණය ගත්තා, ${c.name}. එය ඔවුන් සතුව රැඳෙන බව සහතික කරන්නේ මෙයයි.`,
      ],
    },
    stats: (c, L) => [
      { label: { en: 'Monthly income servicing the loan', si: 'ණය ගෙවීමට යන මාසික ආදායම' }, value: `LKR ${num(c.income)}`, tone: 'primary' },
      { label: { en: 'Cover that clears the balance', si: 'ණය මුදල අවලංගු කරන ආවරණය' }, value: moneyShort(c.cover, L), tone: 'success' },
      { label: { en: 'Months before the bank acts', si: 'බැංකුව ක්‍රියාත්මක වීමට ගතවන මාස' }, value: '6', tone: 'danger' },
    ],
  },

  /* ---------------------------------------------------------- 9 */
  {
    id: 'retirement_gap',
    packages: ['retirement_plan', 'critical_illness'],
    title: { en: 'The Twenty Years After the Last Salary', si: 'අවසන් වැටුපෙන් පසු එන අවුරුදු විස්ස' },
    score: (c) => (c.age >= 45 ? 55 : c.age >= 38 ? 30 : 0) + (c.wants('retirement') ? 32 : 0),
    body: {
      en: (c) => [
        `${c.name}, you have ${c.yearsLeft} working years left. The salary stops in ${c.retireYear}.`,
        `Sri Lankans now live well into their eighties. So the arithmetic is simple and nobody enjoys doing it: about ${c.yearsLeft} more years of earning, followed by twenty or more years of spending with nothing coming in. Those later years are not cheaper either — that is exactly when the medicine bills begin.`,
        `${c.occupation === 'government' ? 'A government pension helps, but ask any pensioner whether it covers what it did ten years ago. It does not, and it will not.' : 'There is no pension waiting for you at the end of this. Whatever is there on the last day is what you put there yourself.'} ${c.dreamTotal > 0 ? `And there is already ${moneyShort(c.dreamTotal, 'en')} of plans sitting on top of it.` : ''}`,
        `To live on even ${moneyShort(Math.round(c.income * 0.6), 'en')} a month for twenty years, a person needs roughly ${moneyShort(Math.round(c.income * 0.6 * 12 * 20), 'en')} standing ready on the day they stop. That number is uncomfortable, but it is not unreachable — it is reachable only if the building starts while there is still income to build with. That is now.`,
        `A retirement plan quietly moves a portion of today's ${moneyShort(c.income, 'en')} across to the version of you who is ${RETIRE_AGE + 5} and no longer earning. He cannot save for himself, ${c.name}. Only you can do it for him.`,
      ],
      si: (c) => [
        `${c.name}, ඔබට ඉතිරිව ඇත්තේ සේවා වර්ෂ ${c.yearsLeft}ක් පමණයි. වැටුප නතර වන්නේ ${c.retireYear} වර්ෂයේදීයි.`,
        `අද ශ්‍රී ලාංකිකයන් අවුරුදු අසූව ඉක්මවා ජීවත් වේ. එබැවින් ගණිතය සරලයි, නමුත් එය කිරීමට කිසිවෙකු කැමති නැත: තවත් අවුරුදු ${c.yearsLeft}ක් උපයයි, ඉන්පසු ආදායමක් නොමැතිව අවුරුදු විස්සක් හෝ ඊට වැඩි කාලයක් වියදම් කරයි. එම පසුකාලීන අවුරුදු ලාභද නොවේ — බෙහෙත් බිල් ආරම්භ වන්නේ හරියටම එවිටයි.`,
        `${c.occupation === 'government' ? 'රජයේ විශ්‍රාම වැටුප උදව්වක් වේ, නමුත් ඕනෑම විශ්‍රාමිකයෙකුගෙන් අසන්න, එය අවුරුදු දහයකට පෙර ආවරණය කළ දේ අද ආවරණය කරයිද කියා. නැත, ඉදිරියටත් නොකරයි.' : 'මෙහි අවසානයේ ඔබ එනතුරු බලා සිටින විශ්‍රාම වැටුපක් නැත. අවසන් දිනයේ තිබෙන දේ, ඔබම එහි තැබූ දේ පමණයි.'} ${c.dreamTotal > 0 ? `ඒ මතට දැනටමත් ${moneyShort(c.dreamTotal, 'si')} ක සැලසුම් තිබේ.` : ''}`,
        `අවුරුදු විස්සක් මාසිකව ${moneyShort(Math.round(c.income * 0.6), 'si')} කින්වත් ජීවත් වීමට, නතර වන දිනයේ ආසන්න වශයෙන් ${moneyShort(Math.round(c.income * 0.6 * 12 * 20), 'si')} ක් සූදානම්ව තිබිය යුතුය. එම අංකය අපහසුතාවක් ඇති කරයි, නමුත් එය ළඟා කරගත නොහැකි එකක් නොවේ — ගොඩනඟන්නට ආදායමක් ඇති කාලයේම ආරම්භ කළහොත් පමණක් එය ළඟා කරගත හැක. එනම් දැන්.`,
        `විශ්‍රාම සැලසුමක් කරන්නේ අද ලැබෙන ${moneyShort(c.income, 'si')} වලින් කොටසක්, වයස ${RETIRE_AGE + 5} වී තවදුරටත් නොඋපයන ඔබ වෙත නිහඬව මාරු කිරීමයි. ඔහුට තමන් වෙනුවෙන් ඉතුරු කරගත නොහැක, ${c.name}. එය කළ හැක්කේ ඔබට පමණයි.`,
      ],
    },
    stats: (c, L) => [
      { label: { en: 'Working years left', si: 'ඉතිරි සේවා වර්ෂ' }, value: `${c.yearsLeft}`, tone: 'primary' },
      { label: { en: 'Years to fund after that', si: 'ඉන් පසු පෝෂණය කළ යුතු වර්ෂ' }, value: '20+', tone: 'danger' },
      { label: { en: 'Fund needed at retirement', si: 'විශ්‍රාමයේදී අවශ්‍ය අරමුදල' }, value: moneyShort(Math.round(c.income * 0.6 * 12 * 20), L), tone: 'danger' },
    ],
  },

  /* --------------------------------------------------------- 10 */
  {
    id: 'new_family',
    packages: ['life_shield', 'child_education', 'hospital_care'],
    title: { en: 'The Years When Everything Depends on You', si: 'සියල්ල ඔබ මත රඳා පවතින අවුරුදු' },
    score: (c) => {
      const small = c.kids.filter((k) => k.age <= 7).length;
      return (small > 0 ? 50 : 0) + (c.married ? 20 : 0) + (c.age <= 40 ? 15 : 0);
    },
    body: {
      en: (c) => {
        const y = c.youngest;
        const label = childLabel(y, 'en');
        const yearsDependent = y ? Math.max(0, 22 - y.age) : 20;
        return [
          `${c.name}, ${label} is ${y ? y.age : 3} years old.`,
          `This is the stage of life with the least margin in it. The children are too small to understand anything about money, and completely dependent on the two adults in the house. ${c.soleEarner ? 'And in your home, only one of those adults earns.' : ''} Everything — school, clothes, doctor visits, the small treats on a Sunday — traces back to the ${moneyShort(c.income, 'en')} that arrives each month.`,
          `${label} will need you for another ${yearsDependent} years before standing alone. That is the window that has to be protected, and it is the window when a family is least able to absorb a shock. There are no savings built up yet, the loans are new, and the responsibilities are at their heaviest.`,
          `For roughly ${moneyShort(c.premium, 'en')} a month — less than what the household spends on a weekend outing — a cover of ${moneyShort(c.cover, 'en')} sits behind ${c.kidCount > 1 ? 'all of them' : label} for exactly those years. If nothing happens, and most likely nothing will, it matures and comes back to you.`,
          `You will spend the next twenty years making sure ${c.kidCount > 1 ? 'they never feel a shortage' : label + ' never feels a shortage'}, ${c.name}. This is the one decision that holds even if you are not there to make the rest of them.`,
        ];
      },
      si: (c) => {
        const y = c.youngest;
        const label = childLabel(y, 'si');
        const yearsDependent = y ? Math.max(0, 22 - y.age) : 20;
        return [
          `${c.name}, ${label}ට වයස අවුරුදු ${y ? y.age : 3}ක්.`,
          `ජීවිතයේ අවම ඉඩක් ඇති අවධිය මෙයයි. දරුවන් මුදල් ගැන කිසිවක් තේරුම් ගැනීමට තරම් ලොකු නැත, නිවසේ වැඩිහිටියන් දෙදෙනා මත සම්පූර්ණයෙන්ම යැපේ. ${c.soleEarner ? 'ඔබේ නිවසේ, එම වැඩිහිටියන් දෙදෙනාගෙන් උපයන්නේ එක් අයෙක් පමණි.' : ''} සියල්ල — පාසල, ඇඳුම්, වෛද්‍ය පරීක්ෂණ, ඉරිදාවක කුඩා සතුටක් — සෑම මාසයකම ලැබෙන ${moneyShort(c.income, 'si')} වෙත ම යොමු වේ.`,
          `${label}ට තනිව සිටගැනීමට පෙර තවත් අවුරුදු ${yearsDependent}ක් ඔබ අවශ්‍ය වේ. ආරක්ෂා කළ යුතු කවුළුව එයයි — එය හරියටම පවුලකට කම්පනයක් දරාගත නොහැකි කවුළුවයි. තවම ඉතුරුම් ගොඩනැගී නැත, ණය අලුත්, වගකීම් බරම මට්ටමේ ඇත.`,
          `මාසිකව ${moneyShort(c.premium, 'si')} පමණ මුදලකට — සති අන්තයේ පිටතට යාමකට වැය වන මුදලටත් අඩුවෙන් — ${moneyShort(c.cover, 'si')} ආවරණයක් හරියටම එම අවුරුදු සඳහා ${c.kidCount > 1 ? 'ඔවුන් සැමට' : label + 'ට'} පිටුපසින් සිටී. කිසිවක් සිදු නොවුවහොත් — බොහෝ විට කිසිවක් සිදු නොවනු ඇත — එය කල්පිරී ඔබටම ආපසු ලැබේ.`,
          `${c.kidCount > 1 ? 'ඔවුන්ට' : label + 'ට'} කිසිදා අඩුවක් නොදැනෙන ලෙස බලා ගැනීමට ඔබ ඉදිරි අවුරුදු විස්ස ගත කරනු ඇත, ${c.name}. ඉතිරි තීරණ ගැනීමට ඔබ නොසිටියද ස්ථිරව පවතින එකම තීරණය මෙයයි.`,
        ];
      },
    },
    stats: (c, L) => {
      const y = c.youngest;
      return [
        { label: { en: 'Years the children still need you', si: 'දරුවන්ට ඔබ අවශ්‍ය තවත් වර්ෂ' }, value: `${y ? Math.max(0, 22 - y.age) : 20}`, tone: 'primary' },
        { label: { en: 'Cover behind the family', si: 'පවුලට පිටුපසින් ඇති ආවරණය' }, value: moneyShort(c.cover, L), tone: 'success' },
        { label: { en: 'Your monthly premium', si: 'ඔබේ මාසික වාරිකය' }, value: `LKR ${num(c.premium)}`, tone: 'success' },
      ];
    },
  },
];

/**
 * Choose the single best story for this client.
 * Ties break deterministically on the name, so the same client
 * always hears the same story.
 */
export function selectStory(answers) {
  const c = buildContext(answers);
  const seed = String(answers.fullName || '')
    .split('')
    .reduce((s, ch) => s + ch.charCodeAt(0), 0);

  let best = null;
  let bestScore = -1;
  STORIES.forEach((s, i) => {
    const score = s.score(c) + ((seed + i) % 5) * 0.1; // tiny deterministic tiebreaker
    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  });

  return { story: best, context: c, score: bestScore };
}

/** Ranked list — used by the advisor's "other angles" panel. */
export function rankStories(answers) {
  const c = buildContext(answers);
  return STORIES.map((s) => ({ story: s, score: s.score(c) }))
    .sort((a, b) => b.score - a.score);
}

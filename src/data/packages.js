/* ============================================================
   INSURANCE PACKAGES  —  EDIT THIS FILE
   ------------------------------------------------------------
   These are illustrative placeholder products. Replace the
   names, cover amounts, benefits and premium rates below with
   your company's real products. Nothing else in the app needs
   to change — every story and report reads from this file.

   premiumPer1000 : monthly premium (LKR) for each 1,000 of
                    cover, at the age bands given. Used by
                    estimatePremium() to quote a figure.
   ============================================================ */

export const CURRENCY = 'LKR';

export const PACKAGES = [
  {
    id: 'life_shield',
    name: { en: 'Life Shield Plan', si: 'ලයිෆ් ෂීල්ඩ් සැලසුම' },
    tagline: { en: 'Core life cover for the family breadwinner', si: 'පවුලේ ප්‍රධාන උපයන්නාට මූලික ජීවිත ආවරණය' },
    baseCover: 5000000,
    premiumPer1000: { 18: 1.6, 30: 2.1, 40: 3.4, 50: 5.8, 60: 9.5 },
    benefits: {
      en: [
        'Full sum assured paid to the family on death, any cause',
        'Permanent disability cover — payout without repayment',
        'Premium waiver: if you are disabled, the company pays the rest',
        'Maturity benefit paid back to you if nothing happens',
      ],
      si: [
        'ඕනෑම හේතුවකින් මරණය සිදුවුවහොත් සම්පූර්ණ රක්ෂණ මුදල පවුලට',
        'ස්ථිර ආබාධිත තත්ත්වයකට ආවරණය — ආපසු ගෙවීමකින් තොරව',
        'වාරික සමාව: ඔබ ආබාධිත වුවහොත් ඉතිරි වාරික සමාගම ගෙවයි',
        'කිසිවක් සිදු නොවුවහොත් කල්පිරීමේදී මුදල ඔබටම ආපසු',
      ],
    },
  },
  {
    id: 'hospital_care',
    name: { en: 'Hospital Care Cover', si: 'රෝහල් ආවරණ සැලසුම' },
    tagline: { en: 'Room, surgery and treatment bills paid directly', si: 'කාමර, සැත්කම් හා ප්‍රතිකාර බිල් සෘජුවම ගෙවීම' },
    baseCover: 2500000,
    premiumPer1000: { 18: 1.1, 30: 1.5, 40: 2.6, 50: 4.4, 60: 7.2 },
    benefits: {
      en: [
        'Hospital room and treatment charges settled by the insurer',
        'Surgery cover in both private and government hospitals',
        'Daily cash allowance for every night you stay admitted',
        'No claim needed from your own savings',
      ],
      si: [
        'රෝහල් කාමර හා ප්‍රතිකාර ගාස්තු රක්ෂණ සමාගම විසින් ගෙවීම',
        'පෞද්ගලික හා රජයේ රෝහල් දෙකෙහිම සැත්කම් ආවරණය',
        'නේවාසිකව සිටින සෑම රාත්‍රියකටම දෛනික දීමනාවක්',
        'ඔබේ ඉතුරුම් වලින් සතයක්වත් වැය කිරීමට අවශ්‍ය නැත',
      ],
    },
  },
  {
    id: 'critical_illness',
    name: { en: 'Critical Illness Guard', si: 'බරපතල රෝග ආරක්ෂණය' },
    tagline: { en: 'A lump sum the day a major illness is diagnosed', si: 'බරපතල රෝගයක් හඳුනාගත් දිනයේම ලැබෙන මුදලක්' },
    baseCover: 3000000,
    premiumPer1000: { 18: 1.4, 30: 2.0, 40: 3.6, 50: 6.5, 60: 11.0 },
    benefits: {
      en: [
        'Cash paid on diagnosis of cancer, heart attack, stroke, kidney failure',
        'Money is yours to use — treatment, travel, or living costs',
        'Cover continues even after a claim on the life policy',
        'Includes treatment abroad where local care is unavailable',
      ],
      si: [
        'පිළිකා, හෘදයාබාධ, ආඝාතය, වකුගඩු අකර්මණ්‍ය වීම හඳුනාගත් විට මුදල් ගෙවීම',
        'එම මුදල ඔබේ කැමැත්තට — ප්‍රතිකාර, ගමන් හෝ ජීවන වියදම්වලට',
        'ජීවිත රක්ෂණයෙන් ගෙවීමක් කළද මෙම ආවරණය දිගටම පවතී',
        'දේශීයව ප්‍රතිකාර නොමැති විට විදේශගත ප්‍රතිකාර ද ඇතුළත්',
      ],
    },
  },
  {
    id: 'child_education',
    name: { en: "Children's Education Plan", si: 'දරුවන්ගේ අධ්‍යාපන සැලසුම' },
    tagline: { en: 'Guarantees the fees even if you are not there', si: 'ඔබ නොසිටියද ගාස්තු සහතික කරයි' },
    baseCover: 4000000,
    premiumPer1000: { 18: 1.8, 30: 2.2, 40: 3.2, 50: 5.0, 60: 8.0 },
    benefits: {
      en: [
        'Payout timed to the year your child enters university',
        'If you pass away, the company keeps paying the premiums',
        'The child still receives every rupee on schedule',
        'Can be split across more than one child',
      ],
      si: [
        'දරුවා විශ්වවිද්‍යාලයට පිවිසෙන වර්ෂයට ගැලපෙන ලෙස මුදල් ගෙවීම',
        'ඔබ මිය ගියද, ඉතිරි වාරික සමාගම විසින්ම ගෙවනු ලැබේ',
        'දරුවාට නියමිත සෑම රුපියලක්ම නියමිත වේලාවට ලැබේ',
        'දරුවන් කිහිප දෙනෙකු අතර බෙදිය හැක',
      ],
    },
  },
  {
    id: 'accident_cover',
    name: { en: 'Accident Protection', si: 'අනතුරු ආරක්ෂණ සැලසුම' },
    tagline: { en: 'For people on the road every single day', si: 'දිනපතා මාර්ගයේ ගමන් කරන අයට' },
    baseCover: 2000000,
    premiumPer1000: { 18: 0.7, 30: 0.9, 40: 1.3, 50: 2.0, 60: 3.1 },
    benefits: {
      en: [
        'Immediate payout for accidental death or disability',
        'Fracture, burn and surgery benefits on a fixed scale',
        'Income replacement for the months you cannot work',
        'Covers you on and off duty, anywhere in the country',
      ],
      si: [
        'අනතුරකින් මරණය හෝ ආබාධිත වීමකදී වහාම මුදල් ගෙවීම',
        'අස්ථි කැඩීම්, පිළිස්සුම් හා සැත්කම් සඳහා නිශ්චිත දීමනා',
        'වැඩ කළ නොහැකි මාස සඳහා ආදායම් ආදේශනයක්',
        'රාජකාරි වේලාවේ හා ඉන් පිටතද, දිවයින පුරා ආවරණය',
      ],
    },
  },
  {
    id: 'retirement_plan',
    name: { en: 'Retirement Income Plan', si: 'විශ්‍රාම ආදායම් සැලසුම' },
    tagline: { en: 'A monthly salary that continues after you stop working', si: 'රැකියාව නැවතුණත් දිගටම ලැබෙන මාසික ආදායමක්' },
    baseCover: 6000000,
    premiumPer1000: { 18: 2.4, 30: 3.1, 40: 4.6, 50: 7.4, 60: 12.0 },
    benefits: {
      en: [
        'Guaranteed monthly income from the age you choose',
        'Lump sum option at maturity instead of monthly income',
        'Funds grow with annual bonuses added to the policy',
        'Balance passes to your family if you pass away early',
      ],
      si: [
        'ඔබ තෝරන වයසේ සිට සහතික මාසික ආදායමක්',
        'මාසික ආදායම වෙනුවට කල්පිරීමේදී එකවර මුදලක් ලබාගැනීමේ විකල්පය',
        'වාර්ෂික ප්‍රසාද මුදල් එකතු වී අරමුදල වර්ධනය වේ',
        'ඔබ කලින් මිය ගියහොත් ඉතිරි මුදල පවුලට හිමිවේ',
      ],
    },
  },
];

export const byId = (id) => PACKAGES.find((p) => p.id === id);

/** Nearest age band rate. */
function rateForAge(pkg, age) {
  const bands = Object.keys(pkg.premiumPer1000).map(Number).sort((a, b) => a - b);
  let rate = pkg.premiumPer1000[bands[0]];
  for (const b of bands) if (age >= b) rate = pkg.premiumPer1000[b];
  return rate;
}

/**
 * Estimated monthly premium for a given cover amount.
 * Placeholder maths — swap for your company's rate table.
 */
export function estimatePremium(pkgId, age, cover) {
  const pkg = byId(pkgId);
  if (!pkg) return 0;
  const sum = cover || pkg.baseCover;
  const raw = (sum / 1000) * rateForAge(pkg, Number(age) || 30);
  return Math.round(raw / 50) * 50; // round to nearest 50
}

/**
 * Cover amount suited to the client: roughly 10 years of income,
 * bounded by the product's base cover. Adjust freely.
 */
export function suggestedCover(pkgId, monthlyIncome) {
  const pkg = byId(pkgId);
  if (!pkg) return 0;
  const tenYears = (Number(monthlyIncome) || 0) * 12 * 10;
  if (!tenYears) return pkg.baseCover;
  const target = Math.min(Math.max(tenYears, pkg.baseCover * 0.6), pkg.baseCover * 3);
  return Math.round(target / 100000) * 100000;
}

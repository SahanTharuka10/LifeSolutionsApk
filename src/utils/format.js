/* Shared formatting helpers. */

/** 1250000 -> "1,250,000" */
export function num(n) {
  return new Intl.NumberFormat('en-LK').format(Math.round(Number(n) || 0));
}

/** 1250000 -> "LKR 1,250,000" */
export function money(n) {
  return `LKR ${num(n)}`;
}

/** 1250000 -> "12.5 lakhs" / "1.25 කෝටියක්" style short form for story text. */
export function moneyShort(n, lang) {
  const v = Number(n) || 0;
  if (lang === 'si') {
    if (v >= 10000000) return `රු. ${(v / 10000000).toFixed(2).replace(/\.00$/, '')} කෝටියක්`;
    if (v >= 100000) return `රු. ලක්ෂ ${(v / 100000).toFixed(1).replace(/\.0$/, '')}ක්`;
    return `රු. ${num(v)}ක්`;
  }
  if (v >= 10000000) return `Rs. ${(v / 10000000).toFixed(2).replace(/\.00$/, '')} crore`;
  if (v >= 100000) return `Rs. ${(v / 100000).toFixed(1).replace(/\.0$/, '')} lakhs`;
  return `Rs. ${num(v)}`;
}

/** First name only, for a warmer tone in the story. */
export function firstName(full) {
  const s = String(full || '').trim();
  if (!s) return '';
  return s.split(/\s+/)[0];
}

export const currentYear = () => new Date().getFullYear();

/** Years until the client turns `target`. */
export function yearsTo(age, target) {
  return Math.max(0, Math.round(target - (Number(age) || 0)));
}

/** Pick text for the active language from a { en, si } pair. */
export function t(pair, lang) {
  if (pair === null || pair === undefined) return '';
  if (typeof pair === 'string') return pair;
  return lang === 'SI' || lang === 'si' ? pair.si : pair.en;
}

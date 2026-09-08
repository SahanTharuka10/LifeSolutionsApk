/* Shared formatting helpers. */

/** The separator between groups of three. A no-break space, so a figure never
    wraps across two lines. Declared above its first use on purpose. */
export const GROUP_SPACE = '\u00A0';

/** 1250000 -> "1 250 000", grouped the way an amount is typed into the app.
    The speech engine takes the separators back out before reading a number. */
export function num(n) {
  return new Intl.NumberFormat('en-LK')
    .format(Math.round(Number(n) || 0))
    .replace(/,/g, GROUP_SPACE);
}

/** 1250000 -> "LKR 1 250 000" */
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

/* ---------- typing an amount ----------
   A figure is read back in threes while it is being typed — 44 456 400 —
   so the client can see at a glance whether they have entered forty-four
   lakhs or four crores. The grouping is display only: what is stored and
   what every `Number()` downstream sees is plain digits. */

/** Everything that is not a digit, removed. */
export const digitsOnly = (v) => String(v ?? '').replace(/\D/g, '');

/** "44456400" -> "44 456 400". Empty in, empty out. */
export function groupDigits(v) {
  const d = digitsOnly(v);
  return d === '' ? '' : d.replace(/\B(?=(\d{3})+$)/g, ' ');
}

/** Where the caret sits in `text` once `n` digits are behind it. */
export function caretAfterDigits(text, n) {
  if (n <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] >= '0' && text[i] <= '9') {
      seen += 1;
      if (seen === n) return i + 1;
    }
  }
  return text.length;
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

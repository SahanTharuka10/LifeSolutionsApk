/* ============================================================
   HOW A WORD IS SAID
   ------------------------------------------------------------
   The transliterator in utils/sinhala.js spells Sinhala the way
   an English voice has to see it, letter by letter. That is
   right for ordinary words and wrong for two kinds:

     names       — ජෙනී is "Jenny", not "je-nee"
     loan words  — ලැප්ටොප් is "laptop", not "lap-top" spelled out

   and for anything the advisor hears come out crooked.

   To fix a word: add the Sinhala on the left and the English
   spelling that sounds right on the right. Write it the way it
   should sound if it were an English word. Hyphens are welcome —
   they make the entry readable — and they are stripped out again
   before the engine sees it, because it treats every hyphen as the
   start of a new word. Nothing else in the app needs to change.

   The key is the word exactly as it is written on screen, with
   no punctuation. Match is exact — a word with a different
   ending is a different entry.
   ============================================================ */

/* Short forms, replaced before anything else. A full stop inside one would
   otherwise land in the middle of a sentence and cut the line in two. */
export const SHORT_FORMS = {
  'රු.': 'rupees',
};

export const SAY_AS = {
  /* who she is, and where she works */
  'ජෙනී': 'Jenny',
  'ලයිෆ්': 'Life',
  'සොලූෂන්': 'Solution',
  'ලැප්ටොප්': 'laptop',

  /* money, and the words the plan is argued in */
  'රුපියල්': 'ru-pi-yal',
  'ලක්ෂ': 'lak-sha',
  'ලක්ෂයක්': 'lak-sha-yak',
  'කෝටියක්': 'koh-ti-yak',
  'රක්ෂණ': 'rak-sha-na',
  'රක්ෂණය': 'rak-sha-na-ya',
  'රක්ෂණයක්': 'rak-sha-na-yak',
  'වාරිකය': 'waa-ri-ka-ya',
  'ආවරණය': 'aa-wa-ra-na-ya',
  'ආදායම': 'aa-daa-ya-ma',
  'ආදායමක්': 'aa-daa-ya-mak',
  'මාසික': 'maa-si-ka',
  'මාසිකව': 'maa-si-ka-wa',
  'සැලසුම': 'sa-la-su-ma',
  'සැලසුමක්': 'sa-la-su-mak',
  'අවුරුදු': 'awu-ru-du',
  'අවුරුද්දක්': 'awu-rud-dak',

  /* the greeting and the words around the family */
  'ආයුබෝවන්': 'aa-yu-boh-wan',
  'ඔබේ': 'o-bay',
  'ඔබට': 'o-ba-ta',
  'ඔබව': 'o-ba-wa',
  'දරුවා': 'da-ru-waa',
  'දරුවෙක්': 'da-ru-wek',
  'දරුවන්': 'da-ru-wan',
  'පවුලේ': 'pa-wu-lay',
  'දෙමාපියන්': 'de-maa-pi-yan',

  /* the stages, as they are named on screen */
  'තොරතුරු': 'tho-ra-thu-ru',
  'සිහින': 'si-hi-na',
  'චිත්‍රපටය': 'chith-ra-pa-ta-ya',
  'චිත්‍රපටයක්': 'chith-ra-pa-ta-yak',
};

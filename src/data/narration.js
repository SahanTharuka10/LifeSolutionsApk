/* ============================================================
   NARRATION SCRIPT
   ------------------------------------------------------------
   Every spoken line in the film, with a stable id.

   Three fields per line:

     en      English, recorded as Ava Neural (see generate-voice.mjs)
     si      Sinhala, recorded as Thilini Neural from this text
     siSay   the same Sinhala written phonetically in Latin
             letters, for the live English engine on a machine
             that has no recording and no Sinhala voice.
             Hyphens mark syllable breaks: they stop the engine
             putting an English stress pattern on a Sinhala word,
             which is the single biggest thing that makes it
             sound wrong. Adjust the spelling here until a line
             sounds right — nothing else needs to change.

   Two rules the whole script follows:

     Short and spoken. These lines are heard once, out loud, by
     someone who is also looking at a screen. Sinhala is written
     the way it is spoken rather than the way it is written, and
     English stays to one plain idea per sentence.

     No names, totals or years inside the audio. Those change
     from client to client and could never be pre-recorded, so
     the caption and the figures on screen carry them. The one
     exception is the year headings, which come from a fixed set
     of ten and so are recordable.

   Drop mp3 files into public/voice/si/ (see
   tools/generate-voice.mjs) and they are used instead.
   ============================================================ */

export const LINES = {
  /* ---- opening ---- */
  open_1: {
    en: 'This is not a chart. This is your life, one year at a time.',
    si: 'මේක ප්‍රස්ථාරයක් නෙවෙයි. මේ ඔබේ ජීවිතේ, අවුරුද්දෙන් අවුරුද්ද.',
    siSay: 'May-ka pras-thaa-ra-yak ne-we-yi. May obay jee-vi-thay, awu-rud-den awu-rud-da.',
  },
  open_2: {
    en: 'Every single thing on this line, you pay for yourself.',
    si: 'මේ ලයින් එකේ තියෙන හැම දෙයක්ම, ඔබ තමයි ගෙවන්නේ.',
    siSay: 'May lain ekay thi-ye-na hama de-yak-ma, oba tha-ma-yi ge-wan-nay.',
  },

  /* ---- the year headings ---- */
  year_1: { en: 'At the end of the first year.', si: 'පළවෙනි අවුරුද්ද අන්තිමට.', siSay: 'Pal-we-ni awu-rud-da an-thi-ma-ta.' },
  year_2: { en: 'At the end of the second year.', si: 'දෙවෙනි අවුරුද්ද අන්තිමට.', siSay: 'De-we-ni awu-rud-da an-thi-ma-ta.' },
  year_3: { en: 'At the end of the third year.', si: 'තුන්වෙනි අවුරුද්ද අන්තිමට.', siSay: 'Thun-we-ni awu-rud-da an-thi-ma-ta.' },
  year_4: { en: 'At the end of the fourth year.', si: 'හතරවෙනි අවුරුද්ද අන්තිමට.', siSay: 'Ha-tha-ra-we-ni awu-rud-da an-thi-ma-ta.' },
  year_5: { en: 'At the end of the fifth year.', si: 'පස්වෙනි අවුරුද්ද අන්තිමට.', siSay: 'Pas-we-ni awu-rud-da an-thi-ma-ta.' },
  year_6: { en: 'At the end of the sixth year.', si: 'හයවෙනි අවුරුද්ද අන්තිමට.', siSay: 'Ha-ya-we-ni awu-rud-da an-thi-ma-ta.' },
  year_7: { en: 'At the end of the seventh year.', si: 'හත්වෙනි අවුරුද්ද අන්තිමට.', siSay: 'Hath-we-ni awu-rud-da an-thi-ma-ta.' },
  year_8: { en: 'At the end of the eighth year.', si: 'අටවෙනි අවුරුද්ද අන්තිමට.', siSay: 'Ata-we-ni awu-rud-da an-thi-ma-ta.' },
  year_9: { en: 'At the end of the ninth year.', si: 'නමවෙනි අවුරුද්ද අන්තිමට.', siSay: 'Nama-we-ni awu-rud-da an-thi-ma-ta.' },
  year_10: { en: 'At the end of the tenth year.', si: 'දහවෙනි අවුරුද්ද අන්තිමට.', siSay: 'Daha-we-ni awu-rud-da an-thi-ma-ta.' },

  /* said after a dream lands, while the total is on screen */
  progress: {
    en: 'You have come this far. It is real now.',
    si: 'ඔබ මෙච්චර දුර ඇවිත්. දැන් ඒක ඇත්තක්.',
    siSay: 'Oba mech-cha-ra dura a-with. Dan ayka ath-thak.',
  },

  /* ---- one per dream ---- */
  dream_higher_studies: {
    en: 'You went back and finished what you started.',
    si: 'ඔබ ආපහු ගිහින් පටන් ගත්ත දේ ඉවර කරා.',
    siSay: 'Oba aa-pa-hu gi-hin, patan gath-tha day iwara karaa.',
  },
  dream_house: {
    en: 'The keys are yours. Your name is on the deed.',
    si: 'යතුරු ඔබේ අතේ. ඔප්පුවේ තියෙන්නේ ඔබේ නම.',
    siSay: 'Ya-thu-ru obay athay. Op-pu-vay thi-yen-nay obay nama.',
  },
  dream_land: {
    en: 'A piece of land with your name on it.',
    si: 'ඔබේ නමින් ඉඩම් කෑල්ලක්.',
    siSay: 'Obay na-min i-dam kayl-lak.',
  },
  dream_vehicle: {
    en: 'No more waiting in the rain for a bus.',
    si: 'තව වැස්සේ බස් එකක් බලාගෙන ඉන්න ඕනේ නෑ.',
    siSay: 'Thawa was-say bas ekak ba-laa-gena in-na oh-nay naa.',
  },
  dream_wedding: {
    en: 'The day you were saving for from the start.',
    si: 'මුල ඉඳන් ඔබ සල්ලි එකතු කරපු දවස.',
    siSay: 'Mula in-dan oba sal-li eka-thu ka-ra-pu da-wa-sa.',
  },
  dream_child_education: {
    en: 'The university gate. The fees are already there.',
    si: 'විශ්වවිද්‍යාලේ ගේට්ටුව. සල්ලිත් ලෑස්තියි.',
    siSay: 'Vish-wa-vid-yaa-lay gayt-tu-wa. Sal-lith lays-thi-yi.',
  },
  dream_child_wedding: {
    en: 'You hand them over owing nothing to anyone.',
    si: 'කාටවත් ණයක් නැතුව ඔවුන්ව අත ඇරලා දෙනවා.',
    siSay: 'Kaa-ta-wath na-yak na-thu-wa, owun-wa atha a-ra-laa de-na-waa.',
  },
  dream_family_health: {
    en: 'Money kept aside for hospitals. Nobody has to borrow.',
    si: 'රෝහල් වලට කියලා වෙන් කරපු සල්ලි. කාටවත් ණය ගන්න වෙන්නේ නෑ.',
    siSay: 'Roh-hal wa-la-ta ki-ya-laa wen ka-ra-pu sal-li. Kaa-ta-wath naya gan-na wen-nay naa.',
  },
  dream_parents: {
    en: 'The ones who carried you, you carry now.',
    si: 'ඔබව උස්සගෙන ආපු අයව, දැන් ඔබ බලාගන්නවා.',
    siSay: 'Oba-wa us-sa-ge-na aa-pu aya-wa, dan oba ba-laa-gan-na-waa.',
  },
  dream_travel: {
    en: 'The trip you kept putting off is booked.',
    si: 'ඔබ කල් දාපු ගමන දැන් බුක් කරලා.',
    siSay: 'Oba kal daa-pu ga-ma-na dan book ka-ra-laa.',
  },
  dream_business: {
    en: 'Your own money in it. No interest to pay.',
    si: 'ඔබේම සල්ලි. පොලියක් ගෙවන්න ඕනේ නෑ.',
    siSay: 'Obay-ma sal-li. Po-li-yak ge-wan-na oh-nay naa.',
  },
  dream_debt_free: {
    en: 'The first month nothing is taken off.',
    si: 'මුකුත් කැපෙන්නේ නැති පළවෙනි මාසේ.',
    siSay: 'Mu-kuth ka-pen-nay na-thi pal-we-ni maa-say.',
  },
  dream_retirement: {
    en: 'Work becomes a choice, not a must.',
    si: 'රස්සාව අනිවාර්ය නෙවෙයි, කැමැත්තක් වෙනවා.',
    siSay: 'Ras-saa-wa a-ni-waar-ya ne-we-yi, ka-mat-thak we-na-waa.',
  },

  /* ---- everything reached ---- */
  achieved_1: {
    en: 'That is what you built. Not one promise broken.',
    si: 'ඔබ හැදුවේ ඕකයි. එකදු පොරොන්දුවක්වත් කැඩුණේ නෑ.',
    siSay: 'Oba ha-du-way oh-ka-yi. Eka-du po-ron-du-wak-wath ka-du-nay naa.',
  },
  achieved_2: {
    en: 'Look at them. Remember this picture.',
    si: 'ඔවුන් දිහා බලන්න. මේ පින්තූරේ මතක තියාගන්න.',
    siSay: 'Owun di-haa ba-lan-na. May pin-thoo-ray ma-tha-ka thi-yaa-gan-na.',
  },

  /* ---- the accident ---- */
  accident_1: {
    en: 'Then comes a morning like any other morning.',
    si: 'ඊට පස්සේ, හැම දවසක්ම වගේ උදෑසනක් එනවා.',
    siSay: 'Ee-ta pas-say, hama da-wa-sak-ma wa-gay u-daa-sa-nak e-na-waa.',
  },
  accident_2: {
    en: 'Four seconds. That is all it takes.',
    si: 'තත්පර හතරයි. යන්නේ ඒ විතරයි.',
    siSay: 'Thath-pa-ra ha-tha-ra-yi. Yan-nay ay wi-tha-ra-yi.',
  },

  /* ---- the hospital ---- */
  hospital_1: {
    en: 'He is alive. But he cannot work for a long time.',
    si: 'එයා ජීවතුන් අතර. හැබැයි ගොඩක් කාලෙකට වැඩ කරන්න බෑ.',
    siSay: 'Ayaa jee-wa-thun atha-ra. Haa-ba-yi go-dak kaa-le-ka-ta wada ka-ran-na baa.',
  },
  hospital_2: {
    en: 'The salary stops. The bills do not.',
    si: 'පඩිය නවතිනවා. බිල් නවතින්නේ නෑ.',
    siSay: 'Pa-di-ya na-wa-thi-na-waa. Bil na-wa-thin-nay naa.',
  },
  hospital_3: {
    en: 'Outside, the family starts counting the money.',
    si: 'පිටත, පවුල සල්ලි ගණන් බලන්න පටන් ගන්නවා.',
    siSay: 'Pi-ta-tha, pa-wu-la sal-li ga-nan ba-lan-na patan gan-na-waa.',
  },

  /* ---- the reversal ---- */
  reverse_1: {
    en: 'The savings go first.',
    si: 'මුලින්ම ඉතිරි කරපු සල්ලි යනවා.',
    siSay: 'Mu-lin-ma i-thi-ri ka-ra-pu sal-li ya-na-waa.',
  },
  reverse_2: {
    en: 'Then the dreams. One by one.',
    si: 'ඊට පස්සේ සිහින. එකින් එක.',
    siSay: 'Ee-ta pas-say si-hi-na. Ekin eka.',
  },

  /* ---- closing ---- */
  zero_1: {
    en: 'Back to zero. The dreams were not too big. There was just nothing behind them.',
    si: 'ආපහු බින්දුවට. සිහින ලොකු වැඩි නෙවෙයි. ඒවට පිටිපස්සෙන් මුකුත් තිබුණේ නෑ.',
    siSay: 'Aa-pa-hu bin-du-wa-ta. Si-hi-na loku wadi ne-we-yi. Ay-wa-ta pi-ti-pas-sen mu-kuth thi-bu-nay naa.',
  },
};

export const lineText = (id, lang) => LINES[id]?.[lang === 'SI' || lang === 'si' ? 'si' : 'en'] || null;

/** What the English engine should read when speaking a Sinhala line. */
export const linePhonetic = (id) => LINES[id]?.siSay || null;

export const lineIds = () => Object.keys(LINES);

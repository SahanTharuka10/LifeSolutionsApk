import React, { useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Printer, UserPlus, ShieldCheck, Quote, ArrowLeft, Check, Sparkles } from 'lucide-react';
import { selectStory } from '../data/stories';
import { selectedDreams, dreamTotal } from '../data/dreams';
import { byId, estimatePremium, suggestedCover } from '../data/packages';
import { visibleQuestions } from '../data/questions';
import { t, num, money } from '../utils/format';
import { speakDynamic, stopVoiceover } from '../utils/voiceover';
import { sfxClick, sfxHover, sfxPageTransition } from '../utils/audio';

function Fact({ label, value, lang }) {
  return (
    <div style={{ padding: '12px 14px', background: 'var(--line-2)', borderRadius: 12 }}>
      <div className={lang === 'SI' ? 'si' : ''} style={{ fontSize: '.72rem', fontWeight: 600, color: 'var(--ink-3)', marginBottom: 2 }}>{label}</div>
      <div className={lang === 'SI' ? 'si' : ''} style={{ fontWeight: 650, fontSize: '.92rem', color: 'var(--ink)' }}>{value || '—'}</div>
    </div>
  );
}

function StatTile({ stat, lang }) {
  const tones = {
    primary: { bg: 'var(--primary-soft)', fg: 'var(--primary-dark)' },
    danger: { bg: 'var(--danger-soft)', fg: 'var(--danger)' },
    success: { bg: 'var(--success-soft)', fg: 'var(--success)' },
  };
  const c = tones[stat.tone] || tones.primary;
  return (
    <div style={{ background: c.bg, borderRadius: 16, padding: '18px 20px' }}>
      <div style={{ fontSize: '1.45rem', fontWeight: 800, color: c.fg, fontFamily: 'var(--font-display)', letterSpacing: '-.02em' }}>
        {stat.value}
      </div>
      <div className={lang === 'SI' ? 'si' : ''} style={{ fontSize: '.78rem', color: 'var(--ink-2)', marginTop: 3, lineHeight: 1.4 }}>
        {t(stat.label, lang)}
      </div>
    </div>
  );
}

/* ============================================================
   THE REPORT, DERIVED ONCE
   ------------------------------------------------------------
   Everything the page shows is a pure function of the stored
   record and the language, including the script Jeni reads. It
   lives outside the component so the spoken lines keep a stable
   identity: an unrelated re-render must never restart her.
   ============================================================ */
function buildReport(record, lang) {
  const si = lang === 'SI';
  const a = record.answers;
  const { story, context: c } = selectStory(a);

  const plan = (() => { try { return JSON.parse(localStorage.getItem('ls_dream_plan') || 'null'); } catch { return null; } })();
  const dreams = selectedDreams(plan);
  const dTotal = dreamTotal(plan);
  const headlineCover = Math.max(c.cover, Math.round(dTotal / 100000) * 100000);
  const headlinePremium = estimatePremium('life_shield', c.age, headlineCover);
  const paragraphs = story.body[si ? 'si' : 'en'](c);
  const stats = story.stats(c, si ? 'si' : 'en');
  const recommended = story.packages.map((id) => byId(id)).filter(Boolean);
  const date = new Date(record.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

  const facts = visibleQuestions(a)
    .filter((q) => q.id !== 'fullName')
    .map((q) => {
      let value = a[q.id];
      if (q.type === 'choice') value = t(q.options.find((o) => o.value === a[q.id]) || {}, lang);
      else if (q.type === 'childAges') value = (a.children || []).map((k) => `${k.name || '—'} (${k.age})`).join(', ');
      else if (q.id === 'monthlyIncome') value = money(a[q.id]);
      else if (q.id === 'age') value = `${a[q.id]} ${si ? 'අවුරුදු' : 'years'}`;
      return { label: t(q.label, lang), value };
    });

  const coverHeading = si ? 'ඔබට ගැලපෙන ආවරණය' : 'The cover that fits this situation';
  const dreamsHeading = si ? 'ආරක්ෂා කළ යුතු සිහින' : 'The dreams this has to carry';

  /* What she reads aloud, in the order the page presents it. */
  const script = [
    t(story.title, lang),
    ...paragraphs,
    `${coverHeading}.`,
    ...recommended.map((p) => `${t(p.name, lang)}. ${t(p.tagline, lang)}`),
    ...(dreams.length > 0
      ? [`${dreamsHeading}.`, ...dreams.map((d) => `${t(d.name, lang)}. ${d.year}.`)]
      : []),
  ];

  return {
    story, c, plan, dreams, dTotal, headlineCover, headlinePremium,
    paragraphs, stats, recommended, date, facts, coverHeading, dreamsHeading, script,
  };
}

/* The record is read here, so the page can say "nothing yet" without
   the report's own hooks ever being mounted conditionally. */
const SummaryReport = ({ lang }) => {
  const navigate = useNavigate();
  const si = lang === 'SI';

  const record = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('ls_active_client') || 'null'); } catch { return null; }
  }, []);

  if (!record?.answers?.fullName) {
    return (
      <div className="card card-pad" style={{ maxWidth: 520, margin: '80px auto', textAlign: 'center' }}>
        <h3>{si ? 'තවම දත්ත නැත' : 'Nothing to show yet'}</h3>
        <p className="muted" style={{ margin: '10px 0 22px' }}>
          {si ? 'මුලින්ම සේවාදායකයෙකුගේ ප්‍රශ්නාවලිය සම්පූර්ණ කරන්න.' : 'Complete a client intake first.'}
        </p>
        <button className="btn btn-primary" onClick={() => navigate('/survey')}>
          {si ? 'ප්‍රශ්නාවලියට යන්න' : 'Go to the intake form'}
        </button>
      </div>
    );
  }

  return <Report record={record} lang={lang} />;
};

function Report({ record, lang }) {
  const navigate = useNavigate();
  const si = lang === 'SI';

  const {
    story, c, plan, dreams, dTotal, headlineCover, headlinePremium,
    paragraphs, stats, recommended, date, facts, coverHeading, dreamsHeading, script,
  } = useMemo(() => buildReport(record, lang), [record, lang]);

  /* She reads the page from the top, and stops the moment it is left. */
  useEffect(() => {
    stopVoiceover();
    script.forEach((line) => speakDynamic(line, lang));
    return () => stopVoiceover();
  }, [script, lang]);

  return (
    <div style={{ maxWidth: 980, margin: '0 auto', paddingBottom: 80 }}>
      {/* toolbar */}
      <div className="row no-print" style={{ justifyContent: 'space-between', marginBottom: 20 }}>
        <button className="btn btn-ghost" onMouseEnter={sfxHover} onClick={() => { sfxClick(); sfxPageTransition(); navigate('/survey'); }} style={{ padding: '9px 14px', fontSize: '.85rem' }}>
          <ArrowLeft size={16} /> {si ? 'ආපසු' : 'Back to form'}
        </button>
        <div className="row gap-8">
          <button className="btn btn-ghost" onMouseEnter={sfxHover} onClick={() => { sfxClick(); window.print(); }} style={{ padding: '9px 14px', fontSize: '.85rem' }}>
            <Printer size={16} /> {si ? 'මුද්‍රණය / PDF' : 'Print / PDF'}
          </button>
          <button
            className="btn btn-primary"
            onMouseEnter={sfxHover}
            style={{ padding: '9px 16px', fontSize: '.85rem' }}
            onClick={() => { sfxClick(); localStorage.removeItem('ls_survey_draft'); navigate('/survey'); window.location.reload(); }}
          >
            <UserPlus size={16} /> {si ? 'නව සේවාදායකයෙක්' : 'New client'}
          </button>
        </div>
      </div>

      {/* letterhead */}
      <motion.div
        className="card" style={{ padding: '30px 34px', marginBottom: 16 }}
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
      >
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div className="section-label">{si ? 'පෞද්ගලික මූල්‍ය සාරාංශය' : 'Personal Protection Summary'}</div>
            <h1 style={{ marginTop: 6, fontSize: '2.1rem' }}>{c.fullName}</h1>
            <p className="muted" style={{ marginTop: 4, fontSize: '.9rem' }}>
              {si ? 'සකස් කළ දිනය' : 'Prepared'} {date} · {si ? 'උපදේශක' : 'Advisor'}: {record.advisor}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="section-label">{si ? 'යෝජිත ආවරණය' : 'Suggested cover'}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '-.02em' }}>
              {money(headlineCover)}
            </div>
            <div className="muted" style={{ fontSize: '.82rem' }}>
              {si ? `මාසිකව රු. ${num(headlinePremium)} සිට` : `from LKR ${num(headlinePremium)} / month`}
            </div>
          </div>
        </div>
      </motion.div>

      {/* the story */}
      <motion.div
        initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45, delay: 0.1 }}
        className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: 16 }}
      >
        <div style={{ background: 'linear-gradient(135deg,var(--navy-900),var(--navy-700))', padding: '30px 34px', color: '#fff' }}>
          <Quote size={26} style={{ opacity: .35, marginBottom: 8 }} />
          <h2 className={si ? 'si' : ''} style={{ color: '#fff', fontSize: '1.72rem', lineHeight: 1.3, maxWidth: 640 }}>
            {t(story.title, lang)}
          </h2>
        </div>

        <div style={{ padding: '30px 34px' }}>
          {paragraphs.map((p, i) => (
            <p
              key={i}
              className={si ? 'si' : ''}
              style={{
                fontSize: i === 0 ? '1.16rem' : '1rem',
                fontWeight: i === 0 ? 600 : 400,
                color: i === 0 ? 'var(--ink)' : 'var(--ink-2)',
                lineHeight: si ? 1.95 : 1.75,
                marginBottom: 16,
                maxWidth: 720,
              }}
            >
              {p}
            </p>
          ))}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 12, marginTop: 26 }}>
            {stats.map((s, i) => <StatTile key={i} stat={s} lang={lang} />)}
          </div>
        </div>
      </motion.div>

      {/* recommended packages */}
      <motion.div
        className="card" style={{ padding: '30px 34px', marginBottom: 16 }}
        initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45, delay: 0.2 }}
      >
        <div className="section-label" style={{ marginBottom: 4 }}>{si ? 'නිර්දේශිත සැලසුම්' : 'Recommended for you'}</div>
        <h2 className={si ? 'si' : ''} style={{ marginBottom: 22 }}>
          {coverHeading}
        </h2>

        <div style={{ display: 'grid', gap: 14 }}>
          {recommended.map((p, idx) => {
            const cover = suggestedCover(p.id, c.income);
            const premium = estimatePremium(p.id, c.age, cover);
            const primary = idx === 0;
            return (
              <motion.div
                key={p.id}
                whileHover={{ scale: 1.008 }}
                transition={{ duration: 0.18 }}
                style={{
                  border: `1.5px solid ${primary ? 'var(--primary)' : 'var(--line)'}`,
                  background: primary ? 'var(--primary-soft)' : 'var(--surface)',
                  borderRadius: 18, padding: '22px 24px',
                }}
              >
                <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <div className="row gap-8" style={{ marginBottom: 3 }}>
                      <ShieldCheck size={18} color="var(--primary)" />
                      <h3 className={si ? 'si' : ''} style={{ fontSize: '1.12rem' }}>{t(p.name, lang)}</h3>
                      {primary && (
                        <span style={{ fontSize: '.64rem', fontWeight: 800, letterSpacing: '.08em', background: 'var(--primary)', color: '#fff', padding: '3px 8px', borderRadius: 99, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Sparkles size={11} /> {si ? 'ප්‍රධාන' : 'BEST FIT'}
                        </span>
                      )}
                    </div>
                    <p className={si ? 'si muted' : 'muted'} style={{ fontSize: '.88rem' }}>{t(p.tagline, lang)}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 800, color: 'var(--ink)' }}>{money(cover)}</div>
                    <div className="muted" style={{ fontSize: '.8rem' }}>{si ? `මාසිකව රු. ${num(premium)}` : `LKR ${num(premium)} / month`}</div>
                  </div>
                </div>

                <ul style={{ listStyle: 'none', display: 'grid', gap: 8, marginTop: 16 }}>
                  {t(p.benefits, lang).map((b, i) => (
                    <li key={i} className={si ? 'si' : ''} style={{ display: 'flex', gap: 10, fontSize: '.9rem', color: 'var(--ink-2)' }}>
                      <Check size={16} color="var(--success)" style={{ flexShrink: 0, marginTop: 3 }} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* dreams */}
      {dreams.length > 0 && (
        <motion.div
          className="card" style={{ padding: '30px 34px', marginBottom: 16 }}
          initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45, delay: 0.3 }}
        >
          <div className="section-label" style={{ marginBottom: 4 }}>{dreamsHeading}</div>
          <h2 className={si ? 'si' : ''} style={{ marginBottom: 20 }}>
            {si ? `වසර ${plan?.horizon || 10}ක් තුළ ${money(dTotal)}` : `${money(dTotal)} over ${plan?.horizon || 10} years`}
          </h2>
          <div style={{ display: 'grid', gap: 8 }}>
            {dreams.map((d) => (
              <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '11px 14px', background: 'var(--line-2)', borderRadius: 12 }}>
                <span style={{ width: 8, height: 34, borderRadius: 99, background: d.color, flexShrink: 0 }} />
                <span className={si ? 'si' : ''} style={{ flex: 1, fontWeight: 600 }}>{t(d.name, lang)}</span>
                <span className="muted" style={{ fontWeight: 650, fontSize: '.85rem' }}>{d.year}</span>
                <span style={{ fontWeight: 750, fontFamily: 'var(--font-display)', minWidth: 128, textAlign: 'right' }}>{money(d.amount)}</span>
              </div>
            ))}
          </div>
          <p className={si ? 'si muted' : 'muted'} style={{ fontSize: '.85rem', marginTop: 16 }}>
            {si
              ? 'ඔබ නොසිටියද මේ සෑම එකක්ම දිගටම ඉටු විය හැක්කේ, ඒවා ආවරණය කරන රක්ෂණයක් තිබේ නම් පමණි.'
              : 'Every one of these survives your absence only if the cover behind it is at least as big as the dream.'}
          </p>
        </motion.div>
      )}

      {/* what the client told us */}
      <motion.div
        className="card" style={{ padding: '30px 34px', marginBottom: 16 }}
        initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45, delay: 0.4 }}
      >
        <div className="section-label" style={{ marginBottom: 14 }}>{si ? 'ඔබ ලබා දුන් තොරතුරු' : 'What you told us'}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 10 }}>
          {facts.map((f, i) => <Fact key={i} label={f.label} value={f.value} lang={lang} />)}
        </div>
      </motion.div>

      <p className="muted" style={{ fontSize: '.76rem', textAlign: 'center', maxWidth: 720, margin: '0 auto', lineHeight: 1.6 }}>
        {si
          ? 'මෙහි දැක්වෙන ආවරණ මුදල් හා වාරික ඇස්තමේන්තුගත උදාහරණ පමණි. නිල මිල ගණන් සඳහා රක්ෂණ සමාගමේ යෝජනා පත්‍රය බලන්න. වෛද්‍ය හා මූල්‍ය වියදම් අගයන් සාමාන්‍ය දළ අගයන් වේ.'
          : 'Cover amounts and premiums shown here are illustrative estimates for discussion. Final figures come from the insurer’s official proposal. Treatment and cost references are general market averages.'}
      </p>
    </div>
  );
}

export default SummaryReport;

import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, NavLink, useLocation } from 'react-router-dom';
import { LogOut, ShieldCheck, Volume2, VolumeX, Check, Sliders, Mic } from 'lucide-react';

import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import Survey from './components/Survey';
import DreamPlan from './components/DreamPlan';
import DreamJourney from './components/DreamJourney';
import SummaryReport from './components/SummaryReport';
import ProblemBoard from './components/ProblemBoard';
import SoundVoiceStudio from './components/SoundVoiceStudio';
import VoiceCaptionOverlay from './components/VoiceCaptionOverlay';
import VideoIntro from './components/VideoIntro';
import { setMuted, stopMusic, sfxClick, sfxHover, sfxPageTransition } from './utils/audio';

const ADMIN_USER = 'sahantharu2003';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.querySelector('.app-main')?.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

const STEPS = [
  { to: '/survey',  en: 'Details', si: 'තොරතුරු' },
  { to: '/dreams',  en: 'Dreams',  si: 'සිහින' },
  { to: '/journey', en: 'Film',    si: 'චිත්‍රපටය' },
  { to: '/report',  en: 'Plan',    si: 'සැලසුම' },
];

function Stepper({ si }) {
  const { pathname } = useLocation();
  const current = Math.max(0, STEPS.findIndex((s) => s.to === pathname));
  return (
    <nav className="stepper">
      {STEPS.map((s, i) => {
        const state = i < current ? 'done' : i === current ? 'now' : 'next';
        return (
          <React.Fragment key={s.to}>
            {i > 0 && <span className={`step-link ${i <= current ? 'on' : ''}`} />}
            <NavLink
              to={s.to}
              className={`step ${state}`}
              onMouseEnter={sfxHover}
              onClick={() => { sfxClick(); sfxPageTransition(); }}
            >
              <span className="step-dot">{state === 'done' ? <Check size={12} strokeWidth={3.5} /> : i + 1}</span>
              <span className={si ? 'si step-label' : 'step-label'}>{si ? s.si : s.en}</span>
            </NavLink>
          </React.Fragment>
        );
      })}
    </nav>
  );
}

function Chrome({ onBare }) {
  const { pathname } = useLocation();
  useEffect(() => { onBare(pathname === '/intro'); }, [pathname, onBare]);
  return null;
}

function MusicGuard({ onRoute }) {
  const { pathname } = useLocation();
  useEffect(() => { onRoute(pathname); }, [pathname, onRoute]);
  return null;
}

const App = () => {
  const [user, setUser] = useState(null);
  const [lang, setLang] = useState('EN');
  const [soundOn, setSoundOn] = useState(true);
  const [bare, setBare] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const isAdmin = user?.username === ADMIN_USER;

  useEffect(() => {
    try {
      const saved = localStorage.getItem('life_solution_user');
      if (saved) setUser(JSON.parse(saved));
    } catch { /* corrupt entry */ }
    const savedLang = localStorage.getItem('life_solution_lang');
    if (savedLang) setLang(savedLang);
    const savedSound = localStorage.getItem('life_solution_sound');
    if (savedSound === 'off') { setSoundOn(false); setMuted(true); }
    setAuthReady(true);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('life_solution_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    sfxClick();
    stopMusic(0.3);
    setUser(null);
    localStorage.removeItem('life_solution_user');
  };

  const toggleLang = (val) => {
    sfxClick();
    setLang(val);
    localStorage.setItem('life_solution_lang', val);
  };

  const toggleSound = () => {
    sfxClick();
    const next = !soundOn;
    setSoundOn(next);
    setMuted(!next);
    localStorage.setItem('life_solution_sound', next ? 'on' : 'off');
    if (!next) stopMusic(0.3);
  };

  const openStudio = () => {
    sfxClick();
    setStudioOpen(true);
  };

  const handleRoute = React.useCallback((pathname) => {
    // The film is the only screen scored. Everywhere else the client is
    // being spoken to, and a bed under Jeni's voice only muddies it.
    if (pathname !== '/journey') stopMusic(0.6);
  }, []);

  const si = lang === 'SI';

  if (!authReady) return <div className="app-shell" />;

  return (
    <Router>
      <div className="app-shell">
        {user && !bare && (
          <header className="topbar no-print">
            <div className="brand">
              <div className="brand-mark"><ShieldCheck size={19} /></div>
              <div>
                Life Solution
                <span className="brand-sub">Advisor Console</span>
              </div>
            </div>

            <Stepper si={si} />
            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                style={{ marginLeft: 8 }}
                onMouseEnter={sfxHover}
                onClick={sfxClick}
              >
                {si ? 'පරිපාලක' : 'Admin'}
              </NavLink>
            )}

            <div className="row gap-12">
              {/* Studio Button */}
              <button
                className="studio-trigger-btn"
                onClick={openStudio}
                onMouseEnter={sfxHover}
                title="Open Sound & Voice Studio"
              >
                <Sliders size={15} />
                <span>{si ? 'ශ්‍රව්‍ය මැදිරිය' : 'Sound Studio'}</span>
              </button>

              <button
                className="journey-icon-btn"
                onMouseEnter={sfxHover}
                onClick={toggleSound}
                title={soundOn ? 'Sound on' : 'Sound off'}
              >
                {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
              <div className="lang-switch">
                <button className={si ? 'on' : ''} onMouseEnter={sfxHover} onClick={() => toggleLang('SI')}>සිංහල</button>
                <button className={!si ? 'on' : ''} onMouseEnter={sfxHover} onClick={() => toggleLang('EN')}>ENG</button>
              </div>
              <button className="btn btn-ghost" onMouseEnter={sfxHover} onClick={handleLogout} style={{ padding: '8px 13px', fontSize: '.82rem' }}>
                <LogOut size={15} /> {si ? 'ඉවත් වන්න' : 'Sign out'}
              </button>
            </div>
          </header>
        )}

        <main className="app-main">
          <ScrollToTop />
          <MusicGuard onRoute={handleRoute} />
          <Chrome onBare={setBare} />
          <Routes>
            <Route path="/login" element={user ? <Navigate to={sessionStorage.getItem('ls_intro_watched') === 'true' ? '/survey' : '/intro'} replace /> : <Login onLogin={handleLogin} lang={lang} toggleLang={toggleLang} />} />
            <Route path="/intro" element={user ? <VideoIntro lang={lang} /> : <Navigate to="/login" replace />} />
            <Route path="/survey" element={user ? <Survey lang={lang} advisor={user.username} /> : <Navigate to="/login" replace />} />
            <Route path="/dreams" element={user ? <DreamPlan lang={lang} /> : <Navigate to="/login" replace />} />
            <Route path="/journey" element={user ? <DreamJourney lang={lang} /> : <Navigate to="/login" replace />} />
            <Route path="/report" element={user ? <SummaryReport lang={lang} /> : <Navigate to="/login" replace />} />
            <Route path="/problems" element={user ? <ProblemBoard lang={lang} /> : <Navigate to="/login" replace />} />
            <Route path="/admin" element={isAdmin ? <AdminDashboard /> : <Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to={user ? (sessionStorage.getItem('ls_intro_watched') === 'true' ? '/survey' : '/intro') : '/login'} replace />} />
          </Routes>
        </main>

        {/* Global Floating Voice Subtitle Caption Bar */}
        <VoiceCaptionOverlay lang={lang} />

        {/* Studio Modal */}
        <SoundVoiceStudio
          isOpen={studioOpen}
          onClose={() => setStudioOpen(false)}
          lang={lang}
        />
      </div>
    </Router>
  );
};

export default App;

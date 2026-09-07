import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, NavLink, useLocation } from 'react-router-dom';
import { LogOut, ShieldCheck, Volume2, VolumeX, Check } from 'lucide-react';

import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import Survey from './components/Survey';
import Welcome from './components/Welcome';
import ChatIntake from './components/ChatIntake';
import DreamPlan from './components/DreamPlan';
import DreamJourney from './components/DreamJourney';
import SummaryReport from './components/SummaryReport';
import ProblemBoard from './components/ProblemBoard';
import { setMuted, stopMusic } from './utils/audio';

const ADMIN_USER = 'sahantharu2003';

/** Each page starts at the top — the content area scrolls, not the window. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.querySelector('.app-main')?.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

const STEPS = [
  { to: '/chat',    en: 'Details', si: 'තොරතුරු' },
  { to: '/dreams',  en: 'Dreams',  si: 'සිහින' },
  { to: '/journey', en: 'Film',    si: 'චිත්‍රපටය' },
  { to: '/report',  en: 'Plan',    si: 'සැලසුම' },
];

/** The four stages of a client session, as a stepper. */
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
            <NavLink to={s.to} className={`step ${state}`}>
              <span className="step-dot">{state === 'done' ? <Check size={12} strokeWidth={3.5} /> : i + 1}</span>
              <span className={si ? 'si step-label' : 'step-label'}>{si ? s.si : s.en}</span>
            </NavLink>
          </React.Fragment>
        );
      })}
    </nav>
  );
}

/** The welcome scene is full-bleed: no header over the picture. */
function Chrome({ onBare }) {
  const { pathname } = useLocation();
  useEffect(() => { onBare(pathname === '/welcome'); }, [pathname, onBare]);
  return null;
}

/** The journey runs its own soundtrack, so the shell music stays off there. */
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
  // Until the saved session has been read, the route guards must not
  // run — otherwise a reload bounces the advisor back to /login and
  // loses whichever stage they were on.
  const [authReady, setAuthReady] = useState(false);
  const isAdmin = user?.username === ADMIN_USER;

  useEffect(() => {
    try {
      const saved = localStorage.getItem('life_solution_user');
      if (saved) setUser(JSON.parse(saved));
    } catch { /* corrupt entry — start signed out */ }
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
    stopMusic(0.3);
    setUser(null);
    localStorage.removeItem('life_solution_user');
  };

  const toggleLang = (val) => {
    setLang(val);
    localStorage.setItem('life_solution_lang', val);
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setMuted(!next);
    localStorage.setItem('life_solution_sound', next ? 'on' : 'off');
    if (!next) stopMusic(0.3);
  };

  // Leaving the journey should not leave its soundtrack running.
  const handleRoute = React.useCallback((pathname) => {
    if (!['/journey', '/dreams', '/welcome', '/chat'].includes(pathname)) stopMusic(0.6);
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
              <NavLink to="/admin" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} style={{ marginLeft: 8 }}>
                {si ? 'පරිපාලක' : 'Admin'}
              </NavLink>
            )}

            <div className="row gap-12">
              <button
                className="journey-icon-btn"
                onClick={toggleSound}
                title={soundOn ? 'Sound on' : 'Sound off'}
              >
                {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
              <div className="lang-switch">
                <button className={si ? 'on' : ''} onClick={() => toggleLang('SI')}>සිංහල</button>
                <button className={!si ? 'on' : ''} onClick={() => toggleLang('EN')}>ENG</button>
              </div>
              <button className="btn btn-ghost" onClick={handleLogout} style={{ padding: '8px 13px', fontSize: '.82rem' }}>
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
            <Route path="/login" element={user ? <Navigate to="/welcome" replace /> : <Login onLogin={handleLogin} lang={lang} toggleLang={toggleLang} />} />
            <Route path="/welcome" element={user ? <Welcome lang={lang} soundOn={soundOn} /> : <Navigate to="/login" replace />} />
            <Route path="/chat" element={user ? <ChatIntake lang={lang} advisor={user.username} soundOn={soundOn} /> : <Navigate to="/login" replace />} />
            <Route path="/survey" element={user ? <Survey lang={lang} advisor={user.username} soundOn={soundOn} /> : <Navigate to="/login" replace />} />
            <Route path="/dreams" element={user ? <DreamPlan lang={lang} soundOn={soundOn} /> : <Navigate to="/login" replace />} />
            <Route path="/journey" element={user ? <DreamJourney lang={lang} /> : <Navigate to="/login" replace />} />
            <Route path="/report" element={user ? <SummaryReport lang={lang} /> : <Navigate to="/login" replace />} />
            <Route path="/problems" element={user ? <ProblemBoard lang={lang} /> : <Navigate to="/login" replace />} />
            <Route path="/admin" element={isAdmin ? <AdminDashboard /> : <Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to={user ? '/welcome' : '/login'} replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;

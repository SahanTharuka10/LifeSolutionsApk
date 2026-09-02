import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Lock, LogIn, ShieldCheck, Eye, EyeOff } from 'lucide-react';

const ADMIN = { username: 'sahantharu2003', password: 'STharu123#' };

const Login = ({ onLogin, lang, toggleLang }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const si = lang === 'SI';

  const t = {
    title: si ? 'උපදේශක ප්‍රවේශය' : 'Advisor Sign In',
    subtitle: si ? 'ඉදිරියට යාමට ඔබගේ ගිණුම් තොරතුරු ඇතුළත් කරන්න.' : 'Sign in to start a client session.',
    userLabel: si ? 'පරිශීලක නාමය' : 'Username',
    passLabel: si ? 'මුරපදය' : 'Password',
    btn: si ? 'ප්‍රවේශ වන්න' : 'Sign in',
    err: si ? 'පරිශීලක නාමය හෝ මුරපදය වැරදියි' : 'Incorrect username or password',
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Trimmed so a stray space pasted into a field is not treated as a wrong password.
    const u = username.trim();
    const p = password.trim();

    let stored = [];
    try { stored = JSON.parse(localStorage.getItem('life_solution_accounts') || '[]'); } catch { stored = []; }

    const match = [...stored, ADMIN].find((acc) => acc.username === u && acc.password === p);
    if (match) {
      setError('');
      onLogin({ username: match.username });
    } else {
      setError(t.err);
    }
  };

  return (
    <div style={{ minHeight: '80vh', display: 'grid', placeItems: 'center', padding: 20 }}>
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: .4, ease: [0.22, 1, 0.36, 1] }}
        style={{ width: '100%', maxWidth: 420 }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 22 }}>
          <div className="lang-switch">
            <button className={si ? 'on' : ''} onClick={() => toggleLang('SI')}>සිංහල</button>
            <button className={!si ? 'on' : ''} onClick={() => toggleLang('EN')}>ENG</button>
          </div>
        </div>

        <div className="card" style={{ padding: '38px 34px' }}>
          <div style={{ textAlign: 'center', marginBottom: 30 }}>
            <div style={{
              width: 54, height: 54, borderRadius: 16, margin: '0 auto 16px',
              background: 'linear-gradient(135deg,var(--primary),var(--navy-700))',
              display: 'grid', placeItems: 'center', color: '#fff',
              boxShadow: '0 8px 20px rgba(11,95,255,.28)',
            }}>
              <ShieldCheck size={26} />
            </div>
            <h2 className={si ? 'si' : ''} style={{ fontSize: '1.5rem' }}>{t.title}</h2>
            <p className={si ? 'si muted' : 'muted'} style={{ fontSize: '.9rem', marginTop: 5 }}>{t.subtitle}</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 18 }}>
              <label className="field-label">{t.userLabel}</label>
              <div style={{ position: 'relative' }}>
                <User size={17} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-3)' }} />
                <input
                  className="input"
                  style={{ paddingLeft: 42 }}
                  autoFocus
                  autoComplete="username"
                  placeholder={t.userLabel}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label className="field-label">{t.passLabel}</label>
              <div style={{ position: 'relative' }}>
                <Lock size={17} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-3)' }} />
                <input
                  className="input"
                  style={{ paddingLeft: 42, paddingRight: 46 }}
                  type={show ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder={t.passLabel}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-3)', padding: 4,
                  }}
                >
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <div style={{
                background: 'var(--danger-soft)', color: 'var(--danger)', padding: '10px 13px',
                borderRadius: 10, fontSize: '.85rem', marginBottom: 16, fontWeight: 550,
              }} className={si ? 'si' : ''}>
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              <LogIn size={18} /> {t.btn}
            </button>
          </form>
        </div>

        <p className="muted" style={{ textAlign: 'center', fontSize: '.75rem', marginTop: 18 }}>
          Life Solution · {si ? 'උපදේශක මෘදුකාංගය' : 'Advisor Console'}
        </p>
      </motion.div>
    </div>
  );
};

export default Login;

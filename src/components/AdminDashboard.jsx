import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Trash2, Users, Shield, Plus, X } from 'lucide-react';

const AdminDashboard = () => {
  const [accounts, setAccounts] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('life_solution_accounts') || '[]');
    setAccounts(saved);
  }, []);

  const handleAddAccount = (e) => {
    e.preventDefault();
    if (!newUsername || !newPassword) return;

    const updated = [...accounts, { username: newUsername, password: newPassword }];
    setAccounts(updated);
    localStorage.setItem('life_solution_accounts', JSON.stringify(updated));
    setNewUsername('');
    setNewPassword('');
    setIsAdding(false);
  };

  const handleDelete = (username) => {
    const updated = accounts.filter(u => u.username !== username);
    setAccounts(updated);
    localStorage.setItem('life_solution_accounts', JSON.stringify(updated));
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <header style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--primary)' }}>Admin Central</h1>
          <p style={{ color: 'var(--text-light)', marginTop: '0.5rem' }}>Manage system access and specialized accounts.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsAdding(true)}>
          <Plus size={20} /> Add New User
        </button>
      </header>

      <div className="glass-card" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ padding: '1rem 1.5rem', borderRadius: '16px', background: 'var(--secondary)', flex: 1 }}>
            <div style={{ color: 'var(--primary)', marginBottom: '0.3rem' }}><Users size={20} /></div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{accounts.length + 1}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Total Active Users</div>
          </div>
          <div style={{ padding: '1rem 1.5rem', borderRadius: '16px', background: 'var(--text-dark)', color: 'white', flex: 1 }}>
            <div style={{ color: 'var(--primary)', marginBottom: '0.3rem' }}><Shield size={20} /></div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>1</div>
            <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>Super Admin</div>
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <th style={{ textAlign: 'left', padding: '1rem 0', color: 'var(--text-light)', fontSize: '0.85rem' }}>USERNAME</th>
              <th style={{ textAlign: 'left', padding: '1rem 0', color: 'var(--text-light)', fontSize: '0.85rem' }}>PASSWORD</th>
              <th style={{ textAlign: 'right', padding: '1rem 0', color: 'var(--text-light)', fontSize: '0.85rem' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              <td style={{ padding: '1.2rem 0', fontWeight: 600 }}>sahantharu2003</td>
              <td style={{ padding: '1.2rem 0' }}>STharu123#</td>
              <td style={{ padding: '1.2rem 0', textAlign: 'right' }}>
                <span style={{ fontSize: '0.75rem', background: 'var(--secondary)', color: 'var(--primary)', padding: '0.3rem 0.6rem', borderRadius: '4px' }}>System Admin</span>
              </td>
            </tr>
            {accounts.map((acc, index) => (
              <tr key={index} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '1.2rem 0', fontWeight: 600 }}>{acc.username}</td>
                <td style={{ padding: '1.2rem 0' }}>{acc.password}</td>
                <td style={{ padding: '1.2rem 0', textAlign: 'right' }}>
                  <button 
                    onClick={() => handleDelete(acc.username)}
                    style={{ background: 'none', border: 'none', color: '#ff4444', cursor: 'pointer' }}
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}
          >
            <motion.div 
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="glass-card" 
              style={{ width: '400px', padding: '2rem' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Add New User</h3>
                <X size={20} style={{ cursor: 'pointer' }} onClick={() => setIsAdding(false)} />
              </div>
              <form onSubmit={handleAddAccount}>
                <div style={{ marginBottom: '1.2rem' }}>
                  <label className="label">Username</label>
                  <input 
                    className="input-field" 
                    value={newUsername} 
                    onChange={e => setNewUsername(e.target.value)} 
                    required 
                  />
                </div>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label className="label">Password</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={newPassword} 
                    onChange={e => setNewPassword(e.target.value)} 
                    required 
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Account</button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;

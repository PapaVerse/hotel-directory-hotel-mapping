import { useState } from 'react';
import { supabase } from './supabaseClient';

export default function Login({ onLoginSuccess }) {
  const [loginEid, setLoginEid] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('app_users')
        .select('*')
        .eq('eid', loginEid.trim())
        .eq('password', loginPassword.trim())
        .single();

      if (error || !data) {
        setErrorMessage('Invalid Employee ID (EID) or Password. Please check your credentials and try again.');
        setLoading(false);
        return;
      }

      onLoginSuccess(data);
    } catch (err) {
      setErrorMessage('An unexpected error occurred during login. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f4f6f9', fontFamily: 'Arial, sans-serif', position: 'relative' }}>
      <form onSubmit={handleLogin} style={{ background: '#ffffff', padding: '40px', borderRadius: '12px', width: '350px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <img 
            src="/Hotel Mapping.jpg" 
            alt="Hotel Mapping Logo" 
            style={{ width: '120px', height: 'auto', objectFit: 'contain', borderRadius: '8px', margin: '0 auto 8px auto', display: 'block' }} 
          />
          <h2 style={{ color: '#1a202c', margin: 0, fontSize: '22px' }}>Hotel Mapping Login</h2>
        </div>

        {/* Modern Inline Error Alert Box */}
        {errorMessage && (
          <div style={{
            background: '#fff5f5',
            border: '1px solid #feb2b2',
            color: '#c53030',
            padding: '12px 15px',
            borderRadius: '6px',
            fontSize: '13px',
            marginBottom: '20px',
            lineHeight: '1.4',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px'
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '1px' }}>
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>{errorMessage}</span>
          </div>
        )}

        <div style={{ marginBottom: '15px' }}>
          <label style={{ color: '#4a5568', display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: 'bold' }}>Employee ID (EID)</label>
          <input
            type="text"
            placeholder="Enter EID (e.g., admin)"
            value={loginEid}
            onChange={(e) => setLoginEid(e.target.value)}
            required
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e0', background: '#ffffff', color: '#1a202c', boxSizing: 'border-box' }}
          />
        </div>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ color: '#4a5568', display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: 'bold' }}>Password</label>
          <input
            type="password"
            placeholder="Enter password"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            required
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e0', background: '#ffffff', color: '#1a202c', boxSizing: 'border-box' }}
          />
        </div>
        <button 
          type="submit" 
          disabled={loading}
          style={{ width: '100%', padding: '12px', background: '#3182ce', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 2px 4px rgba(49, 130, 206, 0.2)', opacity: loading ? 0.7 : 1 }}
        >
          {loading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
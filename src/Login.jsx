import { useState } from 'react';
import { supabase } from './supabaseClient';

export default function Login({ onLoginSuccess }) {
  const [loginEid, setLoginEid] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { data, error } = await supabase
        .from('app_users')
        .select('*')
        .eq('eid', loginEid.trim())
        .eq('password', loginPassword.trim())
        .single();

      if (error || !data) {
        alert('Invalid Employee ID (EID) or Password');
        return;
      }

      onLoginSuccess(data);
    } catch (err) {
      alert('Login failed. Please check your credentials.');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#121212', fontFamily: 'Arial, sans-serif' }}>
      <form onSubmit={handleLogin} style={{ background: '#1e1e1e', padding: '40px', borderRadius: '10px', width: '350px', border: '1px solid #333' }}>
        <h2 style={{ color: '#fff', textAlign: 'center', marginBottom: '20px' }}>Hotel Directory Login</h2>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ color: '#aaa', display: 'block', marginBottom: '5px' }}>Employee ID (EID)</label>
          <input
            type="text"
            placeholder="Enter EID (e.g., admin)"
            value={loginEid}
            onChange={(e) => setLoginEid(e.target.value)}
            required
            style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #444', background: '#2a2a2a', color: '#fff', boxSizing: 'border-box' }}
          />
        </div>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ color: '#aaa', display: 'block', marginBottom: '5px' }}>Password</label>
          <input
            type="password"
            placeholder="Enter password"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            required
            style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #444', background: '#2a2a2a', color: '#fff', boxSizing: 'border-box' }}
          />
        </div>
        <button type="submit" style={{ width: '100%', padding: '12px', background: '#0070f3', color: '#fff', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
          Sign In
        </button>
      </form>
    </div>
  );
}
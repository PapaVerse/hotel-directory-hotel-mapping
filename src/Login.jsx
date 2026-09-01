import { useState } from 'react';
import { supabase } from './supabaseClient';
import { User, Lock, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';

export default function Login({ onLoginSuccess }) {
  const [loginEid, setLoginEid] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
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
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif', position: 'relative' }}>
      <form onSubmit={handleLogin} style={{ background: '#ffffff', padding: '40px', borderRadius: '16px', width: '380px', border: '1px solid #e2e8f0', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.05)', boxSizing: 'border-box' }}>
        
        {/* Logo & Header */}
        <div style={{ textAlign: 'center', marginBottom: '25px' }}>
          <img 
            src="/Hotel Mapping.jpg" 
            alt="Hotel Mapping Logo" 
            style={{ width: '110px', height: 'auto', objectFit: 'contain', borderRadius: '10px', margin: '0 auto 12px auto', display: 'block', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }} 
          />
          <h2 style={{ color: '#0f172a', margin: '0 0 4px 0', fontSize: '20px', fontWeight: '700', letterSpacing: '-0.025em' }}>Hotel Mapping Portal</h2>
          <p style={{ color: '#64748b', margin: 0, fontSize: '13px' }}>Sign in with your employee credentials</p>
        </div>

        {/* Modern Inline Error Alert Box */}
        {errorMessage && (
          <div style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#dc2626',
            padding: '12px 14px',
            borderRadius: '8px',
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

        {/* Employee ID Input */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ color: '#334155', display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600' }}>Employee ID (EID)</label>
          <div style={{ position: 'relative' }}>
            <User size={16} color="#94a3b8" style={{ position: 'absolute', top: '50%', left: '12px', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="e.g., CXI11781"
              value={loginEid}
              onChange={(e) => setLoginEid(e.target.value)}
              required
              style={{ width: '100%', padding: '10px 12px 10px 38px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#1e293b', boxSizing: 'border-box', fontSize: '14px', outline: 'none' }}
            />
          </div>
        </div>

        {/* Password Input with Show/Hide Toggle */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ color: '#334155', display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600' }}>Password</label>
          <div style={{ position: 'relative' }}>
            <Lock size={16} color="#94a3b8" style={{ position: 'absolute', top: '50%', left: '12px', transform: 'translateY(-50%)' }} />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              required
              style={{ width: '100%', padding: '10px 38px 10px 38px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#1e293b', boxSizing: 'border-box', fontSize: '14px', outline: 'none' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{ position: 'absolute', top: '50%', right: '12px', transform: 'translateY(-50%)', background: 'transparent', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0, display: 'flex' }}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {/* Remember Me Checkbox */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '24px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#475569', cursor: 'pointer', userSelect: 'none' }}>
            <input 
              type="checkbox" 
              checked={rememberMe} 
              onChange={(e) => setRememberMe(e.target.checked)}
              style={{ width: '15px', height: '15px', borderRadius: '4px', border: '1px solid #cbd5e1', cursor: 'pointer', accentColor: '#2563eb' }}
            />
            <span>Remember this device</span>
          </label>
        </div>

        {/* Sign In Button */}
        <button 
          type="submit" 
          disabled={loading}
          style={{ width: '100%', padding: '11px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', opacity: loading ? 0.7 : 1, fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          <span>{loading ? 'Signing In...' : 'Sign In'}</span>
        </button>

        {/* Security & System Status Footer */}
        <div style={{ marginTop: '30px', paddingTop: '16px', borderTop: '1px solid #f1f5f9', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', color: '#64748b', fontSize: '11px', fontWeight: '500' }}>
            <ShieldCheck size={13} color="#16a34a" />
            <span>Secure 256-bit SSL Connection</span>
          </div>
          <span style={{ color: '#94a3b8', fontSize: '11px' }}>Authorized Personnel Only • v1.2.0</span>
        </div>

      </form>
    </div>
  );
}
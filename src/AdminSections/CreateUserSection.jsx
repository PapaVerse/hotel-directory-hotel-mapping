import { useState } from 'react';
import { 
  UserPlus, 
  BadgeCheck, 
  User, 
  Lock, 
  Shield, 
  KeyRound, 
  Loader2,
  Building2,
  Network
} from 'lucide-react';

export default function CreateUserSection({ newUser, setNewUser, handleCreateUser }) {
  const [loading, setLoading] = useState(false);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await handleCreateUser(e);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#ffffff', padding: '30px 35px', borderRadius: '16px', marginBottom: '25px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -2px rgba(0, 0, 0, 0.02)', border: '1px solid #e2e8f0', position: 'relative', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* Section Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px' }}>
        <div style={{ background: '#eff6ff', padding: '10px', borderRadius: '10px', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <UserPlus size={22} />
        </div>
        <div>
          <h3 style={{ margin: 0, color: '#0f172a', fontSize: '18px', fontWeight: '700', letterSpacing: '-0.025em' }}>Create New Login Account</h3>
          <p style={{ margin: '2px 0 0 0', color: '#64748b', fontSize: '13px' }}>Set up system credentials, department, cluster, and assign user roles</p>
        </div>
      </div>

      <form onSubmit={onSubmitHandler} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '22px' }}>
        
        {/* Employee ID (EID) */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
            <BadgeCheck size={15} color="#64748b" />
            Employee ID (EID) <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input 
            type="text" 
            placeholder="e.g. emp123" 
            value={newUser.eid || ''} 
            onChange={(e) => setNewUser({...newUser, eid: e.target.value})} 
            required 
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' }} 
            onFocus={(e) => e.target.style.borderColor = '#2563eb'}
            onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
          />
        </div>

        {/* Employee Name */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
            <User size={15} color="#64748b" />
            Employee Name <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input 
            type="text" 
            placeholder="e.g. John Doe" 
            value={newUser.employee_name || ''} 
            onChange={(e) => setNewUser({...newUser, employee_name: e.target.value})} 
            required 
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' }} 
            onFocus={(e) => e.target.style.borderColor = '#2563eb'}
            onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
          />
        </div>

        {/* Password */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
            <Lock size={15} color="#64748b" />
            Password <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input 
            type="password" 
            placeholder="••••••••" 
            value={newUser.password || ''} 
            onChange={(e) => setNewUser({...newUser, password: e.target.value})} 
            required 
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' }} 
            onFocus={(e) => e.target.style.borderColor = '#2563eb'}
            onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
          />
        </div>

        {/* User Role */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
            <Shield size={15} color="#64748b" />
            User Role
          </label>
          <select 
            value={newUser.role || 'employee'} 
            onChange={(e) => setNewUser({...newUser, role: e.target.value})} 
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', cursor: 'pointer', transition: 'border-color 0.2s' }}
            onFocus={(e) => e.target.style.borderColor = '#2563eb'}
            onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
          >
            <option value="employee">Employee</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {/* Department */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
            <Building2 size={15} color="#64748b" />
            Department
          </label>
          <input 
            type="text" 
            placeholder="e.g. Operations" 
            value={newUser.department || ''} 
            onChange={(e) => setNewUser({...newUser, department: e.target.value})} 
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' }} 
            onFocus={(e) => e.target.style.borderColor = '#2563eb'}
            onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
          />
        </div>

        {/* Cluster */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
            <Network size={15} color="#64748b" />
            Cluster
          </label>
          <input 
            type="text" 
            placeholder="e.g. Cluster A" 
            value={newUser.cluster || ''} 
            onChange={(e) => setNewUser({...newUser, cluster: e.target.value})} 
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' }} 
            onFocus={(e) => e.target.style.borderColor = '#2563eb'}
            onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
          />
        </div>

        {/* Submit Button */}
        <button 
          type="submit" 
          disabled={loading}
          style={{ 
            gridColumn: 'span 2', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: '8px', 
            padding: '13px', 
            background: '#2563eb', 
            color: '#fff', 
            border: 'none', 
            borderRadius: '8px', 
            fontWeight: '600', 
            cursor: loading ? 'not-allowed' : 'pointer', 
            marginTop: '10px', 
            opacity: loading ? 0.7 : 1,
            fontSize: '14px',
            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
            transition: 'background 0.2s'
          }}
          onMouseOver={(e) => { if (!loading) e.currentTarget.style.background = '#1d4ed8'; }}
          onMouseOut={(e) => { if (!loading) e.currentTarget.style.background = '#2563eb'; }}
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span>Creating Account Access...</span>
            </>
          ) : (
            <>
              <KeyRound size={18} />
              <span>Create Account Access</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
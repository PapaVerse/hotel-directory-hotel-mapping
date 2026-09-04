import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { 
  Users, 
  UserCog, 
  BadgeCheck, 
  User, 
  Shield, 
  Lock, 
  Calendar, 
  Pencil, 
  Trash2, 
  X, 
  Save, 
  Loader2,
  Building2,
  Network,
  Filter
} from 'lucide-react';

export default function ManageUsersPage({ onDeleteClick, refreshTrigger }) {
  const [usersList, setUsersList] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [loadingUsers, setLoadingUsers] = useState(false);
  
  // Filter states
  const [selectedDepartment, setSelectedDepartment] = useState('ALL');
  const [selectedCluster, setSelectedCluster] = useState('ALL');

  useEffect(() => {
    fetchUsers();
  }, [refreshTrigger]);

  async function fetchUsers() {
    try {
      setLoadingUsers(true);
      const { data, error } = await supabase
        .from('app_users')
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;
      setUsersList(data || []);
    } catch (error) {
      console.error('Error fetching users:', error.message);
    } finally {
      setLoadingUsers(false);
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const updateData = {
        employee_name: editingUser.employee_name,
        role: editingUser.role,
        department: editingUser.department,
        cluster: editingUser.cluster,
      };

      if (editingUser.password && editingUser.password.trim() !== '') {
        updateData.password = editingUser.password;
      }

      const queryKey = editingUser.id ? 'id' : 'eid';
      const queryVal = editingUser.id || editingUser.eid;

      const { error } = await supabase
        .from('app_users')
        .update(updateData)
        .eq(queryKey, queryVal);

      if (error) throw error;

      setEditingUser(null);
      fetchUsers();
    } catch (error) {
      alert('Error updating user: ' + error.message);
    }
  };

  // Derive unique department and cluster lists for dropdown filters
  const departments = ['ALL', ...new Set(usersList.map((usr) => usr.department).filter(Boolean))];
  const clusters = ['ALL', ...new Set(usersList.map((usr) => usr.cluster).filter(Boolean))];

  // Filtered users logic
  const filteredUsers = usersList.filter((usr) => {
    const matchesDept = selectedDepartment === 'ALL' || usr.department === selectedDepartment;
    const matchesCluster = selectedCluster === 'ALL' || usr.cluster === selectedCluster;
    return matchesDept && matchesCluster;
  });

  return (
    <div style={{ padding: '25px 35px', maxWidth: '1400px', margin: '0 auto', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '25px' }}>
        <div style={{ background: '#eff6ff', padding: '12px', borderRadius: '12px', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Users size={24} />
        </div>
        <div>
          <h2 style={{ margin: 0, color: '#0f172a', fontSize: '22px', fontWeight: '700', letterSpacing: '-0.025em' }}>
            Manage User Accounts ({filteredUsers.length} of {usersList.length})
          </h2>
          <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '14px' }}>View, modify permissions, departments, clusters, or remove user access credentials</p>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div style={{ background: '#ffffff', padding: '20px 25px', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '25px', display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', fontWeight: '600', fontSize: '13px' }}>
          <Filter size={16} color="#2563eb" />
          <span>Filters:</span>
        </div>

        {/* Department Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1', minWidth: '200px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600', color: '#64748b', whiteSpace: 'nowrap' }}>Department:</label>
          <select 
            value={selectedDepartment} 
            onChange={(e) => setSelectedDepartment(e.target.value)}
            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#1e293b', fontSize: '13px', outline: 'none', cursor: 'pointer' }}
          >
            {departments.map((dept) => (
              <option key={dept} value={dept}>{dept === 'ALL' ? 'All Departments' : dept}</option>
            ))}
          </select>
        </div>

        {/* Cluster Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1', minWidth: '200px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600', color: '#64748b', whiteSpace: 'nowrap' }}>Cluster:</label>
          <select 
            value={selectedCluster} 
            onChange={(e) => setSelectedCluster(e.target.value)}
            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#1e293b', fontSize: '13px', outline: 'none', cursor: 'pointer' }}
          >
            {clusters.map((cluster) => (
              <option key={cluster} value={cluster}>{cluster === 'ALL' ? 'All Clusters' : cluster}</option>
            ))}
          </select>
        </div>

        {(selectedDepartment !== 'ALL' || selectedCluster !== 'ALL') && (
          <button 
            type="button"
            onClick={() => { setSelectedDepartment('ALL'); setSelectedCluster('ALL'); }}
            style={{ padding: '9px 14px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: '#475569' }}
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Edit User Modal / Panel */}
      {editingUser && (
        <div style={{ background: '#ffffff', padding: '30px 35px', borderRadius: '16px', border: '1px solid #cbd5e1', marginBottom: '25px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ background: '#fef3c7', padding: '8px', borderRadius: '8px', color: '#b45309', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <UserCog size={20} />
            </div>
            <h4 style={{ margin: 0, color: '#0f172a', fontSize: '16px', fontWeight: '700' }}>
              Edit User: <span style={{ color: '#2563eb' }}>{editingUser.eid}</span>
            </h4>
          </div>

          <form onSubmit={handleUpdate} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
                <User size={15} color="#64748b" />
                Employee Name <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <input 
                type="text" 
                value={editingUser.employee_name || ''} 
                onChange={(e) => setEditingUser({...editingUser, employee_name: e.target.value})} 
                required 
                style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' }} 
                onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
              />
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
                <Shield size={15} color="#64748b" />
                Role
              </label>
              <select 
                value={editingUser.role || 'employee'} 
                onChange={(e) => setEditingUser({...editingUser, role: e.target.value})} 
                style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', cursor: 'pointer', transition: 'border-color 0.2s' }}
                onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
              >
                <option value="employee">Employee</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {/* Department Edit */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
                <Building2 size={15} color="#64748b" />
                Department
              </label>
              <input 
                type="text" 
                value={editingUser.department || ''} 
                onChange={(e) => setEditingUser({...editingUser, department: e.target.value})} 
                style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' }} 
                onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
              />
            </div>

            {/* Cluster Edit */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
                <Network size={15} color="#64748b" />
                Cluster
              </label>
              <input 
                type="text" 
                value={editingUser.cluster || ''} 
                onChange={(e) => setEditingUser({...editingUser, cluster: e.target.value})} 
                style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' }} 
                onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
              />
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
                <Lock size={15} color="#64748b" />
                New Password <span style={{ fontWeight: '400', color: '#94a3b8' }}>(leave blank to keep current)</span>
              </label>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={editingUser.password || ''} 
                onChange={(e) => setEditingUser({...editingUser, password: e.target.value})} 
                style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' }} 
                onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
              />
            </div>

            <div style={{ gridColumn: 'span 2', display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '5px' }}>
              <button 
                type="button" 
                onClick={() => setEditingUser(null)} 
                style={{ padding: '10px 18px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', color: '#475569', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <X size={16} />
                <span>Cancel</span>
              </button>
              <button 
                type="submit" 
                style={{ padding: '10px 18px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}
                onMouseOver={(e) => e.currentTarget.style.background = '#1d4ed8'}
                onMouseOut={(e) => e.currentTarget.style.background = '#2563eb'}
              >
                <Save size={16} />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table Section */}
      <div style={{ background: '#ffffff', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -2px rgba(0, 0, 0, 0.02)', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>
                <th style={{ padding: '14px 18px', fontWeight: '600', width: '60px' }}>#</th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}><div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><BadgeCheck size={14} /> EID</div></th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}><div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><User size={14} /> Name</div></th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}><div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Shield size={14} /> Role</div></th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}><div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Building2 size={14} /> Department</div></th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}><div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Network size={14} /> Cluster</div></th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}><div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Calendar size={14} /> Created At</div></th>
                <th style={{ padding: '14px 18px', fontWeight: '600', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loadingUsers ? (
                <tr>
                  <td colSpan="8" style={{ padding: '50px', textAlign: 'center', color: '#64748b' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                      <Loader2 size={24} className="animate-spin" color="#2563eb" />
                      <span>Loading user accounts...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ padding: '50px', textAlign: 'center', color: '#94a3b8' }}>No user accounts found matching your filters.</td>
                </tr>
              ) : (
                filteredUsers.map((usr, index) => {
                  const isAdmin = usr.role === 'admin';
                  return (
                    <tr key={usr.id || usr.eid} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s' }} onMouseOver={(e) => e.currentTarget.style.background = '#f8fafc'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '14px 18px', color: '#94a3b8' }}>{index + 1}</td>
                      <td style={{ padding: '14px 18px', fontWeight: '600', color: '#0f172a' }}>{usr.eid}</td>
                      <td style={{ padding: '14px 18px', color: '#1e293b', fontWeight: '500' }}>{usr.employee_name || '—'}</td>
                      <td style={{ padding: '14px 18px' }}>
                        <span style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '700', background: isAdmin ? '#fee2e2' : '#dcfce7', color: isAdmin ? '#b91c1c' : '#15803d', textTransform: 'uppercase', display: 'inline-block' }}>
                          {usr.role || 'employee'}
                        </span>
                      </td>
                      <td style={{ padding: '14px 18px', color: '#475569', fontWeight: '500' }}>{usr.department || '—'}</td>
                      <td style={{ padding: '14px 18px', color: '#475569', fontWeight: '500' }}>{usr.cluster || '—'}</td>
                      <td style={{ padding: '14px 18px', color: '#64748b', fontSize: '13px' }}>
                        {usr.created_at ? new Date(usr.created_at).toLocaleString() : '—'}
                      </td>
                      <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                          <button 
                            type="button"
                            onClick={() => setEditingUser(usr)} 
                            style={{ padding: '6px 12px', background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px', transition: 'background 0.2s' }}
                            onMouseOver={(e) => e.currentTarget.style.background = '#dbeafe'}
                            onMouseOut={(e) => e.currentTarget.style.background = '#eff6ff'}
                          >
                            <Pencil size={14} />
                            <span>Edit</span>
                          </button>
                          <button 
                            type="button"
                            onClick={() => onDeleteClick(usr)} 
                            style={{ padding: '6px 12px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px', transition: 'background 0.2s' }}
                            onMouseOver={(e) => e.currentTarget.style.background = '#fee2e2'}
                            onMouseOut={(e) => e.currentTarget.style.background = '#fef2f2'}
                          >
                            <Trash2 size={14} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
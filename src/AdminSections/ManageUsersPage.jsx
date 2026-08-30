import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

export default function ManageUsersPage({ onDeleteClick, refreshTrigger }) {
  const [usersList, setUsersList] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [loadingUsers, setLoadingUsers] = useState(false);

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

  return (
    <div style={{ padding: '30px', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
        <h2 style={{ margin: 0, color: '#1a202c', fontSize: '24px' }}>Manage User Accounts ({usersList.length})</h2>
      </div>

      {editingUser && (
        <form onSubmit={handleUpdate} style={{ background: '#f7fafc', padding: '20px', borderRadius: '6px', border: '1px solid #e2e8f0', marginBottom: '25px' }}>
          <h4 style={{ margin: '0 0 15px 0', color: '#2d3748' }}>Edit User: {editingUser.eid}</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#4a5568', marginBottom: '4px' }}>Employee Name</label>
              <input type="text" value={editingUser.employee_name || ''} onChange={(e) => setEditingUser({...editingUser, employee_name: e.target.value})} required style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e0', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#4a5568', marginBottom: '4px' }}>Role</label>
              <select value={editingUser.role} onChange={(e) => setEditingUser({...editingUser, role: e.target.value})} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e0', boxSizing: 'border-box' }}>
                <option value="employee">employee</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#4a5568', marginBottom: '4px' }}>New Password (leave blank to keep current)</label>
              <input type="password" placeholder="••••••••" value={editingUser.password || ''} onChange={(e) => setEditingUser({...editingUser, password: e.target.value})} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e0', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setEditingUser(null)} style={{ padding: '8px 15px', background: '#e2e8f0', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', color: '#4a5568' }}>Cancel</button>
            <button type="submit" style={{ padding: '8px 15px', background: '#3182ce', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Save Changes</button>
          </div>
        </form>
      )}

      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        {loadingUsers ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#718096' }}>Loading accounts...</div>
        ) : usersList.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#718096' }}>No user accounts found.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: '#edf2f7', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                <th style={{ padding: '12px 15px' }}>#</th>
                <th style={{ padding: '12px 15px' }}>EID</th>
                <th style={{ padding: '12px 15px' }}>Name</th>
                <th style={{ padding: '12px 15px' }}>Role</th>
                <th style={{ padding: '12px 15px' }}>Created At</th>
                <th style={{ padding: '12px 15px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {usersList.map((usr, index) => (
                <tr key={usr.id || usr.eid} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '12px 15px', color: '#718096' }}>{index + 1}</td>
                  <td style={{ padding: '12px 15px', fontWeight: 'bold', color: '#2d3748' }}>{usr.eid}</td>
                  <td style={{ padding: '12px 15px', color: '#2d3748' }}>{usr.employee_name || '—'}</td>
                  <td style={{ padding: '12px 15px' }}>
                    <span style={{ padding: '3px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', background: usr.role === 'admin' ? '#fed7d7' : '#c6f6d5', color: usr.role === 'admin' ? '#9b2c2c' : '#22543d', textTransform: 'uppercase' }}>
                      {usr.role}
                    </span>
                  </td>
                  <td style={{ padding: '12px 15px', color: '#718096', fontSize: '13px' }}>
                    {usr.created_at ? new Date(usr.created_at).toLocaleString() : '—'}
                  </td>
                  <td style={{ padding: '12px 15px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                      <button onClick={() => setEditingUser(usr)} style={{ padding: '5px 10px', background: '#d69e2e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>Edit</button>
                      <button onClick={() => onDeleteClick(usr)} style={{ padding: '5px 10px', background: '#e53e3e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
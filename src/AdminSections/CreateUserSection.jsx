export default function CreateUserSection({ newUser, setNewUser, handleCreateUser }) {
  return (
    <div style={{ background: '#ffffff', padding: '25px 30px', borderRadius: '8px', marginBottom: '25px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
      <h3 style={{ marginTop: 0, color: '#2d3748', marginBottom: '20px' }}>Create New Login Account</h3>
      <form onSubmit={handleCreateUser} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>Employee ID (EID)</label>
          <input type="text" placeholder="e.g. emp123" value={newUser.eid} onChange={(e) => setNewUser({...newUser, eid: e.target.value})} required style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>Employee Name</label>
          <input type="text" placeholder="e.g. John Doe" value={newUser.employee_name || ''} onChange={(e) => setNewUser({...newUser, employee_name: e.target.value})} required style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>Password</label>
          <input type="password" placeholder="••••••••" value={newUser.password} onChange={(e) => setNewUser({...newUser, password: e.target.value})} required style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>User Role</label>
          <select value={newUser.role} onChange={(e) => setNewUser({...newUser, role: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }}>
            <option value="employee">employee</option>
            <option value="admin">admin</option>
          </select>
        </div>
        <button type="submit" style={{ gridColumn: 'span 2', padding: '12px', background: '#3182ce', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>
          Create Account Access
        </button>
      </form>
    </div>
  );
}
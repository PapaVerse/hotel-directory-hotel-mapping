import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import * as XLSX from 'xlsx';

export default function AuditTrail() {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('All');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('audit_trail')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAuditLogs(data || []);
    } catch (err) {
      console.error('Error fetching audit trail:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  // Filter logs based on search query & action type
  const filteredLogs = auditLogs.filter(log => {
    const matchesAction = actionFilter === 'All' || log.action_type === actionFilter;
    const matchesSearch = 
      (log.record_name && log.record_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.table_name && log.table_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.actor_name && log.actor_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.actor_eid && log.actor_eid.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.details && log.details.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesAction && matchesSearch;
  });

  const totalPages = Math.ceil(filteredLogs.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const currentLogs = filteredLogs.slice(startIndex, startIndex + pageSize);

  const handleExportExcel = () => {
    const exportData = filteredLogs.map(log => ({
      'Date/Time': new Date(log.created_at).toLocaleString(),
      'Action Type': log.action_type,
      'Table Name': log.table_name,
      'Record / Item': log.record_name || '—',
      'Actor Name': log.actor_name,
      'Actor EID': log.actor_eid,
      'Role': log.actor_role,
      'Details': log.details || '—'
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'AuditTrail');
    XLSX.writeFile(workbook, 'System_Audit_Trail.xlsx');
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 style={{ margin: '0 0 5px 0', color: '#1a202c', fontSize: '24px' }}>System Audit Trail</h2>
          <p style={{ margin: 0, color: '#718096', fontSize: '14px' }}>Track all user activities, hotel updates, imports, and data deletions.</p>
        </div>
        <button
          type="button"
          onClick={handleExportExcel}
          style={{
            padding: '10px 16px',
            background: '#2b6cb0',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            fontWeight: '600',
            cursor: 'pointer',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          📥 Export Audit Trail to Excel
        </button>
      </div>

      {/* Filters Toolbar */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Search by record name, actor name, EID, or details..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ flex: 1, minWidth: '280px', padding: '10px 14px', borderRadius: '6px', border: '1px solid #cbd5e0', fontSize: '14px' }}
        />

        <div style={{ display: 'flex', background: '#edf2f7', padding: '4px', borderRadius: '6px', gap: '4px' }}>
          {['All', 'INSERT', 'UPDATE', 'DELETE', 'EXCEL_IMPORT'].map((action) => (
            <button
              key={action}
              type="button"
              onClick={() => { setActionFilter(action); setCurrentPage(1); }}
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: '600',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
                background: actionFilter === action ? '#fff' : 'transparent',
                color: actionFilter === action ? '#2b6cb0' : '#4a5568',
                boxShadow: actionFilter === action ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
              }}
            >
              {action}
            </button>
          ))}
        </div>
      </div>

      {/* Table Section */}
      <div style={{ background: '#ffffff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: '#edf2f7', borderBottom: '2px solid #e2e8f0', color: '#2d3748' }}>
                <th style={{ padding: '12px 15px' }}>Date & Time</th>
                <th style={{ padding: '12px 15px' }}>Action</th>
                <th style={{ padding: '12px 15px' }}>Table</th>
                <th style={{ padding: '12px 15px' }}>Record / Target</th>
                <th style={{ padding: '12px 15px' }}>Actor (EID)</th>
                <th style={{ padding: '12px 15px' }}>Role</th>
                <th style={{ padding: '12px 15px' }}>Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ padding: '30px', textAlign: 'center', color: '#718096' }}>Loading audit logs...</td>
                </tr>
              ) : currentLogs.length > 0 ? (
                currentLogs.map((log) => {
                  const badgeColor = 
                    log.action_type === 'INSERT' ? { bg: '#c6f6d5', text: '#22543d' } :
                    log.action_type === 'UPDATE' ? { bg: '#feebc8', text: '#744210' } :
                    log.action_type === 'DELETE' ? { bg: '#fed7d7', text: '#9b2c2c' } :
                    { bg: '#e2e8f0', text: '#2d3748' };

                  return (
                    <tr key={log.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '12px 15px', color: '#4a5568', whiteSpace: 'nowrap' }}>
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td style={{ padding: '12px 15px' }}>
                        <span style={{ padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', background: badgeColor.bg, color: badgeColor.text }}>
                          {log.action_type}
                        </span>
                      </td>
                      <td style={{ padding: '12px 15px', color: '#2d3748', fontWeight: '500' }}>{log.table_name}</td>
                      <td style={{ padding: '12px 15px', color: '#2d3748', fontWeight: '600' }}>{log.record_name || '—'}</td>
                      <td style={{ padding: '12px 15px', color: '#4a5568' }}>{log.actor_name} ({log.actor_eid})</td>
                      <td style={{ padding: '12px 15px', color: '#4a5568', textTransform: 'capitalize' }}>{log.actor_role}</td>
                      <td style={{ padding: '12px 15px', color: '#718096' }}>{log.details || '—'}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" style={{ padding: '30px', textAlign: 'center', color: '#a0aec0' }}>No audit logs found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 20px', borderTop: '1px solid #e2e8f0', background: '#f7fafc', flexWrap: 'wrap', gap: '15px' }}>
          <span style={{ fontSize: '13px', color: '#718096' }}>
            Showing page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({filteredLogs.length} total entries)
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              style={{ padding: '6px 12px', background: currentPage === 1 ? '#edf2f7' : '#fff', border: '1px solid #cbd5e0', borderRadius: '4px', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', fontSize: '13px' }}
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages || totalPages === 0}
              style={{ padding: '6px 12px', background: (currentPage === totalPages || totalPages === 0) ? '#edf2f7' : '#fff', border: '1px solid #cbd5e0', borderRadius: '4px', cursor: (currentPage === totalPages || totalPages === 0) ? 'not-allowed' : 'pointer', fontSize: '13px' }}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
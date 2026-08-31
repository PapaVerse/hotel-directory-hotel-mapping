import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import * as XLSX from 'xlsx';
import { 
  ShieldAlert, 
  Download, 
  Search, 
  Clock, 
  FileText, 
  User, 
  Tag, 
  Info, 
  ChevronLeft, 
  ChevronRight, 
  Loader2 
} from 'lucide-react';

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

  // Highlight helper function to split text and wrap matching segments in a highlight span
  const highlightText = (text, query) => {
    if (!text) return '—';
    const stringText = String(text);
    if (!query || query.trim() === '') return stringText;

    try {
      const parts = stringText.split(new RegExp(`(${query.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'gi'));
      return parts.map((part, i) => 
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={i} style={{ backgroundColor: '#fef08a', color: '#854d0e', padding: '0 2px', borderRadius: '2px', fontWeight: 'inherit' }}>
            {part}
          </mark>
        ) : part
      );
    } catch (e) {
      return stringText;
    }
  };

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
    <div style={{ padding: '25px 35px', maxWidth: '1400px', margin: '0 auto', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* Header & Export */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: '#eff6ff', padding: '12px', borderRadius: '12px', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldAlert size={24} />
          </div>
          <div>
            <h2 style={{ margin: 0, color: '#0f172a', fontSize: '22px', fontWeight: '700', letterSpacing: '-0.025em' }}>System Audit Trail</h2>
            <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '14px' }}>Track all user activities, hotel updates, imports, and data deletions.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleExportExcel}
          style={{
            padding: '11px 18px',
            background: '#2563eb',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '600',
            cursor: 'pointer',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
            transition: 'background 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.background = '#1d4ed8'}
          onMouseOut={(e) => e.currentTarget.style.background = '#2563eb'}
        >
          <Download size={16} />
          <span>Export Audit Trail to Excel</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '280px' }}>
          <Search size={18} color="#94a3b8" style={{ position: 'absolute', top: '50%', left: '14px', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search by record name, actor name, EID, or details..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            style={{ width: '100%', padding: '11px 14px 11px 42px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none', background: '#ffffff', color: '#1e293b', boxSizing: 'border-box', transition: 'border-color 0.2s' }}
            onFocus={(e) => e.target.style.borderColor = '#2563eb'}
            onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
          />
        </div>

        <div style={{ display: 'flex', background: '#f1f5f9', padding: '5px', borderRadius: '10px', gap: '4px', border: '1px solid #e2e8f0' }}>
          {['All', 'INSERT', 'UPDATE', 'DELETE', 'EXCEL_IMPORT'].map((action) => (
            <button
              key={action}
              type="button"
              onClick={() => { setActionFilter(action); setCurrentPage(1); }}
              style={{
                padding: '7px 14px',
                fontSize: '12px',
                fontWeight: '600',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                background: actionFilter === action ? '#ffffff' : 'transparent',
                color: actionFilter === action ? '#2563eb' : '#64748b',
                boxShadow: actionFilter === action ? '0 1px 3px 0 rgba(0, 0, 0, 0.1)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              {action}
            </button>
          ))}
        </div>
      </div>

      {/* Table Section */}
      <div style={{ background: '#ffffff', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -2px rgba(0, 0, 0, 0.02)', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}><div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Clock size={14} /> Date & Time</div></th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}><div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Tag size={14} /> Action</div></th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}><div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><FileText size={14} /> Table</div></th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}>Record / Target</th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}><div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><User size={14} /> Actor (EID)</div></th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}>Role</th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}><div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Info size={14} /> Details</div></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ padding: '50px', textAlign: 'center', color: '#64748b' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                      <Loader2 size={24} className="animate-spin" color="#2563eb" />
                      <span>Loading audit logs...</span>
                    </div>
                  </td>
                </tr>
              ) : currentLogs.length > 0 ? (
                currentLogs.map((log) => {
                  const badgeColor = 
                    log.action_type === 'INSERT' ? { bg: '#dcfce7', text: '#15803d' } :
                    log.action_type === 'UPDATE' ? { bg: '#fef3c7', text: '#b45309' } :
                    log.action_type === 'DELETE' ? { bg: '#fee2e2', text: '#b91c1c' } :
                    { bg: '#f1f5f9', text: '#334155' };

                  return (
                    <tr key={log.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.15s' }} onMouseOver={(e) => e.currentTarget.style.background = '#f8fafc'} onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '14px 18px', color: '#475569', whiteSpace: 'nowrap' }}>
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td style={{ padding: '14px 18px' }}>
                        <span style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '700', background: badgeColor.bg, color: badgeColor.text, display: 'inline-block' }}>
                          {log.action_type}
                        </span>
                      </td>
                      <td style={{ padding: '14px 18px', color: '#1e293b', fontWeight: '500' }}>
                        {highlightText(log.table_name, searchQuery)}
                      </td>
                      <td style={{ padding: '14px 18px', color: '#0f172a', fontWeight: '600' }}>
                        {highlightText(log.record_name || '—', searchQuery)}
                      </td>
                      <td style={{ padding: '14px 18px', color: '#475569' }}>
                        {highlightText(log.actor_name, searchQuery)} <span style={{ color: '#94a3b8', fontSize: '12px' }}>({highlightText(log.actor_eid, searchQuery)})</span>
                      </td>
                      <td style={{ padding: '14px 18px', color: '#475569', textTransform: 'capitalize' }}>
                        {highlightText(log.actor_role, searchQuery)}
                      </td>
                      <td style={{ padding: '14px 18px', color: '#64748b' }}>
                        {highlightText(log.details || '—', searchQuery)}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" style={{ padding: '50px', textAlign: 'center', color: '#94a3b8' }}>No audit logs found matching your criteria.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', flexWrap: 'wrap', gap: '15px' }}>
          <span style={{ fontSize: '13px', color: '#64748b' }}>
            Showing page <strong style={{ color: '#0f172a' }}>{currentPage}</strong> of <strong style={{ color: '#0f172a' }}>{totalPages}</strong> ({filteredLogs.length} total entries)
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              style={{ 
                padding: '8px 14px', 
                background: currentPage === 1 ? '#f1f5f9' : '#ffffff', 
                border: '1px solid #cbd5e1', 
                borderRadius: '6px', 
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer', 
                fontSize: '13px', 
                fontWeight: '500',
                color: currentPage === 1 ? '#94a3b8' : '#334155',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages || totalPages === 0}
              style={{ 
                padding: '8px 14px', 
                background: (currentPage === totalPages || totalPages === 0) ? '#f1f5f9' : '#ffffff', 
                border: '1px solid #cbd5e1', 
                borderRadius: '6px', 
                cursor: (currentPage === totalPages || totalPages === 0) ? 'not-allowed' : 'pointer', 
                fontSize: '13px', 
                fontWeight: '500',
                color: (currentPage === totalPages || totalPages === 0) ? '#94a3b8' : '#334155',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
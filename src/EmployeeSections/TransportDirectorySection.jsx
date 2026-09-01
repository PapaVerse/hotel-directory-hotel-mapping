import { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabaseClient';
import * as XLSX from 'xlsx';
import { 
  Bus, 
  Search, 
  Plus, 
  Upload, 
  FileSpreadsheet,
  Copy, 
  Check, 
  Edit3, 
  Trash2, 
  X, 
  Save, 
  Loader2, 
  ChevronLeft, 
  ChevronRight,
  ShieldAlert,
  CheckCircle2
} from 'lucide-react';

export default function TransportDirectorySection({ currentUser }) {
  const [transports, setTransports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedAirlineFilter, setSelectedAirlineFilter] = useState('All');
  
  // Selection states
  const [selectedIds, setSelectedIds] = useState([]);

  // Copy feedback states
  const [copiedId, setCopiedId] = useState(null);
  const [copiedField, setCopiedField] = useState({ id: null, field: null });

  // Delete Modal State (Single or Bulk)
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, transportName: '', isBulk: false });

  // Success Modal State
  const [successModal, setSuccessModal] = useState({ show: false, message: '' });

  // File input ref for Excel import
  const fileInputRef = useRef(null);

  // Modal / Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransport, setEditingTransport] = useState(null);
  const [formData, setFormData] = useState({
    airline: '',
    transport_name: '',
    address: '',
    contact_number: '',
    email_address: '',
    status: 'Active'
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const fetchTransports = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('transport_directory')
        .select('*')
        .order('id', { ascending: false });

      if (error) throw error;
      setTransports(data || []);
    } catch (err) {
      console.error('Error fetching transport directory:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransports();
  }, []);

  // Unique airlines for filter dropdown
  const uniqueAirlines = ['All', ...new Set(transports.map(t => t.airline).filter(Boolean))];

  // Filter logic
  const filteredTransports = transports.filter(item => {
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    const matchesAirline = selectedAirlineFilter === 'All' || item.airline === selectedAirlineFilter;
    const matchesSearch = 
      (item.airline && item.airline.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.transport_name && item.transport_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.address && item.address.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.contact_number && item.contact_number.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.email_address && item.email_address.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesStatus && matchesAirline && matchesSearch;
  });

  const totalPages = Math.ceil(filteredTransports.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const currentTransports = filteredTransports.slice(startIndex, startIndex + pageSize);

  // Selection handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const currentIds = currentTransports.map(item => item.id);
      setSelectedIds(prev => [...new Set([...prev, ...currentIds])]);
    } else {
      const currentIds = currentTransports.map(item => item.id);
      setSelectedIds(prev => prev.filter(id => !currentIds.includes(id)));
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const isAllCurrentSelected = currentTransports.length > 0 && currentTransports.every(item => selectedIds.includes(item.id));

  const handleOpenAddModal = () => {
    setEditingTransport(null);
    setFormData({ airline: '', transport_name: '', address: '', contact_number: '', email_address: '', status: 'Active' });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditingTransport(item);
    setFormData({
      airline: item.airline || '',
      transport_name: item.transport_name || '',
      address: item.address || '',
      contact_number: item.contact_number || '',
      email_address: item.email_address || '',
      status: item.status || 'Active'
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingTransport) {
        const { error } = await supabase
          .from('transport_directory')
          .update(formData)
          .eq('id', editingTransport.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('transport_directory')
          .insert([formData]);
        if (error) throw error;
      }
      setIsModalOpen(false);
      fetchTransports();
    } catch (err) {
      alert('Error saving transport record: ' + err.message);
    }
  };

  const confirmDelete = (item) => {
    setDeleteModal({
      show: true,
      id: item.id,
      transportName: item.transport_name || item.airline || 'this record',
      isBulk: false
    });
  };

  const confirmBulkDelete = () => {
    if (selectedIds.length === 0) return;
    setDeleteModal({
      show: true,
      id: null,
      transportName: `${selectedIds.length} selected record(s)`,
      isBulk: true
    });
  };

  const executeDelete = async () => {
    try {
      if (deleteModal.isBulk) {
        const { error } = await supabase.from('transport_directory').delete().in('id', selectedIds);
        if (error) throw error;
        setSelectedIds([]);
      } else {
        if (!deleteModal.id) return;
        const { error } = await supabase.from('transport_directory').delete().eq('id', deleteModal.id);
        if (error) throw error;
        setSelectedIds(prev => prev.filter(id => id !== deleteModal.id));
      }
      setDeleteModal({ show: false, id: null, transportName: '', isBulk: false });
      fetchTransports();
    } catch (err) {
      setDeleteModal({ show: false, id: null, transportName: '', isBulk: false });
      alert('Error deleting record(s): ' + err.message);
    }
  };

  const handleCopyAll = (item) => {
    const text = `Airline: ${item.airline}\nTransport Name: ${item.transport_name}\nAddress: ${item.address}\nContact: ${item.contact_number}\nEmail: ${item.email_address}`;
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyField = (id, fieldName, value) => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopiedField({ id, field: fieldName });
    setTimeout(() => setCopiedField({ id: null, field: null }), 2000);
  };

  const handleExportExcel = () => {
    const targetData = selectedIds.length > 0 
      ? transports.filter(item => selectedIds.includes(item.id))
      : filteredTransports;

    const exportData = targetData.map(item => ({
      'Airline': item.airline,
      'Transport Name': item.transport_name,
      'Address': item.address,
      'Contact Number': item.contact_number,
      'Email Address': item.email_address,
      'Status': item.status
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'TransportDirectory');
    XLSX.writeFile(workbook, 'Transport_Directory.xlsx');
  };

  const handleImportExcel = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const wsname = workbook.SheetNames[0];
        const ws = workbook.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        if (!data || data.length === 0) {
          alert('The uploaded Excel file is empty.');
          return;
        }

        const formattedRows = data.map(row => ({
          airline: row['Airline'] || row['airline'] || '',
          transport_name: row['Transport Name'] || row['transport_name'] || row['TransportName'] || row['transportname'] || '',
          address: row['Address'] || row['address'] || '',
          contact_number: row['Contact Number'] || row['contact_number'] || row['ContactNumber'] || row['contactnumber'] || '',
          email_address: row['Email Address'] || row['email_address'] || row['EmailAddress'] || row['emailaddress'] || '',
          status: row['Status'] || row['status'] || 'Active'
        }));

        setLoading(true);
        const { error } = await supabase.from('transport_directory').insert(formattedRows);
        if (error) throw error;

        setLoading(false);
        setSuccessModal({
          show: true,
          message: `Successfully imported ${formattedRows.length} transport record(s)!`
        });
        fetchTransports();
      } catch (err) {
        setLoading(false);
        alert('Error importing Excel file: ' + err.message);
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div style={{ padding: '25px 35px', maxWidth: '1400px', margin: '0 auto', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* Hidden File Input for Excel Bulk Upload */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleImportExcel} 
        accept=".xlsx, .xls, .csv" 
        style={{ display: 'none' }} 
      />

      {/* Success Modal */}
      {successModal.show && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div style={{ background: '#ffffff', padding: '40px 50px', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', textAlign: 'center', maxWidth: '420px', width: '90%', border: '1px solid #e2e8f0' }}>
            <div style={{ width: '60px', height: '60px', background: '#dcfce7', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 20px auto', color: '#16a34a' }}>
              <CheckCircle2 size={32} />
            </div>
            <h2 style={{ margin: '0 0 10px 0', color: '#0f172a', fontSize: '20px', fontWeight: '700' }}>Success!</h2>
            <p style={{ margin: '0 0 25px 0', color: '#475569', fontSize: '14px', lineHeight: '1.5' }}>
              {successModal.message}
            </p>
            <button 
              type="button"
              onClick={() => setSuccessModal({ show: false, message: '' })} 
              style={{ width: '100%', padding: '11px 20px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
            >
              Okay
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div style={{ background: '#ffffff', padding: '40px 50px', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', textAlign: 'center', maxWidth: '420px', width: '90%', border: '1px solid #e2e8f0' }}>
            <div style={{ width: '60px', height: '60px', background: '#fee2e2', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 20px auto', color: '#dc2626' }}>
              <ShieldAlert size={28} />
            </div>
            <h2 style={{ margin: '0 0 10px 0', color: '#0f172a', fontSize: '20px', fontWeight: '700' }}>Are you sure?</h2>
            <p style={{ margin: '0 0 25px 0', color: '#475569', fontSize: '14px', lineHeight: '1.5' }}>
              Are you sure you want to delete <b style={{ color: '#0f172a' }}>{deleteModal.transportName}</b>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button 
                type="button"
                onClick={() => setDeleteModal({ show: false, id: null, transportName: '', isBulk: false })} 
                style={{ padding: '10px 20px', background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
              >
                Cancel
              </button>
              <button 
                type="button"
                onClick={executeDelete} 
                style={{ padding: '10px 20px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header & Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: '#eff6ff', padding: '12px', borderRadius: '12px', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Bus size={24} />
          </div>
          <div>
            <h2 style={{ margin: 0, color: '#0f172a', fontSize: '22px', fontWeight: '700', letterSpacing: '-0.025em' }}>Transport & Airline Directory</h2>
            <p style={{ margin: '3px 0 0 0', color: '#64748b', fontSize: '14px' }}>Manage partner transport providers, airlines, contacts, and operational status.</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={{ padding: '11px 18px', background: '#ffffff', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}
          >
            <FileSpreadsheet size={16} color="#16a34a" />
            <span>Import Excel</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAddModal}
            style={{ padding: '11px 18px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}
          >
            <Plus size={16} />
            <span>Add New Transport</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
        <div style={{ display: 'flex', background: '#f1f5f9', padding: '5px', borderRadius: '10px', gap: '4px', border: '1px solid #e2e8f0' }}>
          {['All', 'Active', 'Inactive'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => { setStatusFilter(status); setCurrentPage(1); }}
              style={{
                padding: '7px 16px',
                fontSize: '12px',
                fontWeight: '600',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                background: statusFilter === status ? '#ffffff' : 'transparent',
                color: statusFilter === status ? '#2563eb' : '#64748b',
                boxShadow: statusFilter === status ? '0 1px 3px 0 rgba(0, 0, 0, 0.1)' : 'none',
              }}
            >
              {status}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '13px', fontWeight: '600', color: '#64748b' }}>Filter Airline:</span>
          <select
            value={selectedAirlineFilter}
            onChange={(e) => { setSelectedAirlineFilter(e.target.value); setCurrentPage(1); }}
            style={{ padding: '9px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', background: '#ffffff', color: '#1e293b', outline: 'none', minWidth: '200px', cursor: 'pointer' }}
          >
            {uniqueAirlines.map((airline, idx) => (
              <option key={idx} value={airline}>
                {airline === 'All' ? `All Airlines (${transports.length})` : airline}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Search Input Bar & Conditional Bulk Action Bar */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '300px' }}>
          <Search size={18} color="#94a3b8" style={{ position: 'absolute', top: '50%', left: '14px', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search by airline, transport name, address, email, or contact number..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            style={{ width: '100%', padding: '11px 14px 11px 42px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none', background: '#ffffff', color: '#1e293b', boxSizing: 'border-box' }}
          />
        </div>

        {selectedIds.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', border: '1px solid #cbd5e1', padding: '6px 12px', borderRadius: '8px', gap: '10px', animation: 'fadeIn 0.2s ease-in-out', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#334155' }}>
              {selectedIds.length} selected
            </span>
            <button
              type="button"
              onClick={handleExportExcel}
              style={{ background: '#ffffff', color: '#334155', border: '1px solid #cbd5e1', padding: '7px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Upload size={14} />
              <span>Export Selected</span>
            </button>
            {/*
            <button
              type="button"
              onClick={confirmBulkDelete}
              style={{ background: '#dc2626', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Trash2 size={14} />
              <span>Delete Selected</span>
            </button>
            */ }
          </div>
        )}
      </div>

      {/* Table Section */}
      <div style={{ background: '#ffffff', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569' }}>
                <th style={{ padding: '14px 18px', fontWeight: '600', width: '40px' }}>
                  <input 
                    type="checkbox" 
                    onChange={handleSelectAll} 
                    checked={isAllCurrentSelected}
                    style={{ cursor: 'pointer' }}
                  />
                </th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}>Airline</th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}>Transport Name</th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}>Address</th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}>Contact Number</th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}>Email Address</th>
                <th style={{ padding: '14px 18px', fontWeight: '600' }}>Status</th>
                <th style={{ padding: '14px 18px', fontWeight: '600', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ padding: '50px', textAlign: 'center', color: '#64748b' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                      <Loader2 size={24} className="animate-spin" color="#2563eb" />
                      <span>Loading transport records...</span>
                    </div>
                  </td>
                </tr>
              ) : currentTransports.length > 0 ? (
                currentTransports.map((item) => {
                  const isActive = item.status === 'Active';
                  const isSelected = selectedIds.includes(item.id);
                  return (
                    <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9', background: isSelected ? '#f0fdf4' : 'transparent', transition: 'background 0.15s' }}>
                      <td style={{ padding: '14px 18px' }}>
                        <input 
                          type="checkbox" 
                          checked={isSelected}
                          onChange={() => handleSelectRow(item.id)}
                          style={{ cursor: 'pointer' }}
                        />
                      </td>
                      <td style={{ padding: '14px 18px', fontWeight: '600', color: '#0f172a' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                          <span>{item.airline || '—'}</span>
                          {item.airline && (
                            <button
                              type="button"
                              onClick={() => handleCopyField(item.id, 'airline', item.airline)}
                              title="Copy Airline"
                              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '2px', color: copiedField.id === item.id && copiedField.field === 'airline' ? '#16a34a' : '#94a3b8' }}
                            >
                              {copiedField.id === item.id && copiedField.field === 'airline' ? <Check size={13} /> : <Copy size={13} />}
                            </button>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '14px 18px', color: '#1e293b', fontWeight: '500' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                          <span>{item.transport_name || '—'}</span>
                          {item.transport_name && (
                            <button
                              type="button"
                              onClick={() => handleCopyField(item.id, 'transport_name', item.transport_name)}
                              title="Copy Transport Name"
                              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '2px', color: copiedField.id === item.id && copiedField.field === 'transport_name' ? '#16a34a' : '#94a3b8' }}
                            >
                              {copiedField.id === item.id && copiedField.field === 'transport_name' ? <Check size={13} /> : <Copy size={13} />}
                            </button>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '14px 18px', color: '#64748b', maxWidth: '220px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                          <span style={{ wordBreak: 'break-word' }}>{item.address || '—'}</span>
                          {item.address && (
                            <button
                              type="button"
                              onClick={() => handleCopyField(item.id, 'address', item.address)}
                              title="Copy Address"
                              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '2px', color: copiedField.id === item.id && copiedField.field === 'address' ? '#16a34a' : '#94a3b8', flexShrink: 0 }}
                            >
                              {copiedField.id === item.id && copiedField.field === 'address' ? <Check size={13} /> : <Copy size={13} />}
                            </button>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '14px 18px', color: '#475569', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                          <span>{item.contact_number || '—'}</span>
                          {item.contact_number && (
                            <button
                              type="button"
                              onClick={() => handleCopyField(item.id, 'contact_number', item.contact_number)}
                              title="Copy Contact Number"
                              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '2px', color: copiedField.id === item.id && copiedField.field === 'contact_number' ? '#16a34a' : '#94a3b8' }}
                            >
                              {copiedField.id === item.id && copiedField.field === 'contact_number' ? <Check size={13} /> : <Copy size={13} />}
                            </button>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '14px 18px', color: '#475569', wordBreak: 'break-word', maxWidth: '220px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                          <span>{item.email_address || '—'}</span>
                          {item.email_address && (
                            <button
                              type="button"
                              onClick={() => handleCopyField(item.id, 'email_address', item.email_address)}
                              title="Copy Email Address"
                              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '2px', color: copiedField.id === item.id && copiedField.field === 'email_address' ? '#16a34a' : '#94a3b8', flexShrink: 0 }}
                            >
                              {copiedField.id === item.id && copiedField.field === 'email_address' ? <Check size={13} /> : <Copy size={13} />}
                            </button>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '14px 18px' }}>
                        <span style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '700', background: isActive ? '#dcfce7' : '#fee2e2', color: isActive ? '#15803d' : '#b91c1c', display: 'inline-block' }}>
                          {item.status}
                        </span>
                      </td>
                      <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', alignItems: 'center' }}>
                          <button
                            type="button"
                            onClick={() => handleCopyAll(item)}
                            title="Copy All Details"
                            style={{ padding: '6px 10px', background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            {copiedId === item.id ? <Check size={13} color="#15803d" /> : <Copy size={13} />}
                            <span>{copiedId === item.id ? 'Copied' : 'Copy All'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(item)}
                            style={{ padding: '6px 10px', background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Edit3 size={13} />
                            <span>Edit</span>
                          </button>
                          {/*
                          <button
                            type="button"
                            onClick={() => confirmDelete(item)}
                            style={{ padding: '6px 10px', background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Trash2 size={13} />
                            <span>Delete</span>
                          </button>
                          */ }
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="8" style={{ padding: '50px', textAlign: 'center', color: '#94a3b8' }}>No transport records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', flexWrap: 'wrap', gap: '15px' }}>
          <span style={{ fontSize: '13px', color: '#64748b' }}>
            Showing page <strong style={{ color: '#0f172a' }}>{currentPage}</strong> of <strong style={{ color: '#0f172a' }}>{totalPages}</strong> ({filteredTransports.length} total entries) {selectedIds.length > 0 && `• ${selectedIds.length} selected`}
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              style={{ padding: '8px 14px', background: currentPage === 1 ? '#f1f5f9' : '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', fontSize: '13px', fontWeight: '500', color: currentPage === 1 ? '#94a3b8' : '#334155', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages || totalPages === 0}
              style={{ padding: '8px 14px', background: (currentPage === totalPages || totalPages === 0) ? '#f1f5f9' : '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: (currentPage === totalPages || totalPages === 0) ? 'not-allowed' : 'pointer', fontSize: '13px', fontWeight: '500', color: (currentPage === totalPages || totalPages === 0) ? '#94a3b8' : '#334155', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: '#ffffff', borderRadius: '16px', maxWidth: '600px', width: '100%', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
            <div style={{ padding: '20px 25px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>
                {editingTransport ? 'Edit Transport Record' : 'Add New Transport Record'}
              </h3>
              <button type="button" onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} style={{ padding: '25px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Airline</label>
                <input
                  type="text"
                  required
                  value={formData.airline}
                  onChange={(e) => setFormData({...formData, airline: e.target.value})}
                  placeholder="e.g. Emirates Airlines"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Transport Name</label>
                <input
                  type="text"
                  required
                  value={formData.transport_name}
                  onChange={(e) => setFormData({...formData, transport_name: e.target.value})}
                  placeholder="e.g. Airport Shuttle Service"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box', outline: 'none' }}
                />
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  placeholder="e.g. Terminal 3, Airport Road"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Contact Number</label>
                <input
                  type="text"
                  value={formData.contact_number}
                  onChange={(e) => setFormData({...formData, contact_number: e.target.value})}
                  placeholder="e.g. +1 800 555 0199"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box', outline: 'none', background: '#fff', cursor: 'pointer' }}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#475569', marginBottom: '6px' }}>Email Address</label>
                <input
                  type="text"
                  value={formData.email_address}
                  onChange={(e) => setFormData({...formData, email_address: e.target.value})}
                  placeholder="e.g. transport@airline.com"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box', outline: 'none' }}
                />
              </div>

              <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{ padding: '10px 18px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '600', color: '#475569', cursor: 'pointer', fontSize: '14px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '10px 18px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Save size={16} />
                  <span>Save Record</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
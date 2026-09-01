import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import * as XLSX from 'xlsx';

export default function HotelDirectorySection({ isAdmin = true, currentUser, onHotelUpdated }) {
  const [hotels, setHotels] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Enhanced Filtering & Navigation States
  const [statusFilter, setStatusFilter] = useState('All'); // 'All', 'Active', 'Inactive'
  const [airlineFilter, setAirlineFilter] = useState(''); // Selected airline dropdown filter

  // Available unique airlines and their corresponding active counts
  const [airlineOptions, setAirlineOptions] = useState([]);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [pageSize, setPageSize] = useState(10); // Dynamic rows-per-page selector

  // Bulk Selection States
  const [selectedIds, setSelectedIds] = useState([]);

  // Copy feedback state tracking which cell/value was copied
  const [copiedKey, setCopiedKey] = useState(null);

  // Inline Editing States
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    airline_name: '',
    hotel_name: '',
    hotel_address: '',
    contact_number: '',
    email_address: '',
    status: 'Active'
  });
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Custom Modals State for Delete Confirmation & Bulk Actions
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, hotelName: '', isBulk: false });
  const [successModal, setSuccessModal] = useState({ isOpen: false, message: '' });

  // Internal audit logging helper targeting audit_trail
  const logAuditAction = async (actionType, tableName, recordName, details) => {
    try {
      await supabase.from('audit_trail').insert({
        action_type: actionType,
        table_name: tableName,
        record_name: recordName,
        actor_name: currentUser?.name || currentUser?.employee_name || currentUser?.user_metadata?.full_name || 'System User',
        actor_eid: currentUser?.eid || currentUser?.id || currentUser?.employee_id || 'SYS-001',
        actor_role: currentUser?.role || (isAdmin ? 'Admin' : 'Employee'),
        details: details
      });
    } catch (err) {
      console.error('Failed to log audit trail entry:', err);
    }
  };

  // Fetch unique airlines with counts on mount or data changes
  useEffect(() => {
    fetchAirlineList();
  }, []);

  useEffect(() => {
    fetchHotels(currentPage, pageSize, searchQuery, statusFilter, airlineFilter);
    setSelectedIds([]); // Clear selection on filter changes
  }, [currentPage, pageSize, searchQuery, statusFilter, airlineFilter]);

  async function fetchAirlineList() {
    try {
      const { data, error } = await supabase
        .from('hotel_directory')
        .select('airline_name');

      if (error) throw error;

      const countsMap = {};
      (data || []).forEach(row => {
        const name = row.airline_name ? row.airline_name.trim() : '';
        if (name) {
          countsMap[name] = (countsMap[name] || 0) + 1;
        }
      });

      const formatted = Object.keys(countsMap)
        .sort((a, b) => a.localeCompare(b))
        .map(name => ({
          name,
          count: countsMap[name]
        }));

      setAirlineOptions(formatted);
    } catch (err) {
      console.error('Error fetching airline list:', err.message);
    }
  }

  async function fetchHotels(page, size, query, status, airline) {
    try {
      setLoading(true);
      const from = (page - 1) * size;
      const to = from + size - 1;

      let dbQuery = supabase
        .from('hotel_directory')
        .select('*', { count: 'exact' });

      if (status && status !== 'All') {
        dbQuery = dbQuery.eq('status', status);
      }

      if (airline && airline.trim() !== '') {
        dbQuery = dbQuery.ilike('airline_name', airline.trim());
      }

      if (query && query.trim() !== '') {
        const q = query.trim();
        dbQuery = dbQuery.or(`airline_name.ilike.%${q}%,hotel_name.ilike.%${q}%,hotel_address.ilike.%${q}%,contact_number.ilike.%${q}%,email_address.ilike.%${q}%`);
      }

      const { data, count, error } = await dbQuery
        .order('id', { ascending: true })
        .range(from, to);

      if (error) throw error;

      setHotels(data || []);
      setTotalCount(count || 0);
    } catch (error) {
      console.error('Error fetching hotels:', error.message);
    } finally {
      setLoading(false);
    }
  }

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (status) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const handleAirlineDropdownChange = (e) => {
    setAirlineFilter(e.target.value);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (e) => {
    setPageSize(Number(e.target.value));
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(totalCount / pageSize) || 1;

  // Checkbox Selection Handlers
  const handleSelectAllCurrent = (e) => {
    if (e.target.checked) {
      const currentIds = hotels.map(h => h.id);
      setSelectedIds(prev => Array.from(new Set([...prev, ...currentIds])));
    } else {
      const currentIds = hotels.map(h => h.id);
      setSelectedIds(prev => prev.filter(id => !currentIds.includes(id)));
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const isAllCurrentSelected = hotels.length > 0 && hotels.every(h => selectedIds.includes(h.id));

  const handleCopy = (text, uniqueKey) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(uniqueKey);
      setTimeout(() => {
        setCopiedKey(null);
      }, 1500);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  };

  const handleCopyEntireRow = (hotel, uniqueKey) => {
    const rowText = [
      `Airline: ${hotel.airline_name || '—'}`,
      `Hotel Name: ${hotel.hotel_name || '—'}`,
      `Address: ${hotel.hotel_address || '—'}`,
      `Contact Number: ${hotel.contact_number || '—'}`,
      `Email Address: ${hotel.email_address || '—'}`,
      `Status: ${hotel.status || 'Active'}`
    ].join('\n');

    navigator.clipboard.writeText(rowText).then(() => {
      setCopiedKey(uniqueKey);
      setTimeout(() => setCopiedKey(null), 1500);
    });
  };

  const handleBulkMarkInactive = async () => {
    if (selectedIds.length === 0) return;
    try {
      const { error } = await supabase
        .from('hotel_directory')
        .update({ status: 'Inactive' })
        .in('id', selectedIds);

      if (error) throw error;

      await logAuditAction(
        'UPDATE',
        'hotel_directory',
        'Multiple Hotels',
        `Marked ${selectedIds.length} hotels as Inactive`
      );

      fetchHotels(currentPage, pageSize, searchQuery, statusFilter, airlineFilter);
      fetchAirlineList();
      if (onHotelUpdated) await onHotelUpdated();
      setSelectedIds([]);
      setSuccessModal({ isOpen: true, message: `Successfully marked ${selectedIds.length} hotels as Inactive.` });
      setTimeout(() => setSuccessModal({ isOpen: false, message: '' }), 2000);
    } catch (err) {
      alert('Error updating selected hotels: ' + err.message);
    }
  };

  const handleBulkExportExcel = () => {
    if (selectedIds.length === 0) return;
    const selectedData = hotels
      .filter(h => selectedIds.includes(h.id))
      .map(h => ({
        'Airline': h.airline_name,
        'Hotel Name': h.hotel_name,
        'Address': h.hotel_address,
        'Contact Number': h.contact_number,
        'Email Address': h.email_address,
        'Status': h.status || 'Active'
      }));

    const worksheet = XLSX.utils.json_to_sheet(selectedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'SelectedHotels');
    XLSX.writeFile(workbook, 'Selected_Hotel_Directory.xlsx');
  };

  const handleStartEdit = (hotel) => {
    setEditingId(hotel.id);
    setEditForm({
      airline_name: hotel.airline_name || '',
      hotel_name: hotel.hotel_name || '',
      hotel_address: hotel.hotel_address || '',
      contact_number: hotel.contact_number || '',
      email_address: hotel.email_address || '',
      status: hotel.status || 'Active'
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleSaveEdit = async (id) => {
    try {
      setSavingId(id);
      
      const { data, error } = await supabase
        .from('hotel_directory')
        .update({
          airline_name: editForm.airline_name,
          hotel_name: editForm.hotel_name,
          hotel_address: editForm.hotel_address,
          contact_number: editForm.contact_number,
          email_address: editForm.email_address,
          status: editForm.status
        })
        .eq('id', id)
        .select();

      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error('No rows were updated. Check RLS permissions.');
      }

      await logAuditAction(
        'UPDATE',
        'hotel_directory',
        editForm.hotel_name || 'Hotel Record',
        `Updated hotel details for ${editForm.hotel_name} under airline ${editForm.airline_name}`
      );

      setEditingId(null);
      fetchHotels(currentPage, pageSize, searchQuery, statusFilter, airlineFilter);
      fetchAirlineList();
      if (onHotelUpdated) await onHotelUpdated();

      setSuccessModal({ isOpen: true, message: 'Hotel changes have been saved and recorded successfully.' });
      setTimeout(() => setSuccessModal({ isOpen: false, message: '' }), 2000);
    } catch (error) {
      console.error('Error updating hotel info:', error.message || error);
      alert(`Failed to update details: ${error.message || error}`);
    } finally {
      setSavingId(null);
    }
  };

  const confirmDeleteClick = (id, hotelName) => {
    setDeleteModal({ isOpen: true, id, hotelName: hotelName || 'this hotel', isBulk: false });
  };

  const confirmBulkDeleteClick = () => {
    if (selectedIds.length === 0) return;
    setDeleteModal({ isOpen: true, id: null, hotelName: `${selectedIds.length} selected hotels`, isBulk: true });
  };

  const handleDeleteConfirm = async () => {
    const { id, isBulk, hotelName } = deleteModal;

    try {
      setDeleteModal({ isOpen: false, id: null, hotelName: '', isBulk: false });

      if (isBulk) {
        const { error } = await supabase
          .from('hotel_directory')
          .delete()
          .in('id', selectedIds);

        if (error) throw error;

        await logAuditAction(
          'DELETE',
          'hotel_directory',
          'Multiple Hotels',
          `Deleted ${selectedIds.length} hotel records`
        );

        setSelectedIds([]);
        fetchHotels(currentPage, pageSize, searchQuery, statusFilter, airlineFilter);
        fetchAirlineList();
        if (onHotelUpdated) await onHotelUpdated();
        setSuccessModal({ isOpen: true, message: `Successfully deleted ${selectedIds.length} hotels.` });
      } else {
        if (!id) return;
        setDeletingId(id);
        const { error } = await supabase
          .from('hotel_directory')
          .delete()
          .eq('id', id);

        if (error) throw error;

        await logAuditAction(
          'DELETE',
          'hotel_directory',
          hotelName,
          `Deleted hotel record: ${hotelName}`
        );

        fetchHotels(currentPage, pageSize, searchQuery, statusFilter, airlineFilter);
        fetchAirlineList();
        if (onHotelUpdated) await onHotelUpdated();
        setSuccessModal({ isOpen: true, message: 'Successfully deleted hotel.' });
      }

      setTimeout(() => setSuccessModal({ isOpen: false, message: '' }), 2000);
    } catch (error) {
      alert(`Failed to delete hotel: ${error.message || error}`);
    } finally {
      setDeletingId(null);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const reader = new FileReader();

    reader.onload = async (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        let targetSheetName = workbook.SheetNames.includes('Data') ? 'Data' : workbook.SheetNames[0];
        
        const worksheet = workbook.Sheets[targetSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        const formattedRows = jsonData
          .map((row) => ({
            airline_name: String(row['Airline'] || row['airline_name'] || '').trim(),
            hotel_name: String(row['Hotel Name'] || row['hotel_name'] || '').trim(),
            hotel_address: String(row['Address'] || row['Hotel Address'] || row['hotel_address'] || '').trim(),
            contact_number: String(row['Contact Number'] || row['contact_number'] || '').trim(),
            email_address: String(row['Email Address'] || row['email_address'] || '').trim(),
            status: 'Active'
          }))
          .filter(row => row.airline_name !== '' && row.airline_name.toLowerCase() !== 'airline');

        if (formattedRows.length === 0) {
          alert('No valid data found in the uploaded Excel file.');
          setUploading(false);
          return;
        }

        const batchSize = 50;
        for (let i = 0; i < formattedRows.length; i += batchSize) {
          const batch = formattedRows.slice(i, i + batchSize);
          const { error } = await supabase.from('hotel_directory').insert(batch);
          if (error) throw error;
        }

        await logAuditAction(
          'EXCEL_IMPORT',
          'hotel_directory',
          file.name,
          `Imported ${formattedRows.length} hotel records via Excel upload`
        );

        setCurrentPage(1);
        fetchHotels(1, pageSize, searchQuery, statusFilter, airlineFilter);
        fetchAirlineList();
        if (onHotelUpdated) await onHotelUpdated();

        setSuccessModal({ isOpen: true, message: `Successfully imported ${formattedRows.length} hotels!` });
        setTimeout(() => setSuccessModal({ isOpen: false, message: '' }), 2500);
      } catch (err) {
        alert('Error importing file: ' + err.message);
      } finally {
        setUploading(false);
        e.target.value = null;
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const highlightMatch = (text, query) => {
    if (!text || !query.trim()) return text;
    const searchTerms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (searchTerms.length === 0) return text;

    const escapedTerms = searchTerms.map(term => term.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'));
    const regex = new RegExp(`(${escapedTerms.join('|')})`, 'gi');

    const parts = text.toString().split(regex);
    return parts.map((part, index) => {
      const isMatch = searchTerms.some(term => part.toLowerCase() === term);
      return isMatch ? (
        <mark key={index} style={{ backgroundColor: '#fef08a', color: '#1e293b', padding: '0 2px', borderRadius: '2px' }}>
          {part}
        </mark>
      ) : (
        part
      );
    });
  };

  const CopyCell = ({ text, uniqueKey, isHighlighted = false }) => {
    const isCopied = copiedKey === uniqueKey;

    return (
      <div 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          gap: '8px',
          position: 'relative'
        }}
      >
        <span style={{ wordBreak: 'break-all', flex: 1 }}>
          {isHighlighted ? highlightMatch(text, searchQuery) : (text || '—')}
        </span>
        {text && (
          <button
            type="button"
            onClick={() => handleCopy(text, uniqueKey)}
            title="Copy to clipboard"
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '2px 5px',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isCopied ? '#38a169' : '#a0aec0',
              transition: 'color 0.2s',
              flexShrink: 0
            }}
          >
            {isCopied ? (
              <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#38a169' }}>Copied!</span>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            )}
          </button>
        )}
      </div>
    );
  };

  return (
    <div style={{ position: 'relative' }}>
      
      {/* Enhanced Filtering & Navigation Header Section */}
      <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', marginBottom: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        
        {/* Top Row: Status Filter Tabs & Import Button */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
          
          {/* Status Filter Toggle Tabs */}
          <div style={{ display: 'flex', background: '#edf2f7', padding: '3px', borderRadius: '6px', gap: '2px' }}>
            {['All', 'Active', 'Inactive'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => handleStatusFilterChange(status)}
                style={{
                  padding: '6px 14px',
                  fontSize: '13px',
                  fontWeight: statusFilter === status ? 'bold' : '500',
                  background: statusFilter === status ? '#ffffff' : 'transparent',
                  color: statusFilter === status ? '#2b6cb0' : '#4a5568',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  boxShadow: statusFilter === status ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Import Excel Button & Total Counter Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              padding: '8px 14px',
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              fontSize: '13px',
              color: '#4a5568',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <span>Total Entries:</span>
              <strong style={{ color: '#2b6cb0' }}>{totalCount}</strong>
            </div>

            {isAdmin && (
              <label style={{
                padding: '9px 16px',
                background: '#2b6cb0',
                color: '#fff',
                borderRadius: '6px',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '13px',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
              }}>
                {uploading ? 'Importing...' : '📁 Import Excel File'}
                <input 
                  type="file" 
                  accept=".xlsx, .xls, .csv" 
                  onChange={handleFileUpload} 
                  style={{ display: 'none' }} 
                  disabled={uploading}
                />
              </label>
            )}
          </div>
        </div>

        {/* Second Row: Airline Dropdown Selector with Counts & Global Search Bar */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          
          {/* Airline Dropdown with Counts */}
          <div style={{ flex: '1 1 240px', minWidth: '220px' }}>
            <select
              value={airlineFilter}
              onChange={handleAirlineDropdownChange}
              style={{
                width: '100%',
                padding: '10px 14px',
                fontSize: '14px',
                borderRadius: '6px',
                border: '1px solid #cbd5e0',
                background: '#ffffff',
                color: '#2d3748',
                boxSizing: 'border-box',
                cursor: 'pointer'
              }}
            >
              <option value="">All Airlines ({airlineOptions.reduce((acc, curr) => acc + curr.count, 0)})</option>
              {airlineOptions.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name} ({item.count})
                </option>
              ))}
            </select>
          </div>

          {/* Global Search Bar */}
          <div style={{ flex: '2 1 300px', minWidth: '240px' }}>
            <input
              type="text"
              placeholder="Search airline, hotel, address, contact, or email..."
              value={searchQuery}
              onChange={handleSearchChange}
              style={{ width: '100%', padding: '10px 14px', fontSize: '14px', borderRadius: '6px', border: '1px solid #cbd5e0', background: '#ffffff', color: '#2d3748', boxSizing: 'border-box' }}
            />
          </div>

        </div>

      </div>

      {/* Bulk Action Floating Toolbar */}
      {selectedIds.length > 0 && (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#ebf8ff',
          border: '1px solid #bee3f8',
          borderRadius: '6px',
          padding: '10px 16px',
          marginBottom: '15px',
          fontSize: '13px',
          color: '#2b6cb0'
        }}>
          <div>
            <strong>{selectedIds.length}</strong> hotel(s) selected
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={handleBulkExportExcel}
              style={{ padding: '6px 12px', background: '#3182ce', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              📥 Export Selected to Excel
            </button>
            <button
              type="button"
              onClick={handleBulkMarkInactive}
              style={{ padding: '6px 12px', background: '#d69e2e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              Mark Inactive
            </button>
            {/*
            {isAdmin && (
              <button
                type="button"
                onClick={confirmBulkDeleteClick}
                style={{ padding: '6px 12px', background: '#e53e3e', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Delete Selected
              </button>
            )}
            */}
          </div>
        </div>
      )}

      {/* Table Wrapper */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#718096' }}>Loading hotels from database...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
              <thead>
                <tr style={{ background: '#edf2f7', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
                  <th style={{ padding: '12px 10px', width: '40px', textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={isAllCurrentSelected}
                      onChange={handleSelectAllCurrent}
                      style={{ cursor: 'pointer' }}
                    />
                  </th>
                  <th style={{ padding: '12px 15px' }}>Airline</th>
                  <th style={{ padding: '12px 15px' }}>Hotel Name</th>
                  <th style={{ padding: '12px 15px' }}>Address</th>
                  <th style={{ padding: '12px 15px' }}>Contact Number</th>
                  <th style={{ padding: '12px 15px' }}>Email Address</th>
                  <th style={{ padding: '12px 15px' }}>Status</th>
                  <th style={{ padding: '12px 15px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {hotels.length > 0 ? (
                  hotels.map((hotel) => {
                    const isEditing = editingId === hotel.id;
                    const isDeleting = deletingId === hotel.id;
                    const isSelected = selectedIds.includes(hotel.id);

                    return (
                      <tr key={hotel.id} style={{ borderBottom: '1px solid #e2e8f0', background: isEditing ? '#fffaf0' : isSelected ? '#f7fafc' : 'transparent', opacity: isDeleting ? 0.5 : 1 }}>
                        {/* Checkbox */}
                        <td style={{ padding: '12px 10px', textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleSelectRow(hotel.id)}
                            style={{ cursor: 'pointer' }}
                          />
                        </td>

                        {/* Airline */}
                        <td style={{ padding: '12px 15px', fontWeight: 'bold', color: '#2d3748' }}>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editForm.airline_name}
                              onChange={(e) => setEditForm({ ...editForm, airline_name: e.target.value })}
                              style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e0', fontSize: '13px' }}
                            />
                          ) : (
                            <CopyCell text={hotel.airline_name} uniqueKey={`airline-${hotel.id}`} isHighlighted={true} />
                          )}
                        </td>

                        {/* Hotel Name */}
                        <td style={{ padding: '12px 15px', color: '#2d3748' }}>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editForm.hotel_name}
                              onChange={(e) => setEditForm({ ...editForm, hotel_name: e.target.value })}
                              style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e0', fontSize: '13px' }}
                            />
                          ) : (
                            <CopyCell text={hotel.hotel_name} uniqueKey={`hotel-${hotel.id}`} isHighlighted={true} />
                          )}
                        </td>

                        {/* Hotel Address */}
                        <td style={{ padding: '12px 15px', color: '#4a5568', fontSize: '13px' }}>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editForm.hotel_address}
                              onChange={(e) => setEditForm({ ...editForm, hotel_address: e.target.value })}
                              style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e0', fontSize: '13px' }}
                            />
                          ) : (
                            <CopyCell text={hotel.hotel_address} uniqueKey={`address-${hotel.id}`} isHighlighted={true} />
                          )}
                        </td>

                        {/* Contact Number */}
                        <td style={{ padding: '12px 15px', color: '#4a5568' }}>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editForm.contact_number}
                              onChange={(e) => setEditForm({ ...editForm, contact_number: e.target.value })}
                              style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e0', fontSize: '13px' }}
                            />
                          ) : (
                            <CopyCell text={hotel.contact_number} uniqueKey={`contact-${hotel.id}`} isHighlighted={true} />
                          )}
                        </td>

                        {/* Email Address */}
                        <td style={{ padding: '12px 15px', color: '#4a5568', wordBreak: 'break-all' }}>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editForm.email_address}
                              onChange={(e) => setEditForm({ ...editForm, email_address: e.target.value })}
                              style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e0', fontSize: '13px' }}
                            />
                          ) : (
                            <CopyCell text={hotel.email_address} uniqueKey={`email-${hotel.id}`} isHighlighted={true} />
                          )}
                        </td>

                        {/* Status */}
                        <td style={{ padding: '12px 15px' }}>
                          {isEditing ? (
                            <select
                              value={editForm.status}
                              onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                              style={{ padding: '6px', borderRadius: '4px', border: '1px solid #cbd5e0', fontSize: '13px' }}
                            >
                              <option value="Active">Active</option>
                              <option value="Inactive">Inactive</option>
                            </select>
                          ) : (
                            <span
                              style={{
                                padding: '3px 8px',
                                borderRadius: '12px',
                                fontSize: '11px',
                                fontWeight: 'bold',
                                background: hotel.status === 'Inactive' ? '#fed7d7' : '#c6f6d5',
                                color: hotel.status === 'Inactive' ? '#9b2c2c' : '#22543d',
                                textTransform: 'uppercase'
                              }}
                            >
                              {hotel.status || 'Active'}
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td style={{ padding: '12px 15px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                          {isEditing ? (
                            <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(hotel.id)}
                                disabled={savingId === hotel.id}
                                style={{ padding: '5px 10px', background: '#3182ce', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}
                              >
                                {savingId === hotel.id ? 'Saving...' : 'Save'}
                              </button>
                              <button
                                type="button"
                                onClick={handleCancelEdit}
                                disabled={savingId === hotel.id}
                                style={{ padding: '5px 10px', background: '#e2e8f0', color: '#4a5568', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                              <button
                                type="button"
                                onClick={() => handleStartEdit(hotel)}
                                style={{ padding: '5px 12px', background: '#edf2f7', color: '#2d3748', border: '1px solid #cbd5e0', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' }}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopyEntireRow(hotel, `row-${hotel.id}`)}
                                style={{ padding: '5px 10px', background: '#ebf8ff', color: '#2b6cb0', border: '1px solid #bee3f8', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                                title="Copy Entire Row"
                              >
                                {copiedKey === `row-${hotel.id}` ? 'Copied!' : '📋'}
                              </button>
                              {/*
                              {isAdmin && (
                                <button
                                  type="button"
                                  onClick={() => confirmDeleteClick(hotel.id, hotel.hotel_name)}
                                  disabled={isDeleting}
                                  style={{ padding: '5px 10px', background: '#fed7d7', color: '#9b2c2c', border: '1px solid #feb2b2', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' }}
                                >
                                  {isDeleting ? 'Deleting...' : 'Delete'}
                                </button>
                              )}
                              */}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" style={{ padding: '40px', textAlign: 'center', color: '#718096' }}>
                      No hotels found matching your search or filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination & Rows-Per-Page Footer Controls */}
        {!loading && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 20px', borderTop: '1px solid #e2e8f0', background: '#f7fafc', flexWrap: 'wrap', gap: '12px' }}>
            
            {/* Left: Rows Per Page Selector & Info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', fontSize: '13px', color: '#718096' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>Rows per page:</span>
                <select
                  value={pageSize}
                  onChange={handlePageSizeChange}
                  style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', color: '#2d3748', fontSize: '13px' }}
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>
              <span>
                Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({totalCount} entries)
              </span>
            </div>

            {/* Right: Next / Previous Buttons */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                style={{
                  padding: '6px 12px',
                  background: currentPage === 1 ? '#edf2f7' : '#fff',
                  border: '1px solid #cbd5e0',
                  borderRadius: '4px',
                  color: currentPage === 1 ? '#a0aec0' : '#2d3748',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  fontSize: '13px'
                }}
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage >= totalPages}
                style={{
                  padding: '6px 12px',
                  background: currentPage >= totalPages ? '#edf2f7' : '#fff',
                  border: '1px solid #cbd5e0',
                  borderRadius: '4px',
                  color: currentPage >= totalPages ? '#a0aec0' : '#2d3748',
                  cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  fontSize: '13px'
                }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Custom In-App Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999
        }}>
          <div style={{
            background: '#ffffff',
            padding: '30px',
            borderRadius: '12px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
            width: '100%',
            maxWidth: '400px',
            textAlign: 'center'
          }}>
            <div style={{
              width: '50px',
              height: '50px',
              borderRadius: '50%',
              background: '#fed7d7',
              color: '#9b2c2c',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 15px auto',
              fontSize: '24px',
              fontWeight: 'bold'
            }}>
              !
            </div>
            <h3 style={{ margin: '0 0 10px 0', color: '#2d3748', fontSize: '18px' }}>Are you sure?</h3>
            <p style={{ margin: '0 0 20px 0', color: '#718096', fontSize: '14px', lineHeight: '1.5' }}>
              Are you sure you want to delete <strong>{deleteModal.hotelName}</strong>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setDeleteModal({ isOpen: false, id: null, hotelName: '', isBulk: false })}
                style={{
                  padding: '10px 20px',
                  background: '#edf2f7',
                  border: '1px solid #cbd5e0',
                  borderRadius: '6px',
                  color: '#4a5568',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '14px',
                  flex: 1
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                style={{
                  padding: '10px 20px',
                  background: '#e53e3e',
                  border: 'none',
                  borderRadius: '6px',
                  color: '#fff',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '14px',
                  flex: 1
                }}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Success Notification Popup */}
      {successModal.isOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0, 0, 0, 0.4)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999
        }}>
          <div style={{
            background: '#ffffff',
            padding: '40px 30px',
            borderRadius: '16px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
            width: '100%',
            maxWidth: '380px',
            textAlign: 'center'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: '#c6f6d5',
              color: '#22543d',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px auto'
            }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <h3 style={{ margin: '0 0 10px 0', color: '#1a202c', fontSize: '20px' }}>Success!</h3>
            <p style={{ margin: 0, color: '#718096', fontSize: '14px', lineHeight: '1.5' }}>
              {successModal.message}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

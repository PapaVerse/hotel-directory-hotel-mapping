import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import * as XLSX from 'xlsx';

export default function HotelDirectorySection({ searchQuery, setSearchQuery, loading, filteredHotels, onHotelUpdated, currentUser }) {
  // Enhanced Filter States
  const [statusFilter, setStatusFilter] = useState('All'); // 'All', 'Active', 'Inactive'
  const [selectedAirline, setSelectedAirline] = useState('All');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Bulk Selection States
  const [selectedIds, setSelectedIds] = useState([]);

  // Uploading state for Excel import
  const [uploading, setUploading] = useState(false);

  // Copy feedback state tracking which cell/value or row was copied
  const [copiedKey, setCopiedKey] = useState(null);

  // Inline Editing States
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    hotel_name: '',
    hotel_address: '',
    contact_number: '',
    email_address: '',
    status: 'Active'
  });
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Custom In-App Modal State for Delete Confirmation (supports bulk or single)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, hotelName: '', isBulk: false });

  // Custom Success Notification State
  const [successModal, setSuccessModal] = useState({ isOpen: false, message: '' });

  // Internal audit logging helper targeting audit_trail with dynamic user session resolution
  const logAuditAction = async (actionType, tableName, recordName, details) => {
    try {
      await supabase.from('audit_trail').insert({
        action_type: actionType,
        table_name: tableName,
        record_name: recordName,
        actor_name: currentUser?.name || currentUser?.employee_name || currentUser?.user_metadata?.full_name || 'System User',
        actor_eid: currentUser?.eid || currentUser?.id || currentUser?.employee_id || 'SYS-001',
        actor_role: currentUser?.role || 'Employee',
        details: details
      });
    } catch (err) {
      console.error('Failed to log audit trail entry:', err);
    }
  };

  // Reset to page 1 and clear row selections whenever search query or filters change
  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [searchQuery, statusFilter, selectedAirline]);

  // Extract unique airlines with counts for the dynamic dropdown filter
  const airlineCounts = filteredHotels.reduce((acc, hotel) => {
    const airline = hotel.airline_name || 'Unassigned';
    acc[airline] = (acc[airline] || 0) + 1;
    return acc;
  }, {});

  const uniqueAirlines = Object.keys(airlineCounts).sort();

  // Apply Status & Airline filters on top of incoming filteredHotels
  const fullyFilteredHotels = filteredHotels.filter(hotel => {
    const matchesStatus = 
      statusFilter === 'All' ? true : (hotel.status || 'Active') === statusFilter;
    const matchesAirline = 
      selectedAirline === 'All' ? true : (hotel.airline_name || 'Unassigned') === selectedAirline;
    return matchesStatus && matchesAirline;
  });

  const totalPages = Math.ceil(fullyFilteredHotels.length / pageSize) || 1;
  
  // Slice fully filtered hotels for the current page
  const startIndex = (currentPage - 1) * pageSize;
  const currentHotels = fullyFilteredHotels.slice(startIndex, startIndex + pageSize);

  // Checkbox Selection Handlers
  const handleSelectAllCurrent = (e) => {
    if (e.target.checked) {
      const currentIds = currentHotels.map(h => h.id);
      setSelectedIds(prev => Array.from(new Set([...prev, ...currentIds])));
    } else {
      const currentIds = currentHotels.map(h => h.id);
      setSelectedIds(prev => prev.filter(id => !currentIds.includes(id)));
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const isAllCurrentSelected = currentHotels.length > 0 && currentHotels.every(h => selectedIds.includes(h.id));

  // Copy handler function for single cells or fields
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

  // One-Click "Copy All Row Info" for folio follow-ups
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
      setTimeout(() => {
        setCopiedKey(null);
      }, 1500);
    }).catch(err => {
      console.error('Failed to copy row info: ', err);
    });
  };

  // Bulk Actions: Mark Selected Inactive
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

      if (onHotelUpdated) await onHotelUpdated();
      setSelectedIds([]);
      setSuccessModal({ isOpen: true, message: `Successfully marked ${selectedIds.length} hotels as Inactive.` });
      setTimeout(() => setSuccessModal({ isOpen: false, message: '' }), 2000);
    } catch (err) {
      alert('Error updating selected hotels: ' + err.message);
    }
  };

  // Bulk Actions: Export Selected to Excel
  const handleBulkExportExcel = () => {
    if (selectedIds.length === 0) return;
    const selectedData = filteredHotels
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

  // Handles updating the record in Supabase and refreshing parent state instantly
  const handleSaveEdit = async (id) => {
    try {
      setSavingId(id);
      
      const { data, error } = await supabase
        .from('hotel_directory')
        .update({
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
        throw new Error('No rows were updated. Check if the ID exists or if Row Level Security (RLS) policies permit updates.');
      }

      const updatedHotelName = editForm.hotel_name;
      await logAuditAction(
        'UPDATE',
        'hotel_directory',
        updatedHotelName,
        `Updated hotel details for ${updatedHotelName}`
      );

      setEditingId(null);
      
      if (onHotelUpdated) {
        await onHotelUpdated(); 
      }
      
      setSuccessModal({ isOpen: true, message: 'Hotel changes have been saved successfully.' });
      setTimeout(() => setSuccessModal({ isOpen: false, message: '' }), 2000);

    } catch (error) {
      console.error('Error updating hotel info in Supabase:', error.message || error);
      alert(`Failed to update details in Supabase: ${error.message || error}`);
    } finally {
      setSavingId(null);
    }
  };

  // Trigger custom delete modal for single or bulk deletion
  const confirmDeleteClick = (id, hotelName) => {
    setDeleteModal({ isOpen: true, id, hotelName: hotelName || 'this hotel', isBulk: false });
  };

  const confirmBulkDeleteClick = () => {
    if (selectedIds.length === 0) return;
    setDeleteModal({ isOpen: true, id: null, hotelName: `${selectedIds.length} selected hotels`, isBulk: true });
  };

  // Handles deleting records from Supabase and refreshing parent state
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
        const count = selectedIds.length;

        await logAuditAction(
          'DELETE',
          'hotel_directory',
          'Multiple Hotels',
          `Deleted ${count} hotel records`
        );

        setSelectedIds([]);
        if (onHotelUpdated) await onHotelUpdated();
        setSuccessModal({ isOpen: true, message: `Successfully deleted ${count} hotels.` });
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

        if (onHotelUpdated) await onHotelUpdated();
        setSuccessModal({ isOpen: true, message: 'Successfully deleted hotel.' });
      }

      setTimeout(() => setSuccessModal({ isOpen: false, message: '' }), 2000);

    } catch (error) {
      console.error('Error deleting hotel from Supabase:', error.message || error);
      alert(`Failed to delete hotel: ${error.message || error}`);
    } finally {
      setDeletingId(null);
    }
  };

  // Excel File Upload & Supabase Batch Import Handler
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const reader = new FileReader();

    reader.onload = async (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        
        let targetSheetName = workbook.SheetNames[0];
        if (workbook.SheetNames.includes('Data')) {
          targetSheetName = 'Data';
        }
        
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
          alert('No valid data found in the uploaded Excel file. Make sure your columns are named Airline, Hotel Name, Address, Contact Number, Email Address.');
          setUploading(false);
          return;
        }

        const batchSize = 50;
        for (let i = 0; i < formattedRows.length; i += batchSize) {
          const batch = formattedRows.slice(i, i + batchSize);
          const { error } = await supabase
            .from('hotel_directory')
            .insert(batch);

          if (error) throw error;
        }

        await logAuditAction(
          'EXCEL_IMPORT',
          'hotel_directory',
          file.name,
          `Imported ${formattedRows.length} hotel records via Excel upload`
        );

        if (onHotelUpdated) {
          await onHotelUpdated();
        }

        setSuccessModal({ isOpen: true, message: `Successfully imported ${formattedRows.length} hotels into Supabase!` });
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

  // Reusable Copyable Cell Component (supports highlighting for airline, name, address, email, contact)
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
          {isHighlighted ? highlightText(text, searchQuery) : (text || '—')}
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

  // Helper function to highlight matching words individually
  const highlightText = (text, query) => {
    if (!text) return '';
    if (!query.trim()) return text;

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

  return (
    <div style={{ position: 'relative' }}>
      {/* Enhanced Filters & Navigation Header Controls */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
        
        {/* Row 1: Status Filter Tabs & Airline Dropdown with Counts */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', alignItems: 'center', justifyContent: 'space-between' }}>
          
          {/* Status Filter Toggle Tabs */}
          <div style={{ display: 'flex', background: '#edf2f7', padding: '4px', borderRadius: '6px', gap: '4px' }}>
            {['All', 'Active', 'Inactive'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                style={{
                  padding: '6px 14px',
                  fontSize: '13px',
                  fontWeight: '600',
                  borderRadius: '4px',
                  border: 'none',
                  cursor: 'pointer',
                  background: statusFilter === status ? '#fff' : 'transparent',
                  color: statusFilter === status ? '#2b6cb0' : '#4a5568',
                  boxShadow: statusFilter === status ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                  transition: 'all 0.2s'
                }}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Airline Quick-Filter Dropdown with Record Counts */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '13px', fontWeight: '600', color: '#4a5568' }}>Filter Airline:</span>
            <select
              value={selectedAirline}
              onChange={(e) => setSelectedAirline(e.target.value)}
              style={{
                padding: '8px 12px',
                fontSize: '13px',
                borderRadius: '6px',
                border: '1px solid #cbd5e0',
                background: '#fff',
                color: '#2d3748',
                fontWeight: '500',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="All">All Airlines ({filteredHotels.length})</option>
              {uniqueAirlines.map(airline => (
                <option key={airline} value={airline}>
                  {airline} ({airlineCounts[airline]})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 2: Search Bar, Total Entry Badge, & Import Excel Button */}
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search by airline, hotel name, address, email, or contact number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ flex: 1, minWidth: '260px', padding: '12px 15px', fontSize: '15px', borderRadius: '6px', border: '1px solid #cbd5e0', background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.02)', boxSizing: 'border-box' }}
          />
          
          {/* Total Entries Counter Badge */}
          <div style={{
            padding: '12px 16px',
            background: '#f7fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            fontSize: '14px',
            color: '#4a5568',
            whiteSpace: 'nowrap',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
          }}>
            <span>Showing:</span>
            <strong style={{ color: '#2b6cb0' }}>{fullyFilteredHotels.length}</strong>
          </div>

          <label style={{
            padding: '12px 20px',
            background: '#2b6cb0',
            color: '#fff',
            borderRadius: '6px',
            fontWeight: 'bold',
            cursor: 'pointer',
            fontSize: '14px',
            whiteSpace: 'nowrap',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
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
        </div>

        {/* Row 3: Bulk Actions Toolbar (Appears when rows are selected) */}
        {selectedIds.length > 0 && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#ebf8ff',
            border: '1px solid #bee3f8',
            padding: '10px 16px',
            borderRadius: '6px',
            fontSize: '13px',
            color: '#2b6cb0'
          }}>
            <div style={{ fontWeight: '600' }}>
              {selectedIds.length} hotel(s) selected
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={handleBulkMarkInactive}
                style={{
                  padding: '6px 12px',
                  background: '#fff',
                  border: '1px solid #cbd5e0',
                  borderRadius: '4px',
                  color: '#4a5568',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                Mark Inactive
              </button>
              <button
                type="button"
                onClick={handleBulkExportExcel}
                style={{
                  padding: '6px 12px',
                  background: '#fff',
                  border: '1px solid #cbd5e0',
                  borderRadius: '4px',
                  color: '#2b6cb0',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                Export Selected to Excel
              </button>
              <button
                type="button"
                onClick={confirmBulkDeleteClick}
                style={{
                  padding: '6px 12px',
                  background: '#fed7d7',
                  border: '1px solid #feb2b2',
                  borderRadius: '4px',
                  color: '#9b2c2c',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                Delete Selected
              </button>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <p style={{ color: '#718096' }}>Loading hotels from database...</p>
      ) : (
        <div style={{ background: '#ffffff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#edf2f7', borderBottom: '2px solid #e2e8f0', color: '#2d3748' }}>
                  <th style={{ padding: '12px 15px', width: '40px', textAlign: 'center' }}>
                    <input 
                      type="checkbox"
                      checked={isAllCurrentSelected}
                      onChange={handleSelectAllCurrent}
                      style={{ cursor: 'pointer' }}
                    />
                  </th>
                  <th style={{ padding: '12px 20px' }}>Airline</th>
                  <th style={{ padding: '12px 20px' }}>Hotel Name</th>
                  <th style={{ padding: '12px 20px' }}>Address</th>
                  <th style={{ padding: '12px 20px' }}>Contact Number</th>
                  <th style={{ padding: '12px 20px' }}>Email Address</th>
                  <th style={{ padding: '12px 20px' }}>Status</th>
                  <th style={{ padding: '12px 20px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentHotels.length > 0 ? (
                  currentHotels.map((hotel) => {
                    const isEditing = editingId === hotel.id;
                    const isDeleting = deletingId === hotel.id;
                    const isSelected = selectedIds.includes(hotel.id);
                    const isRowCopied = copiedKey === `row-${hotel.id}`;

                    return (
                      <tr key={hotel.id} style={{ borderBottom: '1px solid #e2e8f0', background: isEditing ? '#fffaf0' : isSelected ? '#f7fafc' : 'transparent', opacity: isDeleting ? 0.5 : 1 }}>
                        <td style={{ padding: '12px 15px', textAlign: 'center' }}>
                          <input 
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleSelectRow(hotel.id)}
                            style={{ cursor: 'pointer' }}
                          />
                        </td>
                        <td style={{ padding: '12px 20px', color: '#2d3748' }}>
                          <CopyCell text={hotel.airline_name} uniqueKey={`airline-${hotel.id}`} isHighlighted={true} />
                        </td>
                        <td style={{ padding: '12px 20px', color: '#2d3748', fontWeight: '500' }}>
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
                        <td style={{ padding: '12px 20px', color: '#4a5568' }}>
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
                        <td style={{ padding: '12px 20px', color: '#4a5568' }}>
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
                        <td style={{ padding: '12px 20px', color: '#4a5568' }}>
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
                        <td style={{ padding: '12px 20px' }}>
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
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '12px',
                                fontWeight: 'bold',
                                background: hotel.status === 'Inactive' ? '#fed7d7' : '#c6f6d5',
                                color: hotel.status === 'Inactive' ? '#9b2c2c' : '#22543d',
                              }}
                            >
                              {hotel.status || 'Active'}
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '12px 20px', textAlign: 'center', whiteSpace: 'nowrap' }}>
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
                            <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', alignItems: 'center' }}>
                              {/* One-Click Copy All Row Info Button */}
                              <button
                                type="button"
                                onClick={() => handleCopyEntireRow(hotel, `row-${hotel.id}`)}
                                title="Copy all hotel profile info"
                                style={{
                                  padding: '5px 8px',
                                  background: isRowCopied ? '#c6f6d5' : '#edf2f7',
                                  color: isRowCopied ? '#22543d' : '#2d3748',
                                  border: '1px solid #cbd5e0',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  fontSize: '11px',
                                  fontWeight: '600'
                                }}
                              >
                                {isRowCopied ? 'Copied All!' : '📋 Copy All'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStartEdit(hotel)}
                                style={{ padding: '5px 10px', background: '#edf2f7', color: '#2d3748', border: '1px solid #cbd5e0', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' }}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => confirmDeleteClick(hotel.id, hotel.hotel_name)}
                                disabled={isDeleting}
                                style={{ padding: '5px 10px', background: '#fed7d7', color: '#9b2c2c', border: '1px solid #feb2b2', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' }}
                              >
                                {isDeleting ? 'Deleting...' : 'Delete'}
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" style={{ padding: '30px', textAlign: 'center', color: '#a0aec0' }}>
                      No hotels found matching your search or filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls & Rows-Per-Page Selector */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 20px', borderTop: '1px solid #e2e8f0', background: '#f7fafc', flexWrap: 'wrap', gap: '15px' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <span style={{ fontSize: '13px', color: '#718096' }}>
                Showing page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({fullyFilteredHotels.length} total entries)
              </span>

              {/* Rows Per Page Selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '13px', color: '#718096' }}>Rows per page:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  style={{
                    padding: '4px 8px',
                    fontSize: '13px',
                    borderRadius: '4px',
                    border: '1px solid #cbd5e0',
                    background: '#fff',
                    color: '#2d3748',
                    cursor: 'pointer'
                  }}
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>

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
                disabled={currentPage === totalPages || totalPages === 0}
                style={{
                  padding: '6px 12px',
                  background: (currentPage === totalPages || totalPages === 0) ? '#edf2f7' : '#fff',
                  border: '1px solid #cbd5e0',
                  borderRadius: '4px',
                  color: (currentPage === totalPages || totalPages === 0) ? '#a0aec0' : '#2d3748',
                  cursor: (currentPage === totalPages || totalPages === 0) ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  fontSize: '13px'
                }}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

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
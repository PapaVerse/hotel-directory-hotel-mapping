import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import * as XLSX from 'xlsx';

export default function HotelDirectorySection() {
  const [hotels, setHotels] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;

  // Copy feedback state tracking which cell/value was copied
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

  // Custom Modals State
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, hotelName: '' });
  const [successModal, setSuccessModal] = useState({ isOpen: false, message: '' });

  useEffect(() => {
    fetchHotels(currentPage, searchQuery);
  }, [currentPage, searchQuery]);

  async function fetchHotels(page, query) {
    try {
      setLoading(true);
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      let dbQuery = supabase
        .from('hotel_directory')
        .select('*', { count: 'exact' });

      if (query && query.trim() !== '') {
        const q = query.trim();
        dbQuery = dbQuery.or(`airline_name.ilike.%${q}%,hotel_name.ilike.%${q}%,hotel_address.ilike.%${q}%`);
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

  const totalPages = Math.ceil(totalCount / pageSize);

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

      setHotels(prev => prev.map(h => h.id === id ? { ...h, ...editForm } : h));
      setEditingId(null);

      setSuccessModal({ isOpen: true, message: 'Hotel changes have been saved successfully.' });
      setTimeout(() => setSuccessModal({ isOpen: false, message: '' }), 2000);
    } catch (error) {
      console.error('Error updating hotel info in Supabase:', error.message || error);
      alert(`Failed to update details in Supabase: ${error.message || error}`);
    } finally {
      setSavingId(null);
    }
  };

  const confirmDeleteClick = (id, hotelName) => {
    setDeleteModal({ isOpen: true, id, hotelName: hotelName || 'this hotel' });
  };

  const handleDeleteConfirm = async () => {
    const { id, hotelName } = deleteModal;
    if (!id) return;

    try {
      setDeletingId(id);
      setDeleteModal({ isOpen: false, id: null, hotelName: '' });

      const { error } = await supabase
        .from('hotel_directory')
        .delete()
        .eq('id', id);

      if (error) throw error;

      fetchHotels(currentPage, searchQuery);

      setSuccessModal({ isOpen: true, message: `Successfully deleted "${hotelName}".` });
      setTimeout(() => setSuccessModal({ isOpen: false, message: '' }), 2000);
    } catch (error) {
      console.error('Error deleting hotel from Supabase:', error.message || error);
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

        setCurrentPage(1);
        fetchHotels(1, searchQuery);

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
      {/* Search Bar, Total Counter Badge & Import Excel Button */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Search by airline, hotel name, or address..."
          value={searchQuery}
          onChange={handleSearchChange}
          style={{ flex: 1, padding: '12px 15px', fontSize: '15px', borderRadius: '6px', border: '1px solid #cbd5e0', background: '#ffffff', color: '#2d3748', boxSizing: 'border-box', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}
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
          <span>Total Entries:</span>
          <strong style={{ color: '#2b6cb0' }}>{totalCount}</strong>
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

      {/* Table Wrapper */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#718096' }}>Loading hotels from database...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
              <thead>
                <tr style={{ background: '#edf2f7', color: '#4a5568', borderBottom: '2px solid #e2e8f0' }}>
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

                    return (
                      <tr key={hotel.id} style={{ borderBottom: '1px solid #e2e8f0', background: isEditing ? '#fffaf0' : 'transparent', opacity: isDeleting ? 0.5 : 1 }}>
                        {/* Airline (Read-only) */}
                        <td style={{ padding: '12px 15px', fontWeight: 'bold', color: '#2d3748' }}>
                          <CopyCell text={hotel.airline_name} uniqueKey={`airline-${hotel.id}`} isHighlighted={true} />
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
                            <CopyCell text={hotel.contact_number} uniqueKey={`contact-${hotel.id}`} />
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
                            <CopyCell text={hotel.email_address} uniqueKey={`email-${hotel.id}`} />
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

                        {/* Actions: Edit / Save / Cancel / Delete */}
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
                    <td colSpan="7" style={{ padding: '40px', textAlign: 'center', color: '#718096' }}>
                      No hotels found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {!loading && totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 20px', borderTop: '1px solid #e2e8f0', background: '#f7fafc' }}>
            <span style={{ fontSize: '13px', color: '#718096' }}>
              Showing page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({totalCount} total entries)
            </span>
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
                disabled={currentPage === totalPages}
                style={{
                  padding: '6px 12px',
                  background: currentPage === totalPages ? '#edf2f7' : '#fff',
                  border: '1px solid #cbd5e0',
                  borderRadius: '4px',
                  color: currentPage === totalPages ? '#a0aec0' : '#2d3748',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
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
                onClick={() => setDeleteModal({ isOpen: false, id: null, hotelName: '' })}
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
import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

export default function HotelDirectorySection() {
  const [hotels, setHotels] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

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
    const parts = text.toString().split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, index) => 
      part.toLowerCase() === query.toLowerCase() ? (
        <span key={index} style={{ background: '#fef08a', color: '#1a202c', padding: '0 2px', borderRadius: '2px', fontWeight: 'bold' }}>
          {part}
        </span>
      ) : part
    );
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

  // Handles updating the record in Supabase using the primary key 'id'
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
        .select(); // Added .select() to ensure the database mutation returns and confirms execution

      if (error) throw error;

      if (!data || data.length === 0) {
        throw new Error('No rows were updated. Check if the ID exists or if Row Level Security (RLS) policies permit updates.');
      }

      // Update local state smoothly with the newly saved form values
      setHotels(prev => prev.map(h => h.id === id ? { ...h, ...editForm } : h));
      setEditingId(null);
    } catch (error) {
      console.error('Error updating hotel info in Supabase:', error.message || error);
      alert(`Failed to update details in Supabase: ${error.message || error}`);
    } finally {
      setSavingId(null);
    }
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
    <div>
      {/* Search Bar */}
      <div style={{ marginBottom: '25px' }}>
        <input
          type="text"
          placeholder="Search by airline, hotel name, or address..."
          value={searchQuery}
          onChange={handleSearchChange}
          style={{ width: '100%', padding: '12px 15px', fontSize: '15px', borderRadius: '6px', border: '1px solid #cbd5e0', background: '#ffffff', color: '#2d3748', boxSizing: 'border-box', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}
        />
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

                    return (
                      <tr key={hotel.id} style={{ borderBottom: '1px solid #e2e8f0', background: isEditing ? '#fffaf0' : 'transparent' }}>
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

                        {/* Actions: Edit / Save / Cancel */}
                        <td style={{ padding: '12px 15px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                          {isEditing ? (
                            <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                              <button
                                onClick={() => handleSaveEdit(hotel.id)}
                                disabled={savingId === hotel.id}
                                style={{ padding: '5px 10px', background: '#3182ce', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}
                              >
                                {savingId === hotel.id ? 'Saving...' : 'Save'}
                              </button>
                              <button
                                onClick={handleCancelEdit}
                                disabled={savingId === hotel.id}
                                style={{ padding: '5px 10px', background: '#e2e8f0', color: '#4a5568', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleStartEdit(hotel)}
                              style={{ padding: '5px 12px', background: '#edf2f7', color: '#2d3748', border: '1px solid #cbd5e0', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' }}
                            >
                              Edit
                            </button>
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
    </div>
  );
}
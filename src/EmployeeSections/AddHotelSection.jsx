import { useState } from 'react';
import { supabase } from '../supabaseClient';

export default function AddHotelSection({ onSuccess, setActiveTab }) {
  const [newHotel, setNewHotel] = useState({
    airline_name: '',
    hotel_name: '',
    hotel_address: '',
    contact_number: '',
    email_address: '',
    status: 'Active'
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewHotel((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddHotel = async (e) => {
    e.preventDefault();
    if (!newHotel.airline_name || !newHotel.hotel_name) {
      setFormError('Airline name and Hotel name are required.');
      return;
    }

    try {
      setSubmitting(true);
      setFormError('');

      const { error } = await supabase
        .from('hotel_directory')
        .insert([newHotel]);

      if (error) throw error;

      setShowModal(true);

      setTimeout(() => {
        setShowModal(false);
        setNewHotel({
          airline_name: '',
          hotel_name: '',
          hotel_address: '',
          contact_number: '',
          email_address: '',
          status: 'Active'
        });

        if (onSuccess) onSuccess();
        if (setActiveTab) setActiveTab('directory');
      }, 1800);
    } catch (error) {
      console.error('Error adding hotel:', error.message);
      setFormError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ background: '#ffffff', padding: '25px 30px', borderRadius: '8px', marginBottom: '25px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', position: 'relative' }}>
      <h3 style={{ marginTop: 0, color: '#2d3748', marginBottom: '20px' }}>Add New Hotel Mapping</h3>

      {/* Modern Centered Popup Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0, 0, 0, 0.4)',
          backdropFilter: 'blur(2px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
        }}>
          <div style={{
            background: '#ffffff',
            padding: '35px 40px',
            borderRadius: '12px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            textAlign: 'center',
            maxWidth: '380px',
            width: '90%',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{
              width: '54px',
              height: '54px',
              background: '#c6f6d5',
              color: '#22543d',
              borderRadius: '50%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              fontSize: '26px',
              margin: '0 auto 16px auto',
              fontWeight: 'bold'
            }}>
              ✓
            </div>
            <h4 style={{ margin: '0 0 8px 0', color: '#1a202c', fontSize: '18px', fontWeight: 'bold' }}>Added Successfully!</h4>
            <p style={{ margin: 0, color: '#4a5568', fontSize: '14px', lineHeight: '1.5' }}>Hotel mapping has been saved. Redirecting to directory...</p>
          </div>
        </div>
      )}

      {formError && (
        <div style={{ marginBottom: '20px', padding: '12px 15px', background: '#fed7d7', color: '#9b2c2c', borderRadius: '6px', fontSize: '14px' }}>
          {formError}
        </div>
      )}

      <form onSubmit={handleAddHotel} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>Airline Name *</label>
          <input 
            type="text" 
            name="airline_name" 
            placeholder="e.g. Delta" 
            value={newHotel.airline_name} 
            onChange={handleInputChange} 
            required 
            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }} 
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>Hotel Name *</label>
          <input 
            type="text" 
            name="hotel_name" 
            placeholder="e.g. Grand Plaza" 
            value={newHotel.hotel_name} 
            onChange={handleInputChange} 
            required 
            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }} 
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>Hotel Address</label>
          <input 
            type="text" 
            name="hotel_address" 
            placeholder="e.g. 123 Main St" 
            value={newHotel.hotel_address} 
            onChange={handleInputChange} 
            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }} 
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>Contact Number</label>
          <input 
            type="text" 
            name="contact_number" 
            placeholder="e.g. +1 555-0199" 
            value={newHotel.contact_number} 
            onChange={handleInputChange} 
            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }} 
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>Email Address(es)</label>
          <input 
            type="text" 
            name="email_address" 
            placeholder="e.g. reservations@hotel.com" 
            value={newHotel.email_address} 
            onChange={handleInputChange} 
            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }} 
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>Status</label>
          <select 
            name="status" 
            value={newHotel.status} 
            onChange={handleInputChange} 
            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
        <button 
          type="submit" 
          disabled={submitting} 
          style={{ gridColumn: 'span 2', padding: '12px', background: '#3182ce', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px', opacity: submitting ? 0.7 : 1 }}
        >
          {submitting ? 'Saving Hotel to Database...' : 'Save Hotel to Database'}
        </button>
      </form>
    </div>
  );
}
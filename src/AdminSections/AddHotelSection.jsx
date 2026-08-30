import { useState } from 'react';

export default function AddHotelSection({ formData, handleInputChange, handleAddHotel }) {
  const [loading, setLoading] = useState(false);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await handleAddHotel(e);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#ffffff', padding: '25px 30px', borderRadius: '8px', marginBottom: '25px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', position: 'relative' }}>
      <h3 style={{ marginTop: 0, color: '#2d3748', marginBottom: '20px' }}>Add New Hotel Mapping</h3>

      <form onSubmit={onSubmitHandler} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>Airline Name</label>
          <input type="text" name="airline_name" placeholder="e.g. Delta" value={formData.airline_name} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>Hotel Name</label>
          <input type="text" name="hotel_name" placeholder="e.g. Grand Plaza" value={formData.hotel_name} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>Hotel Address</label>
          <input type="text" name="hotel_address" placeholder="e.g. 123 Main St" value={formData.hotel_address} onChange={handleInputChange} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>Contact Number</label>
          <input type="text" name="contact_number" placeholder="e.g. +1 555-0199" value={formData.contact_number} onChange={handleInputChange} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>Email Address(es)</label>
          <input type="text" name="email_address" placeholder="e.g. reservations@hotel.com" value={formData.email_address} onChange={handleInputChange} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontSize: '13px', fontWeight: 'bold', color: '#4a5568' }}>Status</label>
          <select name="status" value={formData.status} onChange={handleInputChange} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #cbd5e0', background: '#fff', boxSizing: 'border-box' }}>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
        <button type="submit" disabled={loading} style={{ gridColumn: 'span 2', padding: '12px', background: '#3182ce', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px', opacity: loading ? 0.7 : 1 }}>
          {loading ? 'Saving...' : 'Save Hotel to Database'}
        </button>
      </form>
    </div>
  );
}
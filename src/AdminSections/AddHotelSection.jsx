import { useState } from 'react';
import { 
  Building2, 
  Plane, 
  MapPin, 
  Phone, 
  Mail, 
  Save, 
  Loader2, 
  ToggleLeft 
} from 'lucide-react';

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
    <div style={{ background: '#ffffff', padding: '30px 35px', borderRadius: '16px', marginBottom: '25px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -2px rgba(0, 0, 0, 0.02)', border: '1px solid #e2e8f0', position: 'relative', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* Section Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px' }}>
        <div style={{ background: '#eff6ff', padding: '10px', borderRadius: '10px', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Building2 size={22} />
        </div>
        <div>
          <h3 style={{ margin: 0, color: '#0f172a', fontSize: '18px', fontWeight: '700', letterSpacing: '-0.025em' }}>Add New Hotel Mapping</h3>
          <p style={{ margin: '2px 0 0 0', color: '#64748b', fontSize: '13px' }}>Configure airline and hotel accommodation details</p>
        </div>
      </div>

      <form onSubmit={onSubmitHandler} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '22px' }}>
        
        {/* Airline Name */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
            <Plane size={15} color="#64748b" />
            Airline Name <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input 
            type="text" 
            name="airline_name" 
            placeholder="e.g. Delta" 
            value={formData.airline_name} 
            onChange={handleInputChange} 
            required 
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' }} 
            onFocus={(e) => e.target.style.borderColor = '#2563eb'}
            onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
          />
        </div>

        {/* Hotel Name */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
            <Building2 size={15} color="#64748b" />
            Hotel Name <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input 
            type="text" 
            name="hotel_name" 
            placeholder="e.g. Grand Plaza" 
            value={formData.hotel_name} 
            onChange={handleInputChange} 
            required 
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' }} 
            onFocus={(e) => e.target.style.borderColor = '#2563eb'}
            onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
          />
        </div>

        {/* Hotel Address */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
            <MapPin size={15} color="#64748b" />
            Hotel Address
          </label>
          <input 
            type="text" 
            name="hotel_address" 
            placeholder="e.g. 123 Main St" 
            value={formData.hotel_address} 
            onChange={handleInputChange} 
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' }} 
            onFocus={(e) => e.target.style.borderColor = '#2563eb'}
            onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
          />
        </div>

        {/* Contact Number */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
            <Phone size={15} color="#64748b" />
            Contact Number
          </label>
          <input 
            type="text" 
            name="contact_number" 
            placeholder="e.g. +1 555-0199" 
            value={formData.contact_number} 
            onChange={handleInputChange} 
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' }} 
            onFocus={(e) => e.target.style.borderColor = '#2563eb'}
            onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
          />
        </div>

        {/* Email Address */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
            <Mail size={15} color="#64748b" />
            Email Address(es)
          </label>
          <input 
            type="text" 
            name="email_address" 
            placeholder="e.g. reservations@hotel.com" 
            value={formData.email_address} 
            onChange={handleInputChange} 
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s' }} 
            onFocus={(e) => e.target.style.borderColor = '#2563eb'}
            onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
          />
        </div>

        {/* Status */}
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#475569' }}>
            <ToggleLeft size={15} color="#64748b" />
            Status
          </label>
          <select 
            name="status" 
            value={formData.status} 
            onChange={handleInputChange} 
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', boxSizing: 'border-box', color: '#1e293b', fontSize: '14px', outline: 'none', cursor: 'pointer', transition: 'border-color 0.2s' }}
            onFocus={(e) => e.target.style.borderColor = '#2563eb'}
            onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Submit Button */}
        <button 
          type="submit" 
          disabled={loading} 
          style={{ 
            gridColumn: 'span 2', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: '8px', 
            padding: '13px', 
            background: '#2563eb', 
            color: '#fff', 
            border: 'none', 
            borderRadius: '8px', 
            fontWeight: '600', 
            cursor: loading ? 'not-allowed' : 'pointer', 
            marginTop: '10px', 
            opacity: loading ? 0.7 : 1,
            fontSize: '14px',
            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
            transition: 'background 0.2s'
          }}
          onMouseOver={(e) => { if (!loading) e.currentTarget.style.background = '#1d4ed8'; }}
          onMouseOut={(e) => { if (!loading) e.currentTarget.style.background = '#2563eb'; }}
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span>Saving Hotel to Database...</span>
            </>
          ) : (
            <>
              <Save size={18} />
              <span>Save Hotel to Database</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
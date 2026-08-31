import { useState } from 'react';
import { 
  Building2, 
  Plane, 
  MapPin, 
  Phone, 
  Mail, 
  CheckCircle2, 
  AlertCircle, 
  Save, 
  Loader2,
  ToggleLeft
} from 'lucide-react';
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

      {/* Modern Centered Popup Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(15, 23, 42, 0.5)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
        }}>
          <div style={{
            background: '#ffffff',
            padding: '40px 50px',
            borderRadius: '16px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
            textAlign: 'center',
            maxWidth: '400px',
            width: '90%',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              background: '#dcfce7',
              color: '#15803d',
              borderRadius: '50%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              margin: '0 auto 20px auto'
            }}>
              <CheckCircle2 size={32} />
            </div>
            <h4 style={{ margin: '0 0 10px 0', color: '#0f172a', fontSize: '20px', fontWeight: '700' }}>Added Successfully!</h4>
            <p style={{ margin: 0, color: '#475569', fontSize: '14px', lineHeight: '1.5' }}>Hotel mapping has been saved. Redirecting to directory...</p>
          </div>
        </div>
      )}

      {formError && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px', padding: '14px 18px', background: '#fef2f2', color: '#dc2626', borderRadius: '10px', fontSize: '14px', border: '1px solid #fee2e2' }}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleAddHotel} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '22px' }}>
        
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
            value={newHotel.airline_name} 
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
            value={newHotel.hotel_name} 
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
            value={newHotel.hotel_address} 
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
            value={newHotel.contact_number} 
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
            value={newHotel.email_address} 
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
            value={newHotel.status} 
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
          disabled={submitting} 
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
            cursor: submitting ? 'not-allowed' : 'pointer', 
            marginTop: '10px', 
            opacity: submitting ? 0.7 : 1,
            fontSize: '14px',
            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
            transition: 'background 0.2s'
          }}
          onMouseOver={(e) => { if (!submitting) e.currentTarget.style.background = '#1d4ed8'; }}
          onMouseOut={(e) => { if (!submitting) e.currentTarget.style.background = '#2563eb'; }}
        >
          {submitting ? (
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
import { useState, useEffect } from 'react';
import { Building2, PlusCircle, UserPlus, Users, History, LogOut, UserCheck, ShieldAlert, Bus } from 'lucide-react';
import { supabase } from './supabaseClient';
import AddHotelSection from './AdminSections/AddHotelSection';
import CreateUserSection from './AdminSections/CreateUserSection';
import HotelDirectorySection from './AdminSections/HotelDirectorySection';
import TransportDirectorySection from './AdminSections/TransportDirectorySection'; // Import your transport directory section
import ManageUsersPage from './AdminSections/ManageUsersPage';
import AuditTrail from './AdminSections/AuditTrail';

export default function AdminDashboard({ currentUser, onLogout }) {
  const [activeTab, setActiveTab] = useState('directory');
  const [hotels, setHotels] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Trigger state to force re-fetch in ManageUsersPage
  const [userRefreshKey, setUserRefreshKey] = useState(0);

  // Modern Card Modal Success State
  const [successModal, setSuccessModal] = useState({ show: false, title: '', message: '' });

  // Delete Confirmation Modal State
  const [deleteModal, setDeleteModal] = useState({ show: false, user: null });

  const [formData, setFormData] = useState({
    airline_name: '',
    hotel_name: '',
    hotel_address: '',
    contact_number: '',
    email_address: '',
    status: 'Active',
  });

  const [newUser, setNewUser] = useState({
    eid: '',
    employee_name: '',
    password: '',
    role: 'employee',
  });

  useEffect(() => {
    fetchHotels();
  }, []);

  async function fetchHotels() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('hotel_directory')
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;
      setHotels(data || []);
    } catch (error) {
      console.error('Error fetching hotels:', error.message);
    } finally {
      setLoading(false);
    }
  }

  // Helper function to log actions to the audit_logs table
  async function logAudit(actionType, tableName, recordName, details) {
    try {
      await supabase.from('audit_logs').insert([
        {
          action_type: actionType,
          table_name: tableName,
          record_name: recordName,
          actor_name: currentUser?.employee_name || currentUser?.eid || 'System User',
          actor_eid: currentUser?.eid || 'SYS-001',
          actor_role: currentUser?.role || 'admin',
          details: details,
        }
      ]);
    } catch (err) {
      console.error('Error logging audit trail:', err.message);
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddHotel = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('hotel_directory').insert([formData]);
      if (error) throw error;

      // Log audit trail for adding a hotel
      await logAudit(
        'INSERT',
        'hotel_directory',
        formData.hotel_name,
        `Added hotel mapping for airline ${formData.airline_name} located at ${formData.hotel_address}`
      );

      setFormData({
        airline_name: '',
        hotel_name: '',
        hotel_address: '',
        contact_number: '',
        email_address: '',
        status: 'Active',
      });
      fetchHotels();
      
      setSuccessModal({
        show: true,
        title: 'Added Successfully!',
        message: 'Hotel mapping has been saved. Redirecting to directory...'
      });

      setTimeout(() => {
        setSuccessModal({ show: false, title: '', message: '' });
        setActiveTab('directory');
      }, 1500);

    } catch (error) {
      alert('Error adding hotel: ' + error.message);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('app_users').insert([newUser]);
      if (error) throw error;

      // Log audit trail for creating a user
      await logAudit(
        'INSERT',
        'app_users',
        newUser.employee_name || newUser.eid,
        `Created new user account with EID ${newUser.eid} and role ${newUser.role}`
      );

      setNewUser({ eid: '', employee_name: '', password: '', role: 'employee' });

      setSuccessModal({
        show: true,
        title: 'Account Created!',
        message: 'New user login access has been successfully saved.'
      });

      setTimeout(() => {
        setSuccessModal({ show: false, title: '', message: '' });
      }, 1500);

    } catch (error) {
      alert('Error creating user (EID might already exist): ' + error.message);
    }
  };

  const confirmDeleteUser = (usr) => {
    setDeleteModal({ show: true, user: usr });
  };

  const executeDeleteUser = async () => {
    const usr = deleteModal.user;
    if (!usr) return;

    try {
      const queryKey = usr.id ? 'id' : 'eid';
      const queryVal = usr.id || usr.eid;

      const { error } = await supabase.from('app_users').delete().eq(queryKey, queryVal);
      if (error) throw error;
      
      // Log audit trail for deleting a user
      await logAudit(
        'DELETE',
        'app_users',
        usr.employee_name || usr.eid,
        `Deleted user account with EID ${usr.eid}`
      );

      setDeleteModal({ show: false, user: null });
      setUserRefreshKey(prev => prev + 1); // Triggers instant re-fetch in table
      
      setSuccessModal({
        show: true,
        title: 'Deleted Successfully!',
        message: `User account ${usr.eid} has been removed.`
      });

      setTimeout(() => {
        setSuccessModal({ show: false, title: '', message: '' });
      }, 1500);

    } catch (error) {
      setDeleteModal({ show: false, user: null });
      alert('Error deleting user: ' + error.message);
    }
  };

  const filteredHotels = hotels.filter((hotel) => {
    const query = searchQuery.toLowerCase();
    return (
      (hotel.airline_name && hotel.airline_name.toLowerCase().includes(query)) ||
      (hotel.hotel_name && hotel.hotel_name.toLowerCase().includes(query)) ||
      (hotel.hotel_address && hotel.hotel_address.toLowerCase().includes(query))
    );
  });

  return (
    <div style={{ padding: '30px 40px', fontFamily: 'Inter, system-ui, sans-serif', width: '100%', minHeight: '100vh', boxSizing: 'border-box', background: '#f8fafc', color: '#1e293b', position: 'relative' }}>
      
      {/* Success Card Modal Overlay */}
      {successModal.show && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div style={{ background: '#ffffff', padding: '40px 50px', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)', textAlign: 'center', maxWidth: '400px', width: '90%', border: '1px solid #e2e8f0' }}>
            <div style={{ width: '60px', height: '60px', background: '#dcfce7', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 20px auto', color: '#15803d', fontSize: '26px', fontWeight: 'bold' }}>
              ✓
            </div>
            <h2 style={{ margin: '0 0 10px 0', color: '#0f172a', fontSize: '20px', fontWeight: '700' }}>{successModal.title}</h2>
            <p style={{ margin: 0, color: '#475569', fontSize: '14px', lineHeight: '1.5' }}>{successModal.message}</p>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal Overlay */}
      {deleteModal.show && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999 }}>
          <div style={{ background: '#ffffff', padding: '40px 50px', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)', textAlign: 'center', maxWidth: '400px', width: '90%', border: '1px solid #e2e8f0' }}>
            <div style={{ width: '60px', height: '60px', background: '#fee2e2', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 20px auto', color: '#dc2626' }}>
              <ShieldAlert size={28} />
            </div>
            <h2 style={{ margin: '0 0 10px 0', color: '#0f172a', fontSize: '20px', fontWeight: '700' }}>Are you sure?</h2>
            <p style={{ margin: '0 0 25px 0', color: '#475569', fontSize: '14px', lineHeight: '1.5' }}>
              Are you sure you want to delete user account: <b style={{ color: '#0f172a' }}>{deleteModal.user?.eid}</b>?
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button 
                onClick={() => setDeleteModal({ show: false, user: null })} 
                style={{ padding: '10px 20px', background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
              >
                Cancel
              </button>
              <button 
                onClick={executeDeleteUser} 
                style={{ padding: '10px 20px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '14px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)' }}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', background: '#ffffff', padding: '20px 30px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <img 
            src="/Hotel Mapping.jpg" 
            alt="Hotel Mapping Logo" 
            style={{ width: '45px', height: 'auto', objectFit: 'contain', borderRadius: '8px', display: 'block' }} 
          />
          <div>
            <h1 style={{ color: '#0f172a', margin: 0, fontSize: '22px', fontWeight: '700', letterSpacing: '-0.025em' }}>
              Hotel Mapping & Contact Directory
            </h1>
            <span style={{ fontSize: '13px', color: '#ef4444', fontWeight: '600', background: '#fef2f2', padding: '2px 8px', borderRadius: '4px', display: 'inline-block', marginTop: '4px', border: '1px solid #fee2e2' }}>
              Admin Portal
            </span>
          </div>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f1f5f9', padding: '8px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <UserCheck size={16} color="#64748b" />
            <span style={{ color: '#475569', fontSize: '13px', fontWeight: '500' }}>
              {currentUser.employee_name || currentUser.eid} <span style={{ color: '#94a3b8' }}>({currentUser.eid})</span>
            </span>
          </div>
          <button 
            onClick={onLogout} 
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 16px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px', transition: 'background 0.2s', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}
            onMouseOver={(e) => e.currentTarget.style.background = '#dc2626'}
            onMouseOut={(e) => e.currentTarget.style.background = '#ef4444'}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>

      {/* Navigation Tabs with Icons */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '30px', flexWrap: 'wrap' }}>
        {[
          { id: 'directory', label: 'Hotel Directory', icon: Building2 },
          { id: 'transportDirectory', label: 'Transport Directory', icon: Bus },
          { id: 'addHotel', label: 'Add New Hotel', icon: PlusCircle },
          { id: 'addUser', label: 'Create User Account', icon: UserPlus },
          { id: 'manage-users', label: 'Manage Users', icon: Users },
          { id: 'audit-trail', label: 'Audit Trail', icon: History }
        ].map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                background: isActive ? '#2563eb' : '#ffffff',
                color: isActive ? '#ffffff' : '#475569',
                border: isActive ? 'none' : '1px solid #e2e8f0',
                borderRadius: '10px',
                fontWeight: '600',
                fontSize: '14px',
                cursor: 'pointer',
                boxShadow: isActive ? '0 4px 6px -1px rgba(37, 99, 235, 0.2)' : '0 1px 2px 0 rgba(0, 0, 0, 0.02)',
                transition: 'all 0.2s ease'
              }}
            >
              <IconComponent size={18} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content Panels Container */}
      <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)', padding: '24px' }}>
        {activeTab === 'directory' && (
          <HotelDirectorySection 
            searchQuery={searchQuery} 
            setSearchQuery={setSearchQuery} 
            loading={loading} 
            filteredHotels={filteredHotels} 
            onHotelUpdated={fetchHotels}
            logAudit={logAudit}
            currentUser={currentUser}
          />
        )}

        {activeTab === 'transportDirectory' && (
          <TransportDirectorySection currentUser={currentUser} />
        )}

        {activeTab === 'addHotel' && (
          <AddHotelSection 
            formData={formData} 
            handleInputChange={handleInputChange} 
            handleAddHotel={handleAddHotel} 
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'addUser' && (
          <CreateUserSection 
            newUser={newUser} 
            setNewUser={setNewUser} 
            handleCreateUser={handleCreateUser} 
          />
        )}

        {activeTab === 'manage-users' && (
          <ManageUsersPage onDeleteClick={confirmDeleteUser} refreshTrigger={userRefreshKey} />
        )}

        {activeTab === 'audit-trail' && (
          <AuditTrail />
        )}
      </div>
    </div>
  );
}
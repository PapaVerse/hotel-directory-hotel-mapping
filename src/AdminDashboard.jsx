import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import AddHotelSection from './AdminSections/AddHotelSection';
import CreateUserSection from './AdminSections/CreateUserSection';
import HotelDirectorySection from './AdminSections/HotelDirectorySection';
import ManageUsersPage from './AdminSections/ManageUsersPage';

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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddHotel = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('hotel_directory').insert([formData]);
      if (error) throw error;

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
    <div style={{ padding: '30px 40px', fontFamily: 'Arial, sans-serif', width: '100%', minHeight: '100vh', boxSizing: 'border-box', background: '#f4f6f9', color: '#333', position: 'relative' }}>
      
      {/* Success Card Modal Overlay */}
      {successModal.show && (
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
            padding: '40px 50px',
            borderRadius: '12px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            textAlign: 'center',
            maxWidth: '400px',
            width: '90%'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              background: '#c6f6d5',
              borderRadius: '50%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              margin: '0 auto 20px auto',
              color: '#22543d',
              fontSize: '28px',
              fontWeight: 'bold'
            }}>
              ✓
            </div>
            <h2 style={{ margin: '0 0 10px 0', color: '#1a202c', fontSize: '20px' }}>{successModal.title}</h2>
            <p style={{ margin: 0, color: '#4a5568', fontSize: '14px', lineHeight: '1.5' }}>{successModal.message}</p>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal Overlay */}
      {deleteModal.show && (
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
            padding: '40px 50px',
            borderRadius: '12px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            textAlign: 'center',
            maxWidth: '400px',
            width: '90%'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              background: '#fed7d7',
              borderRadius: '50%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              margin: '0 auto 20px auto',
              color: '#9b2c2c',
              fontSize: '28px',
              fontWeight: 'bold'
            }}>
              !
            </div>
            <h2 style={{ margin: '0 0 10px 0', color: '#1a202c', fontSize: '20px' }}>Are you sure?</h2>
            <p style={{ margin: '0 0 25px 0', color: '#4a5568', fontSize: '14px', lineHeight: '1.5' }}>
              Are you sure you want to delete user account: <b>{deleteModal.user?.eid}</b>?
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button 
                onClick={() => setDeleteModal({ show: false, user: null })} 
                style={{ padding: '10px 20px', background: '#e2e8f0', color: '#4a5568', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button 
                onClick={executeDeleteUser} 
                style={{ padding: '10px 20px', background: '#e53e3e', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', background: '#ffffff', padding: '20px 30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <img 
            src="/Hotel Mapping.jpg" 
            alt="Hotel Mapping Logo" 
            style={{ width: '45px', height: 'auto', objectFit: 'contain', borderRadius: '6px', display: 'block' }} 
          />
          <h1 style={{ color: '#1a202c', margin: 0, fontSize: '24px' }}>Hotel Mapping & Contact Directory <span style={{ fontSize: '14px', color: '#e53e3e', fontWeight: 'normal' }}>(Admin)</span></h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <span style={{ color: '#4a5568', fontSize: '14px' }}>
          Logged in as: <b>{currentUser.employee_name || currentUser.eid}</b> ({currentUser.eid}) (ADMIN)
        </span>
          <button onClick={onLogout} style={{ padding: '8px 15px', background: '#e53e3e', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
            Logout
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '25px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
        <button
          onClick={() => setActiveTab('directory')}
          style={{
            padding: '10px 20px',
            background: activeTab === 'directory' ? '#3182ce' : '#ffffff',
            color: activeTab === 'directory' ? '#fff' : '#4a5568',
            border: activeTab === 'directory' ? 'none' : '1px solid #cbd5e0',
            borderRadius: '6px',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: activeTab === 'directory' ? '0 2px 4px rgba(49, 130, 206, 0.2)' : 'none'
          }}
        >
          Hotel Directory
        </button>
        <button
          onClick={() => setActiveTab('addHotel')}
          style={{
            padding: '10px 20px',
            background: activeTab === 'addHotel' ? '#3182ce' : '#ffffff',
            color: activeTab === 'addHotel' ? '#fff' : '#4a5568',
            border: activeTab === 'addHotel' ? 'none' : '1px solid #cbd5e0',
            borderRadius: '6px',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: activeTab === 'addHotel' ? '0 2px 4px rgba(49, 130, 206, 0.2)' : 'none'
          }}
        >
          Add New Hotel
        </button>
        <button
          onClick={() => setActiveTab('addUser')}
          style={{
            padding: '10px 20px',
            background: activeTab === 'addUser' ? '#3182ce' : '#ffffff',
            color: activeTab === 'addUser' ? '#fff' : '#4a5568',
            border: activeTab === 'addUser' ? 'none' : '1px solid #cbd5e0',
            borderRadius: '6px',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: activeTab === 'addUser' ? '0 2px 4px rgba(49, 130, 206, 0.2)' : 'none'
          }}
        >
          Create User Account
        </button>
        <button 
          onClick={() => setActiveTab('manage-users')} 
          style={{
            padding: '10px 20px',
            background: activeTab === 'manage-users' ? '#3182ce' : '#ffffff',
            color: activeTab === 'manage-users' ? '#fff' : '#4a5568',
            border: activeTab === 'manage-users' ? 'none' : '1px solid #cbd5e0',
            borderRadius: '6px',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: activeTab === 'manage-users' ? '0 2px 4px rgba(49, 130, 206, 0.2)' : 'none'
          }}
        >
          Manage Users
        </button>
      </div>

      {/* Tab Content Panels */}
      {activeTab === 'directory' && (
        <HotelDirectorySection 
          searchQuery={searchQuery} 
          setSearchQuery={setSearchQuery} 
          loading={loading} 
          filteredHotels={filteredHotels} 
          onHotelUpdated={fetchHotels}
        />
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
    </div>
  );
}
import { useState } from 'react';
import HotelDirectorySection from './EmployeeSections/HotelDirectorySection';
import AddHotelSection from './EmployeeSections/AddHotelSection';

export default function EmployeeDashboard({ currentUser, onLogout }) {
  const [activeTab, setActiveTab] = useState('directory'); // 'directory' or 'add'

  return (
    <div style={{ padding: '30px 40px', fontFamily: 'Arial, sans-serif', width: '100%', minHeight: '100vh', boxSizing: 'border-box', background: '#f4f6f9', color: '#333' }}>
      
      {/* Header matching Admin style */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', background: '#ffffff', padding: '20px 30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <img 
            src="/Hotel Mapping.jpg" 
            alt="Hotel Mapping Logo" 
            style={{ width: '45px', height: 'auto', objectFit: 'contain', borderRadius: '6px', display: 'block' }} 
          />
          <h1 style={{ color: '#1a202c', margin: 0, fontSize: '24px' }}>
            Hotel Mapping & Contact Directory <span style={{ fontSize: '14px', color: '#3182ce', fontWeight: 'normal' }}>(Employee)</span>
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <span style={{ color: '#4a5568', fontSize: '14px' }}>
            Logged in as: <b>{currentUser.employee_name || currentUser.eid}</b> ({currentUser.eid}) (EMPLOYEE)
          </span>
          <button onClick={onLogout} style={{ padding: '8px 15px', background: '#e53e3e', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
            Logout
          </button>
        </div>
      </div>

      {/* Clickable Navigation Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '25px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
        <button
          onClick={() => setActiveTab('directory')}
          style={{
            padding: '10px 20px',
            background: activeTab === 'directory' ? '#3182ce' : '#ffffff',
            color: activeTab === 'directory' ? '#ffffff' : '#4a5568',
            border: activeTab === 'directory' ? 'none' : '1px solid #cbd5e0',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
          }}
        >
          Hotel Directory
        </button>
        <button
          onClick={() => setActiveTab('add')}
          style={{
            padding: '10px 20px',
            background: activeTab === 'add' ? '#3182ce' : '#ffffff',
            color: activeTab === 'add' ? '#ffffff' : '#4a5568',
            border: activeTab === 'add' ? 'none' : '1px solid #cbd5e0',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold',
            boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
          }}
        >
          + Add New Hotel
        </button>
      </div>

      {/* Tab Content Rendering */}
      <div>
        {activeTab === 'directory' && <HotelDirectorySection />}
        {activeTab === 'add' && <AddHotelSection onSuccess={() => setActiveTab('directory')} />}
      </div>
    </div>
  );
}
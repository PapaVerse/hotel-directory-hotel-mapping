import { useState } from 'react';
import { Building2, PlusCircle, LogOut, UserCheck, Plane } from 'lucide-react';
import HotelDirectorySection from './EmployeeSections/HotelDirectorySection';
import TransportDirectorySection from './EmployeeSections/TransportDirectorySection';
import AddHotelSection from './EmployeeSections/AddHotelSection';

export default function EmployeeDashboard({ currentUser, onLogout }) {
  const [activeTab, setActiveTab] = useState('directory');

  return (
    <div style={{ padding: '30px 40px', fontFamily: 'Inter, system-ui, sans-serif', width: '100%', minHeight: '100vh', boxSizing: 'border-box', background: '#f8fafc', color: '#1e293b' }}>

      {/* Modern Clean Header */}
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
            <span style={{ fontSize: '13px', color: '#3b82f6', fontWeight: '600', background: '#eff6ff', padding: '2px 8px', borderRadius: '4px', display: 'inline-block', marginTop: '4px' }}>
              Employee Portal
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

      {/* Modern Navigation Tabs with Icons */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '30px' }}>
        <button
          onClick={() => setActiveTab('directory')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 24px',
            background: activeTab === 'directory' ? '#2563eb' : '#ffffff',
            color: activeTab === 'directory' ? '#ffffff' : '#475569',
            border: activeTab === 'directory' ? 'none' : '1px solid #e2e8f0',
            borderRadius: '10px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '14px',
            boxShadow: activeTab === 'directory' ? '0 4px 6px -1px rgba(37, 99, 235, 0.2)' : '0 1px 2px 0 rgba(0, 0, 0, 0.02)',
            transition: 'all 0.2s ease'
          }}
        >
          <Building2 size={18} />
          Hotel Directory
        </button>

        <button
          onClick={() => setActiveTab('transport')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 24px',
            background: activeTab === 'transport' ? '#2563eb' : '#ffffff',
            color: activeTab === 'transport' ? '#ffffff' : '#475569',
            border: activeTab === 'transport' ? 'none' : '1px solid #e2e8f0',
            borderRadius: '10px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '14px',
            boxShadow: activeTab === 'transport' ? '0 4px 6px -1px rgba(37, 99, 235, 0.2)' : '0 1px 2px 0 rgba(0, 0, 0, 0.02)',
            transition: 'all 0.2s ease'
          }}
        >
          <Plane size={18} />
          Transport Directory
        </button>

        <button
          onClick={() => setActiveTab('add')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 24px',
            background: activeTab === 'add' ? '#2563eb' : '#ffffff',
            color: activeTab === 'add' ? '#ffffff' : '#475569',
            border: activeTab === 'add' ? 'none' : '1px solid #e2e8f0',
            borderRadius: '10px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '14px',
            boxShadow: activeTab === 'add' ? '0 4px 6px -1px rgba(37, 99, 235, 0.2)' : '0 1px 2px 0 rgba(0, 0, 0, 0.02)',
            transition: 'all 0.2s ease'
          }}
        >
          <PlusCircle size={18} />
          Add New Hotel
        </button>
      </div>

      {/* Tab Content Rendering Container */}
      <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)', padding: '24px' }}>
        {activeTab === 'directory' && <HotelDirectorySection />}
        {activeTab === 'transport' && <TransportDirectorySection currentUser={currentUser} />}
        {activeTab === 'add' && <AddHotelSection onSuccess={() => setActiveTab('directory')} />}
      </div>
    </div>
  );
}
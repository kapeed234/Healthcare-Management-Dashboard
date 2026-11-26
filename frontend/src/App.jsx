import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import OverviewDashboard from './pages/OverviewDashboard';
import PatientManagement from './pages/PatientManagement';
import DoctorManagement from './pages/DoctorManagement';
import AppointmentManagement from './pages/AppointmentManagement';
import AdmissionsRooms from './pages/AdmissionsRooms';
import BillingManagement from './pages/BillingManagement';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import StaticReports from './pages/StaticReports';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [dbEngine, setDbEngine] = useState('SQLite / MySQL');
  const [alerts, setAlerts] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState(null);

  // Quick Add Patient state for Header button
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  useEffect(() => {
    fetchSystemStatus();
  }, []);

  const fetchSystemStatus = async () => {
    try {
      setIsRefreshing(true);
      const [kpiRes, alertsRes] = await Promise.all([
        fetch('/api/overview/kpis').then(r => r.json()),
        fetch('/api/overview/emergency-alerts').then(r => r.json())
      ]);
      if (kpiRes && kpiRes.db_engine) {
        setDbEngine(kpiRes.db_engine);
      }
      setAlerts(alertsRes || []);
    } catch (err) {
      console.error('Failed to load system status', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const tabTitles = {
    overview: 'Executive Operations Overview',
    patients: 'Patient Clinical Directory',
    doctors: 'Medical Specialists & Doctors',
    appointments: 'Consultation & Appointments',
    admissions: 'Inpatient Wards & Bed Occupancy',
    billing: 'Hospital Invoices & Revenue',
    analytics: 'Healthcare Clinical Analytics',
    reports: 'Python Static Visualizations',
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* 1. Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        dbEngine={dbEngine}
      />

      {/* 2. Main Content Area */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 min-h-screen ${
          isSidebarCollapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        {/* Sticky Top Header */}
        <Header
          activeTabTitle={tabTitles[activeTab]}
          onOpenAddPatient={() => setActiveTab('patients')}
          onRefresh={fetchSystemStatus}
          isRefreshing={isRefreshing}
          alerts={alerts}
        />

        {/* Dynamic Page Container */}
        <main className="p-8 max-w-7xl mx-auto w-full flex-1">
          {activeTab === 'overview' && (
            <OverviewDashboard
              onNavigateTab={(tab) => setActiveTab(tab)}
              onOpenAddPatient={() => setActiveTab('patients')}
            />
          )}

          {activeTab === 'patients' && (
            <PatientManagement onShowToast={showToast} />
          )}

          {activeTab === 'doctors' && (
            <DoctorManagement onShowToast={showToast} />
          )}

          {activeTab === 'appointments' && (
            <AppointmentManagement onShowToast={showToast} />
          )}

          {activeTab === 'admissions' && (
            <AdmissionsRooms onShowToast={showToast} />
          )}

          {activeTab === 'billing' && (
            <BillingManagement onShowToast={showToast} />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsDashboard
              onNavigateTab={(tab) => setActiveTab(tab)}
              onShowToast={showToast}
            />
          )}

          {activeTab === 'reports' && (
            <StaticReports onShowToast={showToast} />
          )}
        </main>
      </div>

      {/* 3. Global Toast Notifications */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-3 duration-200">
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900 text-white shadow-xl border border-slate-700 text-xs">
            {toast.type === 'success' && <CheckCircle className="w-4 h-4 text-emerald-400" />}
            {toast.type === 'info' && <Info className="w-4 h-4 text-sky-400" />}
            {toast.type === 'warning' && <AlertCircle className="w-4 h-4 text-amber-400" />}
            <span className="font-semibold">{toast.message}</span>
            <button
              onClick={() => setToast(null)}
              className="p-1 rounded-md text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

import React from 'react';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  CalendarDays,
  BedDouble,
  ReceiptText,
  BarChart3,
  FileImage,
  Activity,
  HeartPulse,
  Database,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, isCollapsed, setIsCollapsed, dbEngine }) {
  const menuItems = [
    { id: 'overview', label: 'Overview Dashboard', icon: LayoutDashboard },
    { id: 'patients', label: 'Patient Management', icon: Users },
    { id: 'doctors', label: 'Doctor Management', icon: UserCheck },
    { id: 'appointments', label: 'Appointments', icon: CalendarDays },
    { id: 'admissions', label: 'Admissions & Beds', icon: BedDouble },
    { id: 'billing', label: 'Billing & Invoices', icon: ReceiptText },
    { id: 'analytics', label: 'Healthcare Analytics', icon: BarChart3 },
    { id: 'reports', label: 'Static Visual Reports', icon: FileImage },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-slate-900 text-slate-300 z-30 transition-all duration-300 flex flex-col justify-between border-r border-slate-800 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Top Header / Logo */}
      <div>
        <div className="h-20 flex items-center justify-between px-4 border-b border-slate-800/80">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-400 flex items-center justify-center text-white shadow-lg shadow-teal-500/20 shrink-0">
              <HeartPulse className="w-6 h-6 animate-pulse" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col">
                <span className="font-extrabold text-white text-base tracking-tight leading-tight">
                  Medi<span className="text-teal-400">Core</span>
                </span>
                <span className="text-[10px] text-teal-400 font-semibold tracking-wider uppercase">
                  Hospital Dashboard
                </span>
              </div>
            )}
          </div>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1.5 mt-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20 font-semibold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-105 ${
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-teal-400'
                }`} />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Database & Health Status Badge */}
      <div className="p-4 border-t border-slate-800/80">
        {!isCollapsed ? (
          <div className="bg-slate-800/60 rounded-xl p-3 border border-slate-700/50">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-400 font-medium flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-teal-400" />
                Database Engine
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                {dbEngine || "Auto Connected"}
              </span>
              <span className="text-[10px] bg-emerald-950/80 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-800/50">
                Online
              </span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center" title={`Database Engine: ${dbEngine}`}>
            <div className="w-3 h-3 rounded-full bg-emerald-400" />
          </div>
        )}
      </div>
    </aside>
  );
}

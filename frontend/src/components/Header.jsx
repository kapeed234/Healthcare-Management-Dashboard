import React, { useState, useEffect } from 'react';
import {
  Bell,
  Search,
  Plus,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Clock,
  User
} from 'lucide-react';

export default function Header({
  activeTabTitle,
  onOpenAddPatient,
  onRefresh,
  isRefreshing,
  alerts = []
}) {
  const [time, setTime] = useState(new Date().toLocaleTimeString());
  const [showAlerts, setShowAlerts] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-20 bg-white border-b border-slate-200/80 px-8 flex items-center justify-between sticky top-0 z-20 shadow-xs">
      {/* Left: Title & Subtitle */}
      <div>
        <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">
          {activeTabTitle}
        </h1>
        <p className="text-xs text-slate-500 font-medium">
          Hospital Operational Monitoring & Clinical Analytics
        </p>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Live Clock */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold">
          <Clock className="w-3.5 h-3.5 text-teal-600" />
          <span>{time}</span>
        </div>

        {/* Refresh Button */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-teal-600 hover:border-teal-300 hover:bg-teal-50/50 transition-all disabled:opacity-50"
          title="Refresh Data"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-teal-600' : ''}`} />
        </button>

        {/* Notifications & Triage Alerts */}
        <div className="relative">
          <button
            onClick={() => setShowAlerts(!showAlerts)}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-teal-600 hover:border-teal-300 hover:bg-teal-50/50 transition-all relative"
            title="Hospital Emergency Alerts"
          >
            <Bell className="w-4 h-4" />
            {alerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {alerts.length}
              </span>
            )}
          </button>

          {/* Alerts Dropdown Popover */}
          {showAlerts && (
            <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  Clinical Triage Alerts
                </span>
                <span className="text-[11px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                  {alerts.length} Active
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 mt-2 space-y-2">
                {alerts.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3 text-center">No critical alerts currently</p>
                ) : (
                  alerts.map((al, idx) => (
                    <div key={idx} className="pt-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800">{al.title}</span>
                        <span className="text-[10px] text-slate-400">{al.timestamp}</span>
                      </div>
                      <p className="text-slate-500 mt-0.5 text-[11px] leading-relaxed">{al.description}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Quick Admit Patient Button */}
        <button
          onClick={onOpenAddPatient}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold tracking-wide shadow-sm shadow-teal-600/30 transition-all hover:shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>New Patient</span>
        </button>

        {/* User Profile Pill */}
        <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
          <div className="w-9 h-9 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-xs shadow-xs">
            HA
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-bold text-slate-800 leading-tight">Hospital Admin</span>
            <span className="text-[10px] text-teal-600 font-medium">Executive Access</span>
          </div>
        </div>
      </div>
    </header>
  );
}

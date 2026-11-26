import React, { useState, useEffect } from 'react';
import {
  Users,
  UserCheck,
  HeartHandshake,
  CalendarDays,
  BedDouble,
  LogOut,
  DollarSign,
  Star,
  Activity,
  Bed,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Clock,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import KPICard from '../components/KPICard';

export default function OverviewDashboard({ onNavigateTab, onOpenAddPatient }) {
  const [kpis, setKpis] = useState(null);
  const [monthlyTrend, setMonthlyTrend] = useState([]);
  const [conditionStats, setConditionStats] = useState([]);
  const [recentAdmissions, setRecentAdmissions] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [kpiRes, trendRes, condRes, admRes, roomRes] = await Promise.all([
        fetch('/api/overview/kpis').then(r => r.json()),
        fetch('/api/analytics/monthly-admissions').then(r => r.json()),
        fetch('/api/analytics/medical-conditions').then(r => r.json()),
        fetch('/api/overview/recent-admissions?limit=6').then(r => r.json()),
        fetch('/api/overview/rooms-summary').then(r => r.json())
      ]);
      setKpis(kpiRes);
      setMonthlyTrend(trendRes);
      setConditionStats(condRes.slice(0, 5));
      setRecentAdmissions(admRes);
      setRooms(roomRes);
    } catch (err) {
      console.error('Failed to load overview data', err);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#0d9488', '#0284c7', '#6366f1', '#e11d48', '#d97706'];

  if (loading || !kpis) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold text-slate-500">Loading Healthcare Operations Dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* 1. EXECUTIVE KPI CARDS (All 8 Metrics with icons, % changes, and comparison subtitles) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Executive Performance Indicators</h2>
            <p className="text-xs text-slate-500">Hospital-wide clinical, staffing, and revenue metrics</p>
          </div>
          <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-medium">
            Database Engine: <strong className="text-slate-800">{kpis.db_engine}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Total Patients */}
          <KPICard
            title="Total Patients"
            value={kpis.total_patients.value}
            changePct={kpis.total_patients.change_pct}
            isPositive={kpis.total_patients.is_positive}
            subtitle={kpis.total_patients.subtitle}
            icon={Users}
            color="teal"
          />

          {/* 2. Total Doctors */}
          <KPICard
            title="Total Doctors"
            value={kpis.total_doctors.value}
            changePct={kpis.total_doctors.change_pct}
            isPositive={kpis.total_doctors.is_positive}
            subtitle={kpis.total_doctors.subtitle}
            icon={UserCheck}
            color="blue"
          />

          {/* 3. Total Nurses */}
          <KPICard
            title="Total Nurses"
            value={kpis.total_nurses.value}
            changePct={kpis.total_nurses.change_pct}
            isPositive={kpis.total_nurses.is_positive}
            subtitle={kpis.total_nurses.subtitle}
            icon={HeartHandshake}
            color="indigo"
          />

          {/* 4. Total Appointments */}
          <KPICard
            title="Total Appointments"
            value={kpis.total_appointments.value}
            changePct={kpis.total_appointments.change_pct}
            isPositive={kpis.total_appointments.is_positive}
            subtitle={kpis.total_appointments.subtitle}
            icon={CalendarDays}
            color="purple"
          />

          {/* 5. Total Admissions */}
          <KPICard
            title="Total Admissions"
            value={kpis.total_admissions.value}
            changePct={kpis.total_admissions.change_pct}
            isPositive={kpis.total_admissions.is_positive}
            subtitle={kpis.total_admissions.subtitle}
            icon={BedDouble}
            color="amber"
          />

          {/* 6. Total Discharges */}
          <KPICard
            title="Total Discharges"
            value={kpis.total_discharges.value}
            changePct={kpis.total_discharges.change_pct}
            isPositive={kpis.total_discharges.is_positive}
            subtitle={kpis.total_discharges.subtitle}
            icon={LogOut}
            color="emerald"
          />

          {/* 7. Hospital Revenue */}
          <KPICard
            title="Hospital Revenue"
            value={kpis.hospital_revenue.value}
            changePct={kpis.hospital_revenue.change_pct}
            isPositive={kpis.hospital_revenue.is_positive}
            subtitle={kpis.hospital_revenue.subtitle}
            icon={DollarSign}
            color="cyan"
          />

          {/* 8. Patient Satisfaction */}
          <KPICard
            title="Patient Satisfaction"
            value={kpis.avg_satisfaction.value}
            changePct={kpis.avg_satisfaction.change_pct}
            isPositive={kpis.avg_satisfaction.is_positive}
            subtitle={kpis.avg_satisfaction.subtitle}
            icon={Star}
            color="rose"
          />
        </div>
      </div>

      {/* 2. BED OCCUPANCY STATUS BAR & CRITICAL INPATIENT SUMMARY */}
      <div className="bg-gradient-to-r from-teal-900 to-slate-900 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-ping" />
            <h3 className="text-base font-bold">Real-time Ward & Bed Occupancy</h3>
          </div>
          <p className="text-xs text-slate-300 max-w-xl">
            Currently <strong>{kpis.active_inpatient_count}</strong> active inpatients. Facility occupancy rate is at <strong>{kpis.occupancy_rate}%</strong> with <strong>{kpis.available_beds}</strong> immediately assignable beds across ICU, CCU, and general suites.
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0 w-full md:w-auto justify-between md:justify-end">
          <div className="text-center px-4 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10">
            <span className="text-[10px] uppercase font-bold tracking-wider text-teal-300 block">Total Beds</span>
            <span className="text-2xl font-black">{kpis.total_beds}</span>
          </div>
          <div className="text-center px-4 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/10">
            <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-300 block">Available</span>
            <span className="text-2xl font-black text-emerald-400">{kpis.available_beds}</span>
          </div>
          <button
            onClick={() => onNavigateTab('admissions')}
            className="px-4 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold text-xs transition-colors shadow-lg shadow-teal-500/20"
          >
            Manage Wards
          </button>
        </div>
      </div>

      {/* 3. CHARTS ROW: Monthly Admissions & Revenue Trend + Top Conditions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Admissions & Revenue Timeseries */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-800">Monthly Hospital Admissions & Revenue</h3>
              <p className="text-xs text-slate-500">Historical admission volumes and financial intake trends</p>
            </div>
            <button
              onClick={() => onNavigateTab('analytics')}
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1"
            >
              Detailed Analytics <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAdm" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                  formatter={(val, name) => [name === 'revenue' ? `$${Number(val).toLocaleString()}` : `${val} Patients`, name === 'revenue' ? 'Revenue' : 'Admissions']}
                />
                <Area type="monotone" dataKey="admissions" stroke="#0d9488" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAdm)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Diagnosed Conditions Breakdown */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800">Top Medical Conditions</h3>
            <p className="text-xs text-slate-500 mb-4">Primary diagnostic volume across patients</p>

            <div className="space-y-3.5">
              {conditionStats.map((cond, i) => (
                <div key={cond.condition} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{cond.condition}</span>
                    <span className="text-slate-500 font-medium">{cond.count.toLocaleString()} ({cond.percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${cond.percentage * 4}%`,
                        backgroundColor: COLORS[i % COLORS.length]
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Avg Stay: {cond.avg_stay_days} days</span>
                    <span>Avg Bill: ${cond.avg_billing.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('patients')}
            className="w-full mt-4 py-2.5 text-xs font-bold text-center text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-xl transition-colors"
          >
            View All Patients & Diagnoses
          </button>
        </div>
      </div>

      {/* 4. RECENT ADMISSIONS & WARD ALLOCATION TABLE */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-800">Recent Hospital Admissions</h3>
            <p className="text-xs text-slate-500">Live clinical intake, room assignment, and attending physician</p>
          </div>
          <button
            onClick={() => onNavigateTab('patients')}
            className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1"
          >
            Full Directory <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                <th className="pb-3">Patient</th>
                <th className="pb-3">Demographics</th>
                <th className="pb-3">Diagnosis</th>
                <th className="pb-3">Intake Type</th>
                <th className="pb-3">Room / Bed</th>
                <th className="pb-3">Attending Doctor</th>
                <th className="pb-3">Admission Date</th>
                <th className="pb-3 text-right">Clinical Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {recentAdmissions.map((adm) => {
                const statusStyles = {
                  Admitted: 'bg-teal-50 text-teal-700 border-teal-200',
                  Critical: 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse',
                  Observation: 'bg-amber-50 text-amber-700 border-amber-200',
                  Discharged: 'bg-slate-100 text-slate-600 border-slate-200'
                };
                return (
                  <tr key={adm.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5">
                      <div className="font-bold text-slate-800">{adm.patient_name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{adm.patient_id}</div>
                    </td>
                    <td className="py-3.5 text-slate-600">
                      {adm.age}y • {adm.gender} • <span className="font-bold text-teal-600">{adm.blood_group}</span>
                    </td>
                    <td className="py-3.5">
                      <span className="font-semibold text-slate-700">{adm.diagnosis}</span>
                    </td>
                    <td className="py-3.5">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                        adm.admission_type === 'Emergency'
                          ? 'bg-red-100 text-red-700'
                          : adm.admission_type === 'Urgent'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {adm.admission_type}
                      </span>
                    </td>
                    <td className="py-3.5 text-slate-600 font-mono text-[11px]">
                      {adm.room_number}
                    </td>
                    <td className="py-3.5 text-slate-700">
                      {adm.doctor_name}
                    </td>
                    <td className="py-3.5 text-slate-500">
                      {adm.admission_date}
                    </td>
                    <td className="py-3.5 text-right">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold border ${statusStyles[adm.status] || 'bg-slate-100 text-slate-600'}`}>
                        {adm.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  Activity,
  Calendar,
  Layers,
  Sparkles,
  Download,
  RefreshCw,
  FileImage,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';

export default function AnalyticsDashboard({ onNavigateTab, onShowToast }) {
  const [monthlyTrend, setMonthlyTrend] = useState([]);
  const [conditions, setConditions] = useState([]);
  const [demographics, setDemographics] = useState([]);
  const [insurance, setInsurance] = useState([]);
  const [admissionTypes, setAdmissionTypes] = useState([]);
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generatingCharts, setGeneratingCharts] = useState(false);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [mRes, cRes, dRes, iRes, aRes, tRes] = await Promise.all([
        fetch('/api/analytics/monthly-admissions').then(r => r.json()),
        fetch('/api/analytics/medical-conditions').then(r => r.json()),
        fetch('/api/analytics/demographics').then(r => r.json()),
        fetch('/api/analytics/insurance').then(r => r.json()),
        fetch('/api/analytics/admission-types').then(r => r.json()),
        fetch('/api/analytics/test-results').then(r => r.json())
      ]);
      setMonthlyTrend(mRes);
      setConditions(cRes);
      setDemographics(dRes);
      setInsurance(iRes);
      setAdmissionTypes(aRes);
      setTestResults(tRes);
    } catch (err) {
      console.error('Failed to load analytics data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSeabornCharts = async () => {
    try {
      setGeneratingCharts(true);
      const res = await fetch('/api/analytics/generate-seaborn-charts', {
        method: 'POST'
      });
      const data = await res.json();
      if (res.ok) {
        onShowToast && onShowToast('High-resolution Seaborn & Matplotlib charts generated!', 'success');
      }
    } catch (err) {
      console.error('Error generating charts', err);
    } finally {
      setGeneratingCharts(false);
    }
  };

  const COLORS = ['#0d9488', '#0284c7', '#6366f1', '#e11d48', '#f59e0b', '#10b981'];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold text-slate-500">Aggregating 54,000+ clinical data records...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-teal-50 text-teal-600">
              <Sparkles className="w-4 h-4" />
            </span>
            <h2 className="text-lg font-bold text-slate-800">Healthcare Clinical & Operational Analytics</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Senior Healthcare Data Analyst insights evaluated across 54,800+ patient admissions, diagnoses, and insurance billing logs
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={handleGenerateSeabornCharts}
            disabled={generatingCharts}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${generatingCharts ? 'animate-spin' : ''}`} />
            <span>{generatingCharts ? 'Generating Plots...' : 'Refresh Seaborn Plots'}</span>
          </button>

          <button
            onClick={() => onNavigateTab('reports')}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-all shadow-sm"
          >
            <FileImage className="w-3.5 h-3.5" />
            <span>View Static Gallery</span>
          </button>
        </div>
      </div>

      {/* 1. TOP METRICS ROW: Monthly Admissions & Revenue Area Chart */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-800">Monthly Admission Volume & Billed Revenue Trend</h3>
            <p className="text-xs text-slate-500">Longitudinal view across historical hospital intake cycles</p>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyTrend} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="admGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0d9488" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#0d9488" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                formatter={(val, name) => [name === 'revenue' ? `$${Number(val).toLocaleString()}` : `${val} Patients`, name === 'revenue' ? 'Gross Revenue' : 'Admissions']}
              />
              <Area type="monotone" dataKey="admissions" stroke="#0d9488" strokeWidth={3} fillOpacity={1} fill="url(#admGradient)" name="admissions" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. TWO-COLUMN ROW: Medical Conditions (Stay Days) + Demographic Age Group Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conditions vs Length of Stay */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-800">Length of Stay by Medical Condition</h3>
            <p className="text-xs text-slate-500">Average inpatient duration (days) and case volume</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={conditions} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="condition" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                  formatter={(val, name) => [name === 'avg_stay_days' ? `${val} Days` : `${val} Patients`, name === 'avg_stay_days' ? 'Avg Length of Stay' : 'Total Patients']}
                />
                <Bar dataKey="avg_stay_days" fill="#0d9488" radius={[6, 6, 0, 0]} name="avg_stay_days" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Demographics Age & Gender Crosstab */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-800">Age Bracket & Gender Distribution</h3>
            <p className="text-xs text-slate-500">Demographic composition across pediatric to senior cohorts</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demographics} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="age_group" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="male" fill="#0284c7" name="Male Patients" radius={[4, 4, 0, 0]} />
                <Bar dataKey="female" fill="#ec4899" name="Female Patients" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. THREE-COLUMN ROW: Insurance Market Share, Admission Types, Diagnostic Lab Tests */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Insurance Revenue Share */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800">Insurance Revenue Share</h3>
            <p className="text-xs text-slate-500 mb-4">Total billing aggregated by payer</p>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={insurance}
                    dataKey="revenue"
                    nameKey="provider"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    innerRadius={45}
                    paddingAngle={4}
                  >
                    {insurance.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                    formatter={(val) => [`$${Number(val).toLocaleString()}`, 'Billed Revenue']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-1.5 pt-3 border-t border-slate-100 text-xs">
            {insurance.map((ins, i) => (
              <div key={ins.provider} className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  {ins.provider}
                </span>
                <span className="font-bold text-slate-800">{ins.market_share_pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Admission Type Breakdown */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800">Intake Admission Types</h3>
            <p className="text-xs text-slate-500 mb-4">Emergency vs Elective vs Urgent</p>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={admissionTypes}
                    dataKey="count"
                    nameKey="type"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    paddingAngle={3}
                  >
                    <Cell fill="#e11d48" />
                    <Cell fill="#0284c7" />
                    <Cell fill="#f59e0b" />
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                    formatter={(val) => [`${Number(val).toLocaleString()} Patients`, 'Count']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-1.5 pt-3 border-t border-slate-100 text-xs">
            {admissionTypes.map((adm, i) => {
              const pal = ['#e11d48', '#0284c7', '#f59e0b'];
              return (
                <div key={adm.type} className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pal[i % pal.length] }} />
                    {adm.type}
                  </span>
                  <span className="font-bold text-slate-800">{adm.count.toLocaleString()} ({adm.percentage}%)</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lab Diagnostic Test Results */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800">Diagnostic Test Results</h3>
            <p className="text-xs text-slate-500 mb-4">Outcome distribution of clinical tests</p>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={testResults} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="result" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                    formatter={(val) => [`${val} Tests`, 'Volume']}
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-1.5 pt-3 border-t border-slate-100 text-xs">
            {testResults.map((t) => (
              <div key={t.result} className="flex items-center justify-between">
                <span className="text-slate-600">{t.result}</span>
                <span className="font-bold text-slate-800">{t.count.toLocaleString()} ({t.percentage}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  Receipt,
  Search,
  Filter,
  CheckCircle,
  Clock,
  Shield,
  Download,
  CreditCard,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export default function BillingManagement({ onShowToast }) {
  const [billings, setBillings] = useState([]);
  const [summary, setSummary] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [insuranceFilter, setInsuranceFilter] = useState('All');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchBillings();
    fetchSummary();
  }, [page, statusFilter, insuranceFilter]);

  const fetchBillings = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '15',
        search,
        status: statusFilter,
        insurance: insuranceFilter
      });
      const res = await fetch(`/api/billing?${params.toString()}`);
      const data = await res.json();
      setBillings(data.items || []);
      setTotal(data.total || 0);
      setTotalPages(data.total_pages || 1);
    } catch (err) {
      console.error('Error loading billing records', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    try {
      const res = await fetch('/api/billing/summary');
      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.error('Error loading revenue summary', err);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchBillings();
  };

  const handleUpdateStatus = async (billId, newStatus) => {
    try {
      const res = await fetch(`/api/billing/${billId}/status?status=${newStatus}`, {
        method: 'PATCH'
      });
      if (res.ok) {
        fetchBillings();
        fetchSummary();
        onShowToast && onShowToast(`Invoice marked as ${newStatus}`, 'success');
      }
    } catch (err) {
      console.error('Error updating status', err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Hospital Billing & Revenue Management</h2>
          <p className="text-xs text-slate-500">Invoices, insurance claim processing, and financial receivables</p>
        </div>
      </div>

      {/* Financial Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-teal-100 shadow-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 block mb-1">Gross Total Billed</span>
            <span className="text-2xl font-black text-slate-900">${summary.total_revenue.toLocaleString()}</span>
            <div className="mt-2 text-xs text-slate-400">All inpatient & outpatient charges</div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-emerald-100 shadow-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 block mb-1">Settled & Paid</span>
            <span className="text-2xl font-black text-emerald-600">${summary.paid_revenue.toLocaleString()}</span>
            <div className="mt-2 text-xs text-emerald-700 font-semibold">{summary.collection_rate_pct}% Collection Rate</div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-indigo-100 shadow-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 block mb-1">Insurance Claimed</span>
            <span className="text-2xl font-black text-indigo-600">${summary.claimed_revenue.toLocaleString()}</span>
            <div className="mt-2 text-xs text-slate-400">Pending carrier adjudication</div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-amber-100 shadow-sm">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 block mb-1">Pending Out-of-Pocket</span>
            <span className="text-2xl font-black text-amber-600">${summary.pending_revenue.toLocaleString()}</span>
            <div className="mt-2 text-xs text-slate-400">Awaiting patient settlement</div>
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by invoice ID (e.g. INV-9001), patient name, insurance..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-500"
          />
        </form>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs focus:outline-none focus:border-teal-500"
          >
            <option value="All">All Settlement Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Claimed">Claimed</option>
          </select>

          <select
            value={insuranceFilter}
            onChange={(e) => { setInsuranceFilter(e.target.value); setPage(1); }}
            className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs focus:outline-none focus:border-teal-500"
          >
            <option value="All">All Insurance Providers</option>
            <option value="Medicare">Medicare</option>
            <option value="Blue Cross">Blue Cross</option>
            <option value="Aetna">Aetna</option>
            <option value="Cigna">Cigna</option>
            <option value="UnitedHealthcare">UnitedHealthcare</option>
          </select>
        </div>
      </div>

      {/* Billing Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3.5 px-4">Invoice ID</th>
                <th className="py-3.5 px-4">Patient Name</th>
                <th className="py-3.5 px-4">Diagnosis</th>
                <th className="py-3.5 px-4">Insurance Carrier</th>
                <th className="py-3.5 px-4">Base Charge</th>
                <th className="py-3.5 px-4">Tax & Discount</th>
                <th className="py-3.5 px-4">Total Amount</th>
                <th className="py-3.5 px-4">Payment Status</th>
                <th className="py-3.5 px-4 text-center">Settlement Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-400">
                    Loading billing invoices...
                  </td>
                </tr>
              ) : billings.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-400">
                    No matching billing invoices found.
                  </td>
                </tr>
              ) : (
                billings.map((bill) => {
                  const statusColors = {
                    Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    Claimed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
                    Pending: 'bg-amber-50 text-amber-700 border-amber-200'
                  };

                  return (
                    <tr key={bill.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                        {bill.invoice_id}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{bill.patient_name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{bill.patient_code}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        {bill.diagnosis}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-full text-[11px]">
                          {bill.insurance_provider}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        ${bill.billing_amount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                        +${bill.tax} tax / -${bill.discount} disc
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-slate-900 text-sm">
                        ${bill.total_amount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold border ${statusColors[bill.payment_status] || 'bg-slate-100'}`}>
                          {bill.payment_status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {bill.payment_status !== 'Paid' ? (
                          <button
                            onClick={() => handleUpdateStatus(bill.id, 'Paid')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors shadow-2xs"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Mark Paid</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-emerald-600 font-semibold flex items-center justify-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> Settled
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div>
            Showing <strong className="text-slate-800">{billings.length}</strong> of <strong className="text-slate-800">{total}</strong> invoices
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-100"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold text-slate-700">Page {page} of {totalPages}</span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-100"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

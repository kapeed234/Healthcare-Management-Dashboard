import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  UserCheck,
  Star,
  Activity,
  Phone,
  Mail,
  Award,
  Users,
  Calendar,
  X,
  Edit2,
  Trash2,
  CheckCircle,
  Clock
} from 'lucide-react';

export default function DoctorManagement({ onShowToast }) {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(false);

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    specialization: 'Cardiologist',
    department_id: 1,
    email: '',
    phone: '',
    experience_years: 10,
    consultation_fee: 180,
    rating: 4.9,
    status: 'On Duty'
  });

  const [editFormData, setEditFormData] = useState({});

  useEffect(() => {
    fetchDoctors();
    fetchDepartments();
  }, [deptFilter, statusFilter]);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        search,
        department: deptFilter,
        status: statusFilter
      });
      const res = await fetch(`/api/doctors?${params.toString()}`);
      const data = await res.json();
      setDoctors(data);
    } catch (err) {
      console.error('Error fetching doctors', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await fetch('/api/doctors/departments');
      const data = await res.json();
      setDepartments(data);
    } catch (err) {
      console.error('Error fetching departments', err);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDoctors();
  };

  const handleToggleStatus = async (docId, newStatus) => {
    try {
      const res = await fetch(`/api/doctors/${docId}/status?status=${encodeURIComponent(newStatus)}`, {
        method: 'PATCH'
      });
      if (res.ok) {
        fetchDoctors();
        onShowToast && onShowToast(`Doctor status updated to ${newStatus}`, 'success');
      }
    } catch (err) {
      console.error('Error toggling doctor status', err);
    }
  };

  const handleSaveAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/doctors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          department_id: parseInt(formData.department_id, 10),
          experience_years: parseInt(formData.experience_years, 10),
          consultation_fee: parseFloat(formData.consultation_fee),
          rating: parseFloat(formData.rating)
        })
      });
      if (res.ok) {
        setIsAddOpen(false);
        fetchDoctors();
        onShowToast && onShowToast('Doctor added to hospital directory!', 'success');
        setFormData({
          name: '',
          specialization: 'Cardiologist',
          department_id: 1,
          email: '',
          phone: '',
          experience_years: 10,
          consultation_fee: 180,
          rating: 4.9,
          status: 'On Duty'
        });
      }
    } catch (err) {
      console.error('Error adding doctor', err);
    }
  };

  const handleOpenEdit = (doc) => {
    setSelectedDoctor(doc);
    setEditFormData({
      name: doc.name,
      specialization: doc.specialization,
      department_id: doc.department_id || 1,
      email: doc.email || '',
      phone: doc.phone || '',
      experience_years: doc.experience_years,
      consultation_fee: doc.consultation_fee,
      rating: doc.rating,
      status: doc.status
    });
    setIsEditOpen(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/doctors/${selectedDoctor.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...editFormData,
          department_id: parseInt(editFormData.department_id, 10),
          experience_years: parseInt(editFormData.experience_years, 10),
          consultation_fee: parseFloat(editFormData.consultation_fee),
          rating: parseFloat(editFormData.rating)
        })
      });
      if (res.ok) {
        setIsEditOpen(false);
        fetchDoctors();
        onShowToast && onShowToast('Doctor information updated!', 'success');
      }
    } catch (err) {
      console.error('Error updating doctor', err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Medical Staff & Doctor Management</h2>
          <p className="text-xs text-slate-500">Physician directory, clinical specialties, and availability control</p>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm shadow-teal-600/30 transition-all hover:shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Add Doctor</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by doctor name, specialty, ID (e.g. DOC-101)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-500"
          />
        </form>

        <div className="flex items-center gap-3">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs focus:outline-none focus:border-teal-500"
          >
            <option value="All">All Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.name}>{d.name}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs focus:outline-none focus:border-teal-500"
          >
            <option value="All">All Statuses</option>
            <option value="On Duty">On Duty</option>
            <option value="In Surgery">In Surgery</option>
            <option value="On Call">On Call</option>
            <option value="Off Duty">Off Duty</option>
          </select>
        </div>
      </div>

      {/* Doctor Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-3 py-16 text-center text-slate-400">
            <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <span>Loading medical specialists...</span>
          </div>
        ) : doctors.length === 0 ? (
          <div className="col-span-3 py-16 text-center text-slate-400">
            No doctors found matching the query.
          </div>
        ) : (
          doctors.map((doc) => {
            const statusConfig = {
              'On Duty': { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
              'In Surgery': { bg: 'bg-indigo-50 text-indigo-700 border-indigo-200 animate-pulse', dot: 'bg-indigo-500' },
              'On Call': { bg: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
              'Off Duty': { bg: 'bg-slate-100 text-slate-500 border-slate-200', dot: 'bg-slate-400' }
            };
            const cfg = statusConfig[doc.status] || statusConfig['On Duty'];

            return (
              <div
                key={doc.id}
                className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Doctor Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-slate-800 to-slate-700 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                        {doc.name.replace('Dr. ', '').charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">{doc.name}</h3>
                        <p className="text-xs text-teal-600 font-semibold">{doc.specialization}</p>
                        <span className="text-[10px] text-slate-400 font-mono">{doc.doctor_id}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(doc)}
                        className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="Edit Doctor Details"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Badges & Department */}
                  <div className="flex items-center justify-between mt-3 text-xs">
                    <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[11px]">
                      {doc.department_name}
                    </span>
                    <div className="flex items-center gap-1 font-bold text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{doc.rating}</span>
                    </div>
                  </div>

                  {/* Workload Stats */}
                  <div className="grid grid-cols-3 gap-2 my-4 py-3 border-y border-slate-100 text-center text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Experience</span>
                      <span className="font-bold text-slate-800">{doc.experience_years} yrs</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Active Inpatients</span>
                      <span className="font-bold text-teal-600">{doc.patient_count}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Appointments</span>
                      <span className="font-bold text-slate-800">{doc.total_appointments}</span>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="space-y-1.5 text-xs text-slate-500 mb-4">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{doc.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{doc.phone}</span>
                    </div>
                  </div>
                </div>

                {/* Status Toggle Bar */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                    <span className="font-bold text-slate-700">{doc.status}</span>
                  </div>

                  <select
                    value={doc.status}
                    onChange={(e) => handleToggleStatus(doc.id, e.target.value)}
                    className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:border-teal-500 focus:outline-none"
                  >
                    <option value="On Duty">On Duty</option>
                    <option value="In Surgery">In Surgery</option>
                    <option value="On Call">On Call</option>
                    <option value="Off Duty">Off Duty</option>
                  </select>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ADD DOCTOR MODAL */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-800">Add Doctor to Roster</h3>
              <button onClick={() => setIsAddOpen(false)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="space-y-4 my-4 text-xs">
              <div>
                <label className="font-bold text-slate-600 block mb-1">Doctor Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Dr. Gregory House"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Specialization *</label>
                  <input
                    type="text"
                    required
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Department</label>
                  <select
                    value={formData.department_id}
                    onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Experience (Years)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.experience_years}
                    onChange={(e) => setFormData({ ...formData, experience_years: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Consultation Fee ($)</label>
                  <input
                    type="number"
                    value={formData.consultation_fee}
                    onChange={(e) => setFormData({ ...formData, consultation_fee: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="doctor@hospital.org"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Phone</label>
                  <input
                    type="text"
                    placeholder="+1 555-0199"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 text-white font-bold hover:bg-teal-700 shadow-sm"
                >
                  Add Doctor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

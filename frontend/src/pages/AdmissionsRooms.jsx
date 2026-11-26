import React, { useState, useEffect } from 'react';
import {
  BedDouble,
  LogOut,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Building,
  User,
  Activity,
  Layers,
  Bed,
  X
} from 'lucide-react';

export default function AdmissionsRooms({ onShowToast }) {
  const [admissions, setAdmissions] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [statusFilter, setStatusFilter] = useState('Admitted');
  const [loading, setLoading] = useState(false);
  const [dischargeModalOpen, setDischargeModalOpen] = useState(false);
  const [selectedAdm, setSelectedAdm] = useState(null);

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [admRes, roomRes] = await Promise.all([
        fetch(`/api/admissions?status=${statusFilter}`).then(r => r.json()),
        fetch('/api/admissions/rooms').then(r => r.json())
      ]);
      setAdmissions(admRes);
      setRooms(roomRes);
    } catch (err) {
      console.error('Error fetching admissions and rooms data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDischarge = async () => {
    if (!selectedAdm) return;
    try {
      const res = await fetch(`/api/admissions/${selectedAdm.id}/discharge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          discharge_notes: "Patient cleared and discharged by attending physician"
        })
      });
      if (res.ok) {
        setDischargeModalOpen(false);
        fetchData();
        onShowToast && onShowToast(`Patient ${selectedAdm.patient_name} safely discharged and bed freed!`, 'success');
      }
    } catch (err) {
      console.error('Error discharging patient', err);
    }
  };

  const totalBeds = rooms.reduce((acc, r) => acc + r.bed_count, 0);
  const totalOccupied = rooms.reduce((acc, r) => acc + r.occupied_beds, 0);
  const totalAvailable = Math.max(0, totalBeds - totalOccupied);
  const occupancyPct = totalBeds > 0 ? Math.round((totalOccupied / totalBeds) * 100) : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Hospital Inpatient Admissions & Ward Management</h2>
          <p className="text-xs text-slate-500">Facility bed allocation, clinical room occupancy, and patient discharge workflow</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-teal-50 text-teal-700 text-xs font-bold border border-teal-200">
            {occupancyPct}% Facility Capacity
          </span>
        </div>
      </div>

      {/* Ward & Bed Occupancy Visual Cards */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Building className="w-5 h-5 text-teal-600" />
            <h3 className="text-base font-bold text-slate-800">Hospital Wards & Bed Status</h3>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-emerald-600">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Available ({totalAvailable})
            </span>
            <span className="flex items-center gap-1.5 text-rose-600">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Occupied ({totalOccupied})
            </span>
            <span className="flex items-center gap-1.5 text-amber-600">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Maintenance
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {rooms.map((room) => {
            const isFull = room.occupied_beds >= room.bed_count;
            const isMaint = room.status === 'Maintenance';
            const cardBg = isMaint
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : isFull
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-emerald-50/70 border-emerald-200 text-emerald-900';

            return (
              <div
                key={room.id}
                className={`p-3.5 rounded-2xl border ${cardBg} transition-all hover:scale-[1.02] flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-bold mb-1">
                    <span className="font-mono text-sm">{room.room_number}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/70 shadow-2xs font-semibold">
                      Fl {room.floor}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold opacity-90 block">{room.ward_type}</span>
                </div>

                <div className="mt-3 pt-2 border-t border-black/5 flex items-center justify-between text-xs">
                  <span className="text-[10px] font-medium opacity-80">Beds:</span>
                  <span className="font-extrabold">{room.occupied_beds} / {room.bed_count}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Inpatients & Admissions Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BedDouble className="w-5 h-5 text-teal-600" />
            <h3 className="text-base font-bold text-slate-800">Inpatient Clinical Stays</h3>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold focus:outline-none focus:border-teal-500"
            >
              <option value="All">All Inpatients</option>
              <option value="Admitted">Currently Admitted</option>
              <option value="Critical">Critical Care</option>
              <option value="Observation">Observation</option>
              <option value="Discharged">Discharged Records</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase text-[10px] tracking-wider font-bold">
                <th className="py-3.5 px-4">Admission ID</th>
                <th className="py-3.5 px-4">Patient Name</th>
                <th className="py-3.5 px-4">Room & Bed</th>
                <th className="py-3.5 px-4">Intake Type</th>
                <th className="py-3.5 px-4">Diagnosis</th>
                <th className="py-3.5 px-4">Attending Doctor</th>
                <th className="py-3.5 px-4">Admission Date</th>
                <th className="py-3.5 px-4">Clinical State</th>
                <th className="py-3.5 px-4 text-center">Discharge Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-400">
                    Loading hospital admissions...
                  </td>
                </tr>
              ) : admissions.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-400">
                    No matching admission records found.
                  </td>
                </tr>
              ) : (
                admissions.map((adm) => {
                  const statusColors = {
                    Admitted: 'bg-teal-50 text-teal-700 border-teal-200',
                    Critical: 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse',
                    Observation: 'bg-amber-50 text-amber-700 border-amber-200',
                    Discharged: 'bg-slate-100 text-slate-500 border-slate-200'
                  };

                  return (
                    <tr key={adm.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                        {adm.admission_id}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{adm.patient_name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{adm.patient_code} • {adm.blood_group}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-700 font-bold">
                        {adm.room_number || 'GEN-301'} ({adm.bed_number || 'B-1'})
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                          {adm.admission_type}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {adm.diagnosis}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        {adm.doctor_name}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        <div>{adm.admission_date}</div>
                        {adm.discharge_date && (
                          <div className="text-[10px] text-emerald-600 font-semibold">Discharged: {adm.discharge_date}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold border ${statusColors[adm.status] || 'bg-slate-100'}`}>
                          {adm.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {adm.status !== 'Discharged' ? (
                          <button
                            onClick={() => { setSelectedAdm(adm); setDischargeModalOpen(true); }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] transition-colors shadow-2xs"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Discharge</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Discharged</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DISCHARGE CONFIRMATION MODAL */}
      {dischargeModalOpen && selectedAdm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mb-4">
              <LogOut className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">Confirm Patient Discharge</h3>
            <p className="text-xs text-slate-500 my-2">
              Are you sure you want to process the clinical discharge for <strong>{selectedAdm.patient_name}</strong> ({selectedAdm.admission_id})?
            </p>
            <div className="p-3 bg-slate-50 rounded-xl my-3 text-xs text-slate-700 space-y-1">
              <div>• Attending Physician: <strong>{selectedAdm.doctor_name}</strong></div>
              <div>• Assigned Bed: <strong>{selectedAdm.room_number} ({selectedAdm.bed_number})</strong> will be freed</div>
              <div>• Diagnosis: <strong>{selectedAdm.diagnosis}</strong></div>
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <button
                onClick={() => setDischargeModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDischarge}
                className="px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 shadow-sm"
              >
                Confirm Discharge & Release Bed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

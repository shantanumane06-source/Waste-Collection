import React, { useState, useEffect } from "react";
import { ShieldCheck, Users, Truck, Calendar, RefreshCw, CheckCircle2, MessageSquare, AlertTriangle } from "lucide-react";
import { getAdminStats, getAllBookings, getAllComplaints, resolveComplaint } from "../api";

export default function AdminScreen() {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resolvingId, setResolvingId] = useState(null);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, bookRes, compRes] = await Promise.allSettled([
        getAdminStats(),
        getAllBookings(),
        getAllComplaints(),
      ]);

      if (statsRes.status === "fulfilled" && statsRes.value.data) {
        setStats(statsRes.value.data);
      }
      if (bookRes.status === "fulfilled" && bookRes.value.data) {
        setBookings(bookRes.value.data || []);
      }
      if (compRes.status === "fulfilled" && compRes.value.data) {
        setComplaints(compRes.value.data || []);
      }
    } catch (err) {
      console.error("Admin data error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleResolveComplaint = async (id) => {
    setResolvingId(id);
    try {
      await resolveComplaint(id);
      alert(`Complaint #${id} resolved!`);
      await loadAdminData();
    } catch (err) {
      alert("Failed to resolve complaint: " + (err.response?.data?.message || err.message));
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <div className="p-4 space-y-5 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900 tracking-tight">Admin Dashboard</h1>
          <p className="text-xs text-gray-500">Platform operations & overview</p>
        </div>
        <button
          onClick={loadAdminData}
          className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-green-600 active-press"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-green-600" : ""}`} />
        </button>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 font-medium uppercase block">Total Users</span>
            <span className="text-base font-extrabold text-gray-900">{stats?.totalUsers || 0}</span>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-green-50 text-green-600 flex items-center justify-center font-bold">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 font-medium uppercase block">Collectors</span>
            <span className="text-base font-extrabold text-gray-900">{stats?.totalCollectors || 0}</span>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 font-medium uppercase block">Total Pickups</span>
            <span className="text-base font-extrabold text-gray-900">{stats?.totalBookings || bookings.length}</span>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 font-medium uppercase block">Complaints</span>
            <span className="text-base font-extrabold text-gray-900">{stats?.pendingComplaints || complaints.length}</span>
          </div>
        </div>
      </div>

      {/* Unresolved Complaints Feed */}
      <div>
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
          System Complaints ({complaints.length})
        </h2>
        {complaints.length === 0 ? (
          <div className="bg-white p-4 text-center rounded-2xl border border-gray-100 text-xs text-gray-400">
            No active system complaints.
          </div>
        ) : (
          <div className="space-y-2.5">
            {complaints.slice(0, 5).map((comp) => (
              <div key={comp.id} className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-gray-900">#{comp.id} • {comp.category}</span>
                  <span className={`badge ${comp.status === 'RESOLVED' ? 'badge-success' : 'badge-warning'}`}>
                    {comp.status}
                  </span>
                </div>
                <p className="text-xs text-gray-600">{comp.description}</p>
                {comp.status !== "RESOLVED" && (
                  <button
                    onClick={() => handleResolveComplaint(comp.id)}
                    disabled={resolvingId === comp.id}
                    className="w-full py-1.5 bg-green-600 text-white font-bold text-xs rounded-xl shadow-sm active-press"
                  >
                    {resolvingId === comp.id ? "Resolving..." : "Mark Resolved"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* All Bookings Table Feed */}
      <div>
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
          Recent Platform Bookings ({bookings.length})
        </h2>
        {bookings.length === 0 ? (
          <div className="bg-white p-4 text-center rounded-2xl border border-gray-100 text-xs text-gray-400">
            No bookings record found.
          </div>
        ) : (
          <div className="space-y-2">
            {bookings.slice(0, 6).map((b) => (
              <div key={b.id} className="bg-white p-3 rounded-2xl border border-gray-100 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-gray-900 block">#{b.id} • {b.wasteType}</span>
                  <span className="text-[10px] text-gray-400">
                    {b.weightKg} kg • {b.address?.city || "Mumbai"}
                  </span>
                </div>
                <span className={`badge ${
                  b.status === 'COMPLETED' ? 'badge-success' :
                  b.status === 'CANCELLED' ? 'badge-error' : 'badge-warning'
                }`}>
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

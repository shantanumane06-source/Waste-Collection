import React, { useState, useEffect } from "react";
import { Truck, CheckCircle2, Clock, MapPin, RefreshCw, Power, AlertCircle } from "lucide-react";
import { getMyCollectorProfile, setAvailability, getCollectorBookings, getPendingBookings, assignCollector, updateBookingStatus } from "../api";
import { useAuth } from "../context/AuthContext";

export default function CollectorScreen() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [isAvailable, setIsAvailable] = useState(true);
  const [assignedJobs, setAssignedJobs] = useState([]);
  const [pendingJobs, setPendingJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const loadCollectorData = async () => {
    setLoading(true);
    try {
      const [profRes, myJobsRes, pendJobsRes] = await Promise.allSettled([
        getMyCollectorProfile(),
        getCollectorBookings(),
        getPendingBookings(),
      ]);

      if (profRes.status === "fulfilled" && profRes.value.data) {
        setProfile(profRes.value.data);
        setIsAvailable(profRes.value.data.available ?? true);
      }
      if (myJobsRes.status === "fulfilled") {
        setAssignedJobs(myJobsRes.value.data || []);
      }
      if (pendJobsRes.status === "fulfilled") {
        setPendingJobs(pendJobsRes.value.data || []);
      }
    } catch (err) {
      console.error("Collector data load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCollectorData();
  }, []);

  const handleToggleAvailability = async () => {
    const nextState = !isAvailable;
    setIsAvailable(nextState);
    try {
      await setAvailability(nextState);
    } catch (err) {
      setIsAvailable(!nextState); // revert
      alert("Failed to update availability: " + (err.response?.data?.message || err.message));
    }
  };

  const handleAcceptJob = async (jobId) => {
    setUpdatingId(jobId);
    try {
      await assignCollector(jobId, profile?.id || 1);
      alert(`Job #${jobId} assigned to you!`);
      await loadCollectorData();
    } catch (err) {
      alert("Failed to accept job: " + (err.response?.data?.message || err.message));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleUpdateStatus = async (jobId, newStatus) => {
    setUpdatingId(jobId);
    try {
      await updateBookingStatus(jobId, newStatus);
      alert(`Job #${jobId} status updated to ${newStatus}`);
      await loadCollectorData();
    } catch (err) {
      alert("Failed to update job status: " + (err.response?.data?.message || err.message));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="p-4 space-y-5 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900 tracking-tight">Collector Dashboard</h1>
          <p className="text-xs text-gray-500">Pickup route management & job dispatches</p>
        </div>
        <button
          onClick={loadCollectorData}
          className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-green-600 active-press"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-green-600" : ""}`} />
        </button>
      </div>

      {/* Collector Status Card */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white ${
            isAvailable ? "bg-green-600 shadow-md shadow-green-600/30" : "bg-gray-400"
          }`}>
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-xs text-gray-900">{profile?.name || user?.name || "Eco Collector"}</h3>
              <span className="text-[10px] text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded-md">
                ★ {profile?.rating || "4.9"}
              </span>
            </div>
            <span className="text-[11px] text-gray-500 block">
              Vehicle: {profile?.vehicleNo || "MH-04-ECO-2026"}
            </span>
          </div>
        </div>

        <button
          onClick={handleToggleAvailability}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all active-press ${
            isAvailable
              ? "bg-green-100 text-green-700 border border-green-200"
              : "bg-gray-100 text-gray-600 border border-gray-200"
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          <span>{isAvailable ? "ONLINE" : "OFFLINE"}</span>
        </button>
      </div>

      {/* Assigned Pickups Section */}
      <div>
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
          My Active Pickups ({assignedJobs.length})
        </h2>

        {assignedJobs.length === 0 ? (
          <div className="bg-white p-4 text-center rounded-2xl border border-gray-100 text-xs text-gray-400">
            No active pickups assigned. Check available requests below.
          </div>
        ) : (
          <div className="space-y-3">
            {assignedJobs.map((job) => (
              <div key={job.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-gray-900">#{job.id} • {job.wasteType}</span>
                  <span className="badge badge-info">{job.status}</span>
                </div>

                <div className="text-xs text-gray-500 space-y-1">
                  {job.address && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      <span>{job.address.street}, {job.address.city}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    <span>Weight: {job.weightKg} kg</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100 flex gap-2">
                  {job.status !== "COMPLETED" && (
                    <button
                      onClick={() => handleUpdateStatus(job.id, "COMPLETED")}
                      disabled={updatingId === job.id}
                      className="flex-1 bg-green-600 text-white py-2 rounded-xl text-xs font-bold shadow-sm active-press"
                    >
                      {updatingId === job.id ? "Updating..." : "Mark Pickup Completed"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Available Pending Requests */}
      <div>
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
          Available Unassigned Requests ({pendingJobs.length})
        </h2>

        {pendingJobs.length === 0 ? (
          <div className="bg-white p-4 text-center rounded-2xl border border-gray-100 text-xs text-gray-400">
            No unassigned pending pickup requests in your area.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingJobs.map((job) => (
              <div key={job.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-xs text-gray-900">#{job.id} • {job.wasteType}</h4>
                  <span className="text-[11px] text-gray-500 block">
                    {job.address?.city || "Area"} • {job.weightKg} kg
                  </span>
                </div>

                <button
                  onClick={() => handleAcceptJob(job.id)}
                  disabled={updatingId === job.id}
                  className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm active-press"
                >
                  {updatingId === job.id ? "Accepting..." : "Accept Job"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

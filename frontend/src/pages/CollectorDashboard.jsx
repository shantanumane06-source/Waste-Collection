import { useState, useEffect } from "react";
import Card from "../components/Card";
import {
  getPendingBookings, getCollectorBookings,
  updateBookingStatus, getMyCollectorProfile, setAvailability
} from "../api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function StatCard({ icon, value, label, valueColor, trend, trendUp }) {
  return (
    <Card className="flex flex-col gap-1">
      <div className="flex items-center justify-between mb-1">
        <span className="text-2xl">{icon}</span>
        {trend && (
          <span className={`text-xs font-bold ${trendUp ? "text-green-500" : "text-red-400"}`}>
            {trendUp ? "↑" : "↓"} {trend}
          </span>
        )}
      </div>
      <p className={`text-2xl font-bold ${valueColor}`}>{value}</p>
      <p className="text-xs text-gray-500">{label}</p>
    </Card>
  );
}

const WASTE_ICONS = { DRY: "🗞️", WET: "🥬", PLASTIC: "🧴", E_WASTE: "💻" };

export default function CollectorDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [pendingReqs, setPendingReqs] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [activeTab, setActiveTab] = useState("requests");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== "COLLECTOR") { navigate("/collector"); return; }
    Promise.all([
      getMyCollectorProfile().then(r => setProfile(r.data)),
      getPendingBookings().then(r => setPendingReqs(r.data)),
      getCollectorBookings().then(r => setMyBookings(r.data)),
    ]).finally(() => setLoading(false));
  }, [user, navigate]);

  async function handlePickup(id) {
    try {
      const { data } = await updateBookingStatus(id, "COMPLETED");
      setPendingReqs(prev => prev.filter(r => r.id !== id));
      setMyBookings(prev => prev.map(b => b.id === id ? data : b));
    } catch { alert("Failed to update status."); }
  }

  async function toggleAvailability() {
    if (!profile) return;
    try {
      const { data } = await setAvailability(!profile.available);
      setProfile(data);
    } catch { alert("Failed to update availability."); }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-4xl animate-spin">♻️</div>
    </div>
  );

  const completedCount = myBookings.filter(b => b.status === "COMPLETED").length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">

      {/* Profile card */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4 mb-6 shadow-sm">
        <div className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl flex-shrink-0"
          style={{ background: "linear-gradient(135deg, #25a868, #2563eb)" }}>
          {profile?.name?.slice(0, 2).toUpperCase() || "EC"}
        </div>
        <div className="flex-1">
          <p className="font-semibold text-base">{profile?.name || user?.name}</p>
          <p className="text-xs text-gray-500">
            Collector ID: {profile?.id} · Vehicle: {profile?.vehicleNumber || "N/A"}
          </p>
          <div className="flex gap-2 mt-1.5 flex-wrap">
            <span className={`badge ${profile?.available ? "badge-green" : "badge-warn"}`}>
              ● {profile?.available ? "Active" : "Unavailable"}
            </span>
            {profile?.zone && <span className="badge badge-blue">Zone: {profile.zone}</span>}
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={toggleAvailability}
            className="px-3 py-1.5 border-[1.5px] border-gray-200 rounded-lg text-xs font-semibold text-gray-700 hover:bg-emerald-50 cursor-pointer transition-colors bg-transparent">
            {profile?.available ? "Go Offline" : "Go Online"}
          </button>
          <button onClick={logout}
            className="px-3 py-1.5 border-[1.5px] border-red-200 rounded-lg text-xs font-semibold text-red-500 hover:bg-red-50 cursor-pointer transition-colors bg-transparent">
            Logout
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
        <div className="col-span-2 sm:col-span-1 rounded-xl p-5 text-white flex flex-col gap-1"
          style={{ background: "linear-gradient(135deg, #1a7a4a, #1149a3)" }}>
          <p className="text-xs opacity-80">Total Pickups</p>
          <p className="text-3xl font-bold">{completedCount}</p>
          <p className="text-xs opacity-70">this account</p>
        </div>
        <StatCard icon="📦" value={pendingReqs.length} label="Pending Requests"
          valueColor="text-blue-600" trend={`${pendingReqs.length} today`} trendUp={pendingReqs.length > 0} />
        <StatCard icon="⭐" value={profile?.rating?.toFixed(1) || "—"} label="Average Rating"
          valueColor="text-amber-500" />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-emerald-50 rounded-xl p-1 mb-6">
        {[
          { key: "requests", label: "📦 Nearby Requests" },
          { key: "mine", label: "✅ My Pickups" },
          { key: "profile", label: "👤 My Profile" },
        ].map(({ key, label }) => (
          <button key={key} onClick={() => setActiveTab(key)}
            className={`flex-1 py-2 rounded-[9px] text-sm font-bold border-none cursor-pointer transition-all ${
              activeTab === key ? "bg-white text-emerald-700 shadow-sm" : "bg-transparent text-gray-700"
            }`}>
            {label}
          </button>
        ))}
      </div>

      {/* Requests */}
      {activeTab === "requests" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {pendingReqs.length === 0 ? (
            <p className="text-gray-500 col-span-2 text-center py-10">No pending requests right now.</p>
          ) : pendingReqs.map((req) => (
            <div key={req.id} className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-3 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-sm text-gray-900">📍 {req.address}</p>
                  <p className="text-xs text-gray-500 mt-0.5">👤 {req.userName}</p>
                </div>
                <span className="badge badge-blue">{WASTE_ICONS[req.wasteType]} {req.wasteType?.replace("_", "-")}</span>
              </div>
              <p className="text-xs text-gray-500">⏰ {req.dateTime ? new Date(req.dateTime).toLocaleString() : "—"}</p>
              <div className="flex gap-2">
                <button onClick={() => handlePickup(req.id)}
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg border-none cursor-pointer transition-colors">
                  ✅ Mark Completed
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* My Pickups */}
      {activeTab === "mine" && (
        <div className="flex flex-col gap-3">
          {myBookings.length === 0 ? (
            <p className="text-gray-500 text-center py-10">No assigned pickups yet.</p>
          ) : myBookings.map((b) => (
            <div key={b.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex items-center justify-between gap-3 shadow-sm">
              <div>
                <p className="font-bold text-sm">{WASTE_ICONS[b.wasteType]} {b.wasteType?.replace("_", "-")}</p>
                <p className="text-xs text-gray-500">📍 {b.address}</p>
                <p className="text-xs text-gray-500">👤 {b.userName} · {b.dateTime ? new Date(b.dateTime).toLocaleString() : "—"}</p>
              </div>
              <span className={`badge ${b.status === "COMPLETED" ? "badge-green" : "badge-blue"}`}>
                {b.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Profile */}
      {activeTab === "profile" && (
        <Card title="Profile Details">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            {[
              { label: "Full Name", value: profile?.name || user?.name },
              { label: "Email", value: user?.email },
              { label: "Mobile", value: profile?.mobile || "—" },
              { label: "Vehicle Number", value: profile?.vehicleNumber || "—" },
              { label: "Assigned Zone", value: profile?.zone || "—" },
              { label: "Total Pickups", value: completedCount },
              { label: "Rating", value: profile?.rating ? `${profile.rating.toFixed(1)} ⭐` : "—" },
              { label: "Status", value: profile?.available ? "Active ✅" : "Offline 🔴" },
            ].map(({ label, value }) => (
              <div key={label} className="bg-gray-50 rounded-xl p-3 border border-gray-200">
                <p className="text-xs text-gray-500 mb-0.5">{label}</p>
                <p className="font-semibold text-gray-900">{value}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

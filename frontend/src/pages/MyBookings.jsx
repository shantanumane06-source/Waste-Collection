import { useState, useEffect } from "react";
import Card from "../components/Card";
import StatusBadge from "../components/StatusBadge";
import LocationTracker from "../components/LocationTracker";
import { getMyBookings, cancelBooking } from "../api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const TABS = [
  { key: "all", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "ASSIGNED", label: "Assigned" },
  { key: "COMPLETED", label: "Completed" },
  { key: "CANCELLED", label: "Cancelled" },
];

const WASTE_ICONS = { DRY: "🗞️", WET: "🥬", PLASTIC: "🧴", E_WASTE: "💻" };
const SUB_LABELS = { ONE_TIME: "One-Time", WEEKLY: "Weekly", MONTHLY: "Monthly" };
const PAY_LABELS = { CASH: "Cash", ONLINE: "Online / UPI" };

export default function MyBookings() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    getMyBookings()
      .then((r) => setBookings(r.data))
      .catch(() => setError("Failed to load bookings."))
      .finally(() => setLoading(false));
  }, [user, navigate]);

  const visible = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  async function handleCancel(id) {
    try {
      const { data } = await cancelBooking(id);
      setBookings((prev) => prev.map((b) => (b.id === id ? data : b)));
    } catch {
      alert("Failed to cancel booking.");
    }
  }

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center text-gray-500">
      <div className="text-4xl mb-3 animate-spin">♻️</div>
      <p>Loading your bookings…</p>
    </div>
  );

  if (error) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center text-red-500">{error}</div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
      <p className="text-sm text-gray-500 mt-1 mb-6">Track all your waste pickup requests</p>

      {/* Filter tabs */}
      <div className="flex gap-1 bg-emerald-50 rounded-xl p-1 mb-6 overflow-x-auto">
        {TABS.map(({ key, label }) => (
          <button key={key} onClick={() => setFilter(key)}
            className={`flex-shrink-0 px-4 py-2 rounded-[9px] text-sm font-semibold border-none cursor-pointer transition-all duration-150 ${
              filter === key ? "bg-white text-emerald-700 shadow-sm" : "bg-transparent text-gray-700 hover:bg-white/60"
            }`}>
            {label}
            <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${
              filter === key ? "bg-green-100 text-emerald-700" : "bg-white text-gray-500"
            }`}>
              {key === "all" ? bookings.length : bookings.filter((b) => b.status === key).length}
            </span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <Card className="text-center py-12 text-gray-500">
          <p className="text-4xl mb-3">📭</p>
          <p className="text-sm font-semibold">No bookings found for this filter.</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {visible.map((b) => (
            <div key={b.id}
              onClick={() => setSelectedBooking(b)}
              className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-3 shadow-sm hover:shadow-md hover:border-emerald-300 cursor-pointer transition-all">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-sm">
                    {WASTE_ICONS[b.wasteType] || "♻️"} {b.wasteType?.replace("_", "-")}
                  </span>
                  <span className="text-xs text-gray-500">#{b.id}</span>
                </div>
                <p className="text-xs text-gray-500 truncate">📍 {b.address}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  🕐 {b.dateTime ? new Date(b.dateTime).toLocaleString() : "—"} · 👷 {b.collectorName}
                </p>
                <div className="flex flex-wrap gap-2 mt-2 text-xs">
                  {b.subscription && <span className="badge badge-blue">{SUB_LABELS[b.subscription] || b.subscription}</span>}
                  {b.payment && <span className="badge badge-purple">{PAY_LABELS[b.payment] || b.payment}</span>}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <StatusBadge status={b.status?.toLowerCase()} />
                {b.status === "PENDING" && (
                  <button onClick={(e) => { e.stopPropagation(); handleCancel(b.id); }}
                    className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded-lg border-none cursor-pointer transition-colors">
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Location Tracker Modal */}
      {selectedBooking && (
        <LocationTracker booking={selectedBooking} onClose={() => setSelectedBooking(null)} />
      )}
    </div>
  );
}

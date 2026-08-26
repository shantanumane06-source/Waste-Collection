import React, { useState, useEffect } from "react";
import { Calendar, Clock, MapPin, AlertCircle, CheckCircle, XCircle, RefreshCw, Wallet, MessageSquare } from "lucide-react";
import { getMyBookings, cancelBooking, walletPayBooking, submitComplaint } from "../api";
import { useAuth } from "../context/AuthContext";

export default function MyBookingsScreen({ setActiveTab }) {
  const { refreshUser } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [actionLoadingId, setActionLoadingId] = useState(null);
  
  // Complaint Modal state
  const [complaintBooking, setComplaintBooking] = useState(null);
  const [complaintText, setComplaintText] = useState("");
  const [complaintSubmitting, setComplaintSubmitting] = useState(false);
  const [notification, setNotification] = useState("");

  const loadBookings = async () => {
    setLoading(true);
    try {
      const res = await getMyBookings();
      setBookings(res.data || []);
    } catch (err) {
      console.error("Error fetching bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    setActionLoadingId(id);
    try {
      await cancelBooking(id);
      setNotification("Booking cancelled successfully.");
      await loadBookings();
    } catch (err) {
      alert("Failed to cancel booking: " + (err.response?.data?.message || err.message));
    } finally {
      setActionLoadingId(null);
    }
  };

  const handlePay = async (id) => {
    setActionLoadingId(id);
    try {
      await walletPayBooking(id);
      setNotification("Booking paid using Eco Wallet!");
      await refreshUser();
      await loadBookings();
    } catch (err) {
      alert("Payment failed: " + (err.response?.data?.message || err.message));
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleFileComplaint = async () => {
    if (!complaintText.trim()) return;
    setComplaintSubmitting(true);
    try {
      await submitComplaint({
        bookingId: complaintBooking.id,
        category: "PICKUP_DELAY",
        description: complaintText,
      });
      setNotification("Complaint registered for booking #" + complaintBooking.id);
      setComplaintBooking(null);
      setComplaintText("");
    } catch (err) {
      alert("Failed to submit complaint: " + (err.response?.data?.message || err.message));
    } finally {
      setComplaintSubmitting(false);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (filter === "ALL") return true;
    return b.status === filter;
  });

  return (
    <div className="p-4 space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900 tracking-tight">My Pickups</h1>
          <p className="text-xs text-gray-500">Track and manage your scheduled waste collections</p>
        </div>
        <button
          onClick={loadBookings}
          className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-green-600 transition-colors active-press"
          title="Refresh List"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-green-600" : ""}`} />
        </button>
      </div>

      {notification && (
        <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-2xl text-xs flex items-center justify-between success-flash">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>{notification}</span>
          </div>
          <button onClick={() => setNotification("")} className="text-gray-400 font-bold">×</button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {["ALL", "PENDING", "ASSIGNED", "COMPLETED", "CANCELLED"].map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all active-press ${
              filter === st
                ? "bg-green-600 text-white shadow-sm"
                : "bg-white text-gray-500 border border-gray-200"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Bookings List Feed */}
      {loading ? (
        <div className="py-12 text-center text-xs text-gray-400 animate-pulse">
          Loading your pickup history...
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="py-12 text-center bg-white rounded-2xl border border-gray-100 p-6 space-y-3">
          <div className="w-12 h-12 rounded-full bg-gray-100 text-gray-400 mx-auto flex items-center justify-center text-xl">
            📦
          </div>
          <div>
            <h3 className="font-bold text-xs text-gray-800">No {filter !== "ALL" ? filter : ""} bookings found</h3>
            <p className="text-[11px] text-gray-400 mt-0.5">Schedule a new doorstep pickup in seconds.</p>
          </div>
          <button
            onClick={() => setActiveTab("book")}
            className="bg-green-600 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-md active-press"
          >
            Book Waste Pickup
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((b) => (
            <div key={b.id} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm text-gray-900">#{b.id} • {b.wasteType}</span>
                  <span className={`badge ${
                    b.status === 'COMPLETED' ? 'badge-success' :
                    b.status === 'CANCELLED' ? 'badge-error' :
                    b.status === 'ASSIGNED' ? 'badge-info' : 'badge-warning'
                  }`}>
                    {b.status}
                  </span>
                </div>
                <span className="font-extrabold text-xs text-green-700">
                  {b.price ? `₹${b.price}` : `${b.weightKg} kg`}
                </span>
              </div>

              <div className="space-y-1 text-xs text-gray-500">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" />
                  <span>{b.pickupDate || "Date TBD"} ({b.timeSlot || "Standard slot"})</span>
                </div>
                {b.address && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span className="truncate">{b.address.street}, {b.address.city}</span>
                  </div>
                )}
              </div>

              {/* Action Toolbar */}
              <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                <button
                  onClick={() => setComplaintBooking(b)}
                  className="text-gray-500 hover:text-red-600 flex items-center gap-1 font-medium"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Issue?
                </button>

                <div className="flex items-center gap-2">
                  {b.status === "PENDING" && (
                    <button
                      onClick={() => handleCancel(b.id)}
                      disabled={actionLoadingId === b.id}
                      className="text-red-600 bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-lg font-semibold text-xs transition-colors"
                    >
                      {actionLoadingId === b.id ? "Cancelling..." : "Cancel"}
                    </button>
                  )}

                  {b.status === "ASSIGNED" && b.paymentStatus !== "PAID" && (
                    <button
                      onClick={() => handlePay(b.id)}
                      disabled={actionLoadingId === b.id}
                      className="bg-green-600 text-white px-3 py-1 rounded-lg font-semibold text-xs shadow-sm flex items-center gap-1"
                    >
                      <Wallet className="w-3 h-3" /> Pay Wallet
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Complaint Modal */}
      {complaintBooking && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xs rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="font-bold text-gray-900 text-sm">File Issue for Pickup #{complaintBooking.id}</h3>
            <textarea
              rows="3"
              value={complaintText}
              onChange={(e) => setComplaintText(e.target.value)}
              placeholder="Describe your issue (e.g. collector delayed, wrong weighing)..."
              className="w-full text-xs p-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none resize-none"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setComplaintBooking(null)}
                className="flex-1 py-2 text-xs font-medium text-gray-600 bg-gray-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleFileComplaint}
                disabled={complaintSubmitting}
                className="flex-1 py-2 text-xs font-semibold text-white bg-red-600 rounded-xl shadow-md"
              >
                {complaintSubmitting ? "Submitting..." : "Submit Complaint"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

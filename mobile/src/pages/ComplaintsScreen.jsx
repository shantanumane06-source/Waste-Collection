import React, { useState, useEffect } from "react";
import { MessageSquare, Send, CheckCircle, AlertCircle, RefreshCw, Star } from "lucide-react";
import { submitComplaint, getMyComplaints, submitFeedback } from "../api";
import { useAuth } from "../context/AuthContext";

export default function ComplaintsScreen({ setActiveTab }) {
  const { user } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState("complaints"); // 'complaints' | 'feedback'
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // Complaint Form
  const [bookingId, setBookingId] = useState("");
  const [category, setCategory] = useState("PICKUP_DELAY");
  const [description, setDescription] = useState("");
  const [submittingComplaint, setSubmittingComplaint] = useState(false);

  // Feedback Form
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const [notification, setNotification] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const loadComplaints = async () => {
    setLoading(true);
    try {
      const res = await getMyComplaints();
      setComplaints(res.data || []);
    } catch (err) {
      console.error("Error fetching complaints:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setNotification("");
    if (!description.trim()) {
      setErrorMsg("Please describe your complaint issue.");
      return;
    }
    setSubmittingComplaint(true);
    try {
      await submitComplaint({
        bookingId: bookingId ? Number(bookingId) : null,
        category,
        description,
      });
      setNotification("Complaint registered! Our team will review it shortly.");
      setDescription("");
      setBookingId("");
      await loadComplaints();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || "Failed to submit complaint.");
    } finally {
      setSubmittingComplaint(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setNotification("");
    if (!comments.trim()) {
      setErrorMsg("Please write your feedback message.");
      return;
    }
    setSubmittingFeedback(true);
    try {
      await submitFeedback({
        rating,
        comments,
      });
      setNotification("Thank you for your feedback!");
      setComments("");
      setRating(5);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || "Failed to submit feedback.");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  return (
    <div className="p-4 space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900 tracking-tight">Help & Feedback</h1>
          <p className="text-xs text-gray-500">Report issues or submit your eco feedback</p>
        </div>
        <button
          onClick={loadComplaints}
          className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-green-600 active-press"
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
          <button onClick={() => setNotification("")} className="font-bold text-gray-400">×</button>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-2xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="bg-gray-100 p-1 rounded-2xl flex items-center gap-1 text-xs font-bold">
        <button
          onClick={() => setActiveSubTab("complaints")}
          className={`flex-1 py-2 rounded-xl transition-all ${
            activeSubTab === "complaints"
              ? "bg-white text-green-700 shadow-sm"
              : "text-gray-500 hover:text-gray-800"
          }`}
        >
          File Complaint
        </button>
        <button
          onClick={() => setActiveSubTab("feedback")}
          className={`flex-1 py-2 rounded-xl transition-all ${
            activeSubTab === "feedback"
              ? "bg-white text-green-700 shadow-sm"
              : "text-gray-500 hover:text-gray-800"
          }`}
        >
          App Feedback
        </button>
      </div>

      {activeSubTab === "complaints" ? (
        <div className="space-y-4">
          <form onSubmit={handleComplaintSubmit} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-3">
            <h3 className="font-bold text-xs text-gray-800 uppercase tracking-wider">Submit New Complaint</h3>
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Booking ID (Optional)</label>
                <input
                  type="number"
                  placeholder="e.g. 102"
                  value={bookingId}
                  onChange={(e) => setBookingId(e.target.value)}
                  className="w-full text-xs p-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full text-xs p-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none bg-white"
                >
                  <option value="PICKUP_DELAY">Pickup Delay</option>
                  <option value="WEIGHING_MISMATCH">Weighing Issue</option>
                  <option value="COLLECTOR_BEHAVIOR">Collector Behavior</option>
                  <option value="PAYMENT_ISSUE">Payment Issue</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>

            <textarea
              rows="3"
              placeholder="Describe what went wrong in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs p-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none resize-none"
            />

            <button
              type="submit"
              disabled={submittingComplaint}
              className="w-full bg-red-600 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md active-press disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submittingComplaint ? "Submitting..." : "Submit Complaint"}</span>
            </button>
          </form>

          {/* History */}
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">My Registered Complaints</h3>
            {loading ? (
              <div className="py-6 text-center text-xs text-gray-400">Loading complaints...</div>
            ) : complaints.length === 0 ? (
              <div className="bg-white p-4 text-center rounded-2xl border border-gray-100 text-xs text-gray-400">
                No past complaints registered.
              </div>
            ) : (
              <div className="space-y-2.5">
                {complaints.map((c) => (
                  <div key={c.id} className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-sm space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-gray-900">#{c.id} • {c.category}</span>
                      <span className={`badge ${c.status === 'RESOLVED' ? 'badge-success' : 'badge-warning'}`}>
                        {c.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600">{c.description}</p>
                    {c.adminNote && (
                      <div className="bg-gray-50 p-2 rounded-xl text-[11px] text-gray-700 border border-gray-200">
                        <span className="font-semibold text-green-700">Admin Response:</span> {c.adminNote}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Feedback Form */
        <form onSubmit={handleFeedbackSubmit} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="font-bold text-xs text-gray-800 uppercase tracking-wider">Rate EcoCollect Experience</h3>
          
          <div>
            <label className="text-[11px] text-gray-500 block mb-2 font-medium">Rating Stars</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 text-2xl transition-transform active-press"
                >
                  <Star className={`w-7 h-7 ${star <= rating ? "fill-amber-400 text-amber-400" : "text-gray-300"}`} />
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows="4"
            placeholder="Tell us what you love or how we can improve..."
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            className="w-full text-xs p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none resize-none"
          />

          <button
            type="submit"
            disabled={submittingFeedback}
            className="w-full bg-green-600 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md active-press disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submittingFeedback ? "Sending..." : "Send Eco Feedback"}</span>
          </button>
        </form>
      )}
    </div>
  );
}

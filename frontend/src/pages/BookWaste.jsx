import { useState } from "react";
import Card from "../components/Card";
import FormInput from "../components/FormInput";
import { createBooking, submitComplaint, submitFeedback } from "../api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function RadioGroup({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(({ key, label }) => (
        <div key={key} onClick={() => onChange(key)}
          className={`radio-card ${value === key ? "selected" : ""}`}>
          {label}
        </div>
      ))}
    </div>
  );
}

function StarRating({ value, onChange }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={`star ${n <= value ? "lit" : ""}`} onClick={() => onChange(n)}>★</span>
      ))}
    </div>
  );
}

function SuccessToast({ message }) {
  return (
    <div className="success-flash mt-3 bg-emerald-50 border border-gray-200 text-emerald-700 px-4 py-2.5 rounded-xl text-sm font-semibold">
      {message}
    </div>
  );
}

function ErrorToast({ message }) {
  return (
    <div className="mt-3 bg-red-50 border border-red-200 text-red-600 px-4 py-2.5 rounded-xl text-sm">
      {message}
    </div>
  );
}

export default function BookWaste() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [wasteType, setWasteType] = useState("DRY");
  const [address, setAddress] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [sub, setSub] = useState("ONE_TIME");
  const [payment, setPayment] = useState("CASH");
  const [locText, setLocText] = useState("");
  const [bookOk, setBookOk] = useState(false);
  const [bookErr, setBookErr] = useState("");
  const [bookLoading, setBookLoading] = useState(false);

  const [issue, setIssue] = useState("Missed Pickup");
  const [issueDesc, setIssueDesc] = useState("");
  const [complaintOk, setComplaintOk] = useState(false);
  const [complaintErr, setComplaintErr] = useState("");

  const [rating, setRating] = useState(3);
  const [feedback, setFeedback] = useState("");
  const [feedbackOk, setFeedbackOk] = useState(false);
  const [feedbackErr, setFeedbackErr] = useState("");

  function detectLocation() {
    setLocText("📍 Detecting location…");
    if (!navigator.geolocation) { setLocText("❌ Geolocation not supported."); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
        setLocText(`✅ Location set: ${coords}`);
        setAddress(`Lat: ${pos.coords.latitude.toFixed(4)}, Lng: ${pos.coords.longitude.toFixed(4)}`);
      },
      () => setLocText("❌ Permission denied. Enter address manually.")
    );
  }

  async function submitBooking(e) {
    e.preventDefault();
    if (!user) { navigate("/login"); return; }
    if (!date || !time) { alert("Please select a date and time."); return; }
    setBookErr(""); setBookLoading(true);
    try {
      const dateTime = `${date}T${time}:00`;
      await createBooking({ wasteType, address, dateTime, subscription: sub, payment });
      setBookOk(true);
      setTimeout(() => setBookOk(false), 5000);
      setAddress(""); setDate(""); setTime("");
    } catch (err) {
      setBookErr(err.response?.data?.message || "Failed to submit booking.");
    } finally { setBookLoading(false); }
  }

  async function handleComplaint(e) {
    e.preventDefault();
    if (!user) { navigate("/login"); return; }
    setComplaintErr("");
    try {
      await submitComplaint({ issueType: issue, message: issueDesc });
      setComplaintOk(true);
      setIssueDesc("");
      setTimeout(() => setComplaintOk(false), 4000);
    } catch (err) {
      setComplaintErr(err.response?.data?.message || "Failed to submit complaint.");
    }
  }

  async function handleFeedback(e) {
    e.preventDefault();
    if (!user) { navigate("/login"); return; }
    setFeedbackErr("");
    try {
      await submitFeedback({ rating, message: feedback });
      setFeedbackOk(true);
      setFeedback("");
      setTimeout(() => setFeedbackOk(false), 4000);
    } catch (err) {
      setFeedbackErr(err.response?.data?.message || "Failed to submit feedback.");
    }
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold text-gray-900">Book Waste Pickup</h1>
      <p className="text-sm text-gray-500 mt-1 mb-8">
        Fill in the details below — we'll assign a collector near you
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6 items-start">

        {/* Booking Form */}
        <Card title="Pickup Details">
          <form onSubmit={submitBooking}>
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-700 mb-2">Waste Type *</p>
              <RadioGroup value={wasteType} onChange={setWasteType}
                options={[
                  { key: "DRY", label: "🗞️ Dry" },
                  { key: "WET", label: "🥬 Wet" },
                  { key: "E_WASTE", label: "💻 E-Waste" },
                  { key: "PLASTIC", label: "🧴 Plastic" },
                ]}
              />
            </div>

            <FormInput label="Address *" type="textarea" rows={2}
              placeholder="Enter your full address…" value={address}
              onChange={(e) => setAddress(e.target.value)} required />

            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-700 mb-2">Use Live Location</p>
              <button type="button" onClick={detectLocation}
                className="flex items-center gap-2 px-3 py-2 bg-emerald-50 border-[1.5px] border-blue-300 text-emerald-700 rounded-[9px] text-sm font-semibold cursor-pointer hover:bg-blue-100 transition-colors">
                📍 Detect My Location
              </button>
              {locText && (
                <p className="text-xs mt-1.5" style={{ color: locText.startsWith("✅") ? "var(--g1)" : "#ef4444" }}>
                  {locText}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormInput label="Preferred Date *" type="date" value={date}
                onChange={(e) => setDate(e.target.value)} min={today} required />
              <FormInput label="Preferred Time *" type="time" value={time}
                onChange={(e) => setTime(e.target.value)} required />
            </div>

            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-700 mb-2">Subscription</p>
              <RadioGroup value={sub} onChange={setSub}
                options={[
                  { key: "ONE_TIME", label: "🔂 One-Time" },
                  { key: "WEEKLY", label: "📅 Weekly" },
                  { key: "MONTHLY", label: "🗓️ Monthly" },
                ]}
              />
            </div>

            <div className="mb-6">
              <p className="text-xs font-semibold text-gray-700 mb-2">Payment Method</p>
              <RadioGroup value={payment} onChange={setPayment}
                options={[
                  { key: "CASH", label: "💵 Cash on Pickup" },
                  { key: "ONLINE", label: "📱 Online / UPI" },
                ]}
              />
            </div>

            <button type="submit" disabled={bookLoading}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm border-none cursor-pointer transition-colors disabled:opacity-60">
              {bookLoading ? "Submitting…" : "Submit Pickup Request ✓"}
            </button>

            {bookOk && <SuccessToast message="🎉 Booking submitted! A collector will be assigned within 30 minutes." />}
            {bookErr && <ErrorToast message={bookErr} />}
          </form>
        </Card>

        <div className="flex flex-col gap-5">
          {/* Complaint */}
          <Card title="📣 Lodge a Complaint">
            <form onSubmit={handleComplaint}>
              <FormInput label="Issue Type" type="select" value={issue}
                onChange={(e) => setIssue(e.target.value)}
                options={["Missed Pickup", "Late Arrival", "Collector Behavior", "Billing Issue", "Other"]} />
              <FormInput label="Description" type="textarea" rows={3}
                placeholder="Describe your issue…" value={issueDesc}
                onChange={(e) => setIssueDesc(e.target.value)} />
              <button type="submit"
                className="w-full py-2 bg-transparent border-[1.5px] border-green-500 text-emerald-700 font-semibold rounded-xl text-sm cursor-pointer hover:bg-emerald-50 transition-colors">
                Submit Complaint
              </button>
              {complaintOk && <SuccessToast message="✅ Complaint received! We'll respond in 24 hours." />}
              {complaintErr && <ErrorToast message={complaintErr} />}
            </form>
          </Card>

          {/* Feedback */}
          <Card title="⭐ Leave Feedback">
            <form onSubmit={handleFeedback}>
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-700 mb-2">Rating</p>
                <StarRating value={rating} onChange={setRating} />
              </div>
              <FormInput label="Message" type="textarea" rows={3}
                placeholder="Tell us about your experience…" value={feedback}
                onChange={(e) => setFeedback(e.target.value)} />
              <button type="submit"
                className="w-full py-2 bg-transparent border-[1.5px] border-green-500 text-emerald-700 font-semibold rounded-xl text-sm cursor-pointer hover:bg-emerald-50 transition-colors">
                Submit Feedback
              </button>
              {feedbackOk && <SuccessToast message="💚 Thank you for your feedback!" />}
              {feedbackErr && <ErrorToast message={feedbackErr} />}
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

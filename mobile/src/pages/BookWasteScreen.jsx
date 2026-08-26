import React, { useState } from "react";
import { Recycle, Calendar, MapPin, DollarSign, ArrowRight, AlertCircle, CheckCircle, Wallet, CreditCard } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { createBooking, walletPayBooking } from "../api";

const WASTE_CATEGORIES = [
  { id: "PLASTIC", label: "Plastic & Dry", icon: "♻️", pricePerKg: 15 },
  { id: "PAPER", label: "Paper & Books", icon: "📦", pricePerKg: 12 },
  { id: "EWASTE", label: "E-Waste & Tech", icon: "⚡", pricePerKg: 35 },
  { id: "ORGANIC", label: "Organic & Wet", icon: "🌱", pricePerKg: 8 },
  { id: "METAL", label: "Metal & Cans", icon: "🥫", pricePerKg: 25 },
  { id: "HAZARDOUS", label: "Special & Glass", icon: "🧪", pricePerKg: 20 },
];

export default function BookWasteScreen({ setActiveTab }) {
  const { user, balance, refreshUser } = useAuth();
  
  const [wasteType, setWasteType] = useState("PLASTIC");
  const [weightKg, setWeightKg] = useState(5);
  const [pickupDate, setPickupDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  });
  const [timeSlot, setTimeSlot] = useState("10:00 AM - 12:00 PM");
  
  // Address form fields
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("Mumbai");
  const [postalCode, setPostalCode] = useState("400001");
  const [notes, setNotes] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("WALLET");
  
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Price calculation
  const selectedCat = WASTE_CATEGORIES.find((c) => c.id === wasteType) || WASTE_CATEGORIES[0];
  const estimatedCost = selectedCat.pricePerKg * weightKg;

  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    // Security & input validations
    if (!street.trim()) {
      setErrorMsg("Please enter your street address for pickup.");
      return;
    }
    if (weightKg <= 0) {
      setErrorMsg("Weight must be greater than 0 kg.");
      return;
    }

    if (paymentMethod === "WALLET" && balance < estimatedCost) {
      setErrorMsg(`Insufficient wallet balance (₹${balance}). Please topup or select online payment.`);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        wasteType,
        weightKg: parseFloat(weightKg),
        pickupDate,
        timeSlot,
        address: {
          street,
          city,
          postalCode,
        },
        notes,
      };

      const res = await createBooking(payload);
      const newBooking = res.data;

      // If user chose wallet payment, trigger payment
      if (paymentMethod === "WALLET" && newBooking.id) {
        try {
          await walletPayBooking(newBooking.id);
          await refreshUser(); // refresh wallet balance
        } catch (payErr) {
          console.warn("Wallet payment pending:", payErr);
        }
      }

      setSuccessMsg(`Pickup request #${newBooking.id || 'created'} submitted successfully!`);
      setTimeout(() => {
        setActiveTab("bookings");
      }, 1500);
    } catch (err) {
      console.error("Booking error:", err);
      setErrorMsg(err.response?.data?.message || "Failed to schedule pickup. Please check details.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 space-y-5 pb-24">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900 tracking-tight">Schedule Waste Pickup</h1>
        <p className="text-xs text-gray-500">Fast doorstep collection with instant wallet rewards</p>
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-2xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-2xl text-xs flex items-center gap-2 success-flash">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmitBooking} className="space-y-4">
        {/* Step 1: Category Selection */}
        <div>
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-2">
            1. Select Waste Category
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {WASTE_CATEGORIES.map((cat) => {
              const isSelected = wasteType === cat.id;
              return (
                <div
                  key={cat.id}
                  onClick={() => setWasteType(cat.id)}
                  className={`mobile-option-card cursor-pointer flex items-center gap-2.5 ${
                    isSelected ? "selected shadow-sm" : "bg-white"
                  }`}
                >
                  <span className="text-xl">{cat.icon}</span>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-xs text-gray-900 truncate">{cat.label}</h4>
                    <span className="text-[10px] text-gray-400">₹{cat.pricePerKg}/kg</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 2: Weight & Price Estimation */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
              2. Estimated Weight (Kg)
            </label>
            <span className="text-xs font-extrabold text-green-600 bg-green-50 px-2 py-0.5 rounded-lg">
              {weightKg} kg
            </span>
          </div>

          <input
            type="range"
            min="1"
            max="50"
            step="1"
            value={weightKg}
            onChange={(e) => setWeightKg(Number(e.target.value))}
            className="w-full accent-green-600 cursor-pointer"
          />

          <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
            <span className="text-gray-500 font-medium">Estimated Reward/Value:</span>
            <span className="text-sm font-extrabold text-green-700">₹{estimatedCost}</span>
          </div>
        </div>

        {/* Step 3: Date & Slot */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-3">
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
            3. Date & Pickup Time Slot
          </label>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-gray-400 mb-1 block">Pickup Date</label>
              <input
                type="date"
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="w-full text-xs p-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] text-gray-400 mb-1 block">Time Window</label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full text-xs p-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none bg-white"
              >
                <option>08:00 AM - 10:00 AM</option>
                <option>10:00 AM - 12:00 PM</option>
                <option>02:00 PM - 04:00 PM</option>
                <option>04:00 PM - 06:00 PM</option>
              </select>
            </div>
          </div>
        </div>

        {/* Step 4: Pickup Address */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-3">
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
            4. Pickup Address
          </label>

          <input
            type="text"
            placeholder="Street / House No. / Landmark"
            value={street}
            onChange={(e) => setStreet(e.target.value)}
            className="w-full text-xs p-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none"
            required
          />

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full text-xs p-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Postal Code"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              className="w-full text-xs p-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none"
            />
          </div>

          <textarea
            rows="2"
            placeholder="Notes for collector (e.g. gate code, floor 2)..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full text-xs p-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none resize-none"
          />
        </div>

        {/* Step 5: Payment Method */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-3">
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
            5. Payment Preference
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPaymentMethod("WALLET")}
              className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                paymentMethod === "WALLET"
                  ? "border-green-600 bg-green-50 text-green-700"
                  : "border-gray-200 text-gray-600"
              }`}
            >
              <Wallet className="w-4 h-4" />
              <span>Eco Wallet (₹{balance})</span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod("ONLINE")}
              className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                paymentMethod === "ONLINE"
                  ? "border-green-600 bg-green-50 text-green-700"
                  : "border-gray-200 text-gray-600"
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Pay Online</span>
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white font-extrabold py-3.5 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-green-600/30 active-press disabled:opacity-50"
        >
          {submitting ? (
            <span>Scheduling Request...</span>
          ) : (
            <>
              <span>Confirm & Book Pickup (₹{estimatedCost})</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}

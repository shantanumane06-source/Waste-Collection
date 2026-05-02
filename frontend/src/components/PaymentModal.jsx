import { useState } from "react";
import { createBookingOrder, walletPayBooking } from "../api";
import { useRazorpay } from "../hooks/useRazorpay";
import { useAuth } from "../context/AuthContext";

export default function PaymentModal({ booking, walletBalance, onSuccess, onClose }) {
  const { user } = useAuth();
  const { openCheckout } = useRazorpay();
  const [mode, setMode] = useState("ONLINE");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const amount = parseFloat(booking?.amount ?? 0);
  const canUseWallet = walletBalance >= amount;

  async function handlePay() {
    setError(""); setLoading(true);
    try {
      if (mode === "WALLET") {
        const { data } = await walletPayBooking(booking.id);
        onSuccess?.(data);
      } else {
        const { data: order } = await createBookingOrder(booking.id);
        openCheckout({
          orderId: order.orderId,
          amount:  order.amount,
          description: `Booking #${booking.id} – ${booking.wasteType}`,
          email: user?.email,
          onSuccess: (result) => { setLoading(false); onSuccess?.(result); },
          onError:   (e)      => { setLoading(false); setError(e); },
        });
        return; // Razorpay handles it async
      }
    } catch (e) {
      setError(e.response?.data?.message || "Payment failed.");
    } finally { setLoading(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-gray-900">Complete Payment</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-900 text-xl font-bold bg-transparent border-none cursor-pointer">✕</button>
        </div>

        {/* Booking summary */}
        <div className="bg-gray-50 rounded-xl p-4 mb-5 border border-gray-200">
          <div className="flex justify-between items-center text-sm mb-1">
            <span className="text-gray-500">Booking #{booking?.id}</span>
            <span className="font-bold text-gray-900">₹{amount.toFixed(2)}</span>
          </div>
          <p className="text-xs text-gray-500">{booking?.wasteType?.replace("_","-")} · {booking?.subscription}</p>
          <p className="text-xs text-gray-500 mt-0.5">📍 {booking?.address}</p>
        </div>

        {/* Payment method */}
        <p className="text-xs font-semibold text-gray-700 mb-2">Choose payment method</p>
        <div className="flex flex-col gap-2 mb-5">
          <label className={`flex items-center gap-3 p-3 rounded-xl border-[1.5px] cursor-pointer transition-all ${
            mode === "ONLINE" ? "border-green-500 bg-emerald-50" : "border-gray-200"}`}>
            <input type="radio" name="mode" value="ONLINE" checked={mode === "ONLINE"}
              onChange={() => setMode("ONLINE")} className="accent-green-600" />
            <div>
              <p className="text-sm font-semibold">💳 Pay Online (Razorpay)</p>
              <p className="text-xs text-gray-500">UPI, Cards, Net Banking</p>
            </div>
          </label>
          <label className={`flex items-center gap-3 p-3 rounded-xl border-[1.5px] transition-all ${
            canUseWallet ? "cursor-pointer" : "opacity-50 cursor-not-allowed"} ${
            mode === "WALLET" ? "border-green-500 bg-emerald-50" : "border-gray-200"}`}>
            <input type="radio" name="mode" value="WALLET" checked={mode === "WALLET"}
              disabled={!canUseWallet} onChange={() => setMode("WALLET")} className="accent-green-600" />
            <div>
              <p className="text-sm font-semibold">👜 Pay from Wallet</p>
              <p className="text-xs text-gray-500">
                Balance: ₹{walletBalance?.toFixed(2) ?? "0.00"}
                {!canUseWallet && " · Insufficient balance"}
              </p>
            </div>
          </label>
        </div>

        {error && (
          <div className="mb-4 px-3 py-2 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">{error}</div>
        )}

        <button onClick={handlePay} disabled={loading}
          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl border-none cursor-pointer transition-colors disabled:opacity-60 text-sm">
          {loading ? "Processing…" : `Pay ₹${amount.toFixed(2)}`}
        </button>
      </div>
    </div>
  );
}

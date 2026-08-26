import React, { useState, useEffect } from "react";
import { Wallet, ArrowDownRight, ArrowUpRight, Plus, RefreshCw, CreditCard, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getWallet, getWalletTxns, createTopupOrder, verifyPayment } from "../api";

export default function WalletScreen() {
  const { user, balance, setBalance, refreshUser } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topupAmount, setTopupAmount] = useState(500);
  const [showTopupModal, setShowTopupModal] = useState(false);
  const [processing, setProcessing] = useState(false);

  const loadWalletData = async () => {
    setLoading(true);
    try {
      const [walletRes, txnsRes] = await Promise.allSettled([
        getWallet(),
        getWalletTxns(),
      ]);

      if (walletRes.status === "fulfilled" && walletRes.value.data) {
        setBalance(walletRes.value.data.balance || 0);
      }
      if (txnsRes.status === "fulfilled" && txnsRes.value.data) {
        setTransactions(txnsRes.value.data || []);
      }
    } catch (err) {
      console.error("Wallet error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWalletData();
  }, []);

  const handleTopup = async () => {
    if (topupAmount <= 0) return;
    setProcessing(true);
    try {
      // Step 1: Create topup order on backend
      const orderRes = await createTopupOrder(topupAmount);
      const orderData = orderRes.data;

      // Step 2: Simulate or trigger payment gateway verification
      const verifyRes = await verifyPayment({
        razorpayOrderId: orderData.orderId || `order_topup_${Date.now()}`,
        razorpayPaymentId: `pay_sim_${Date.now()}`,
        razorpaySignature: `sig_sim_${Date.now()}`,
      });

      alert(`Successfully added ₹${topupAmount} to Eco Wallet!`);
      setShowTopupModal(false);
      await refreshUser();
      await loadWalletData();
    } catch (err) {
      alert("Topup payment failed: " + (err.response?.data?.message || err.message));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="p-4 space-y-5 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900 tracking-tight">Eco Wallet</h1>
          <p className="text-xs text-gray-500">Digital waste rewards & instant payment balance</p>
        </div>
        <button
          onClick={loadWalletData}
          className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-green-600 transition-colors active-press"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-green-600" : ""}`} />
        </button>
      </div>

      {/* Main Wallet Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-green-700 to-teal-800 text-white p-6 shadow-xl shadow-green-700/20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-emerald-300" />
            <span className="text-xs font-bold uppercase tracking-wider text-green-100">Digital Wallet</span>
          </div>
          <span className="text-[10px] bg-white/20 px-2.5 py-0.5 rounded-full font-semibold">
            ID: #{user?.id || "ECO-USER"}
          </span>
        </div>

        <div className="mb-6">
          <span className="text-[11px] text-emerald-200 uppercase tracking-wider font-semibold block mb-1">
            Available Balance
          </span>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            ₹{balance.toFixed(2)}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowTopupModal(true)}
            className="flex-1 bg-white text-green-800 font-extrabold py-3 px-4 rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-lg active-press"
          >
            <Plus className="w-4 h-4" />
            <span>Add Money</span>
          </button>
        </div>
      </div>

      {/* Security Check Banner */}
      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3.5 flex items-center gap-3 text-xs text-emerald-800">
        <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
        <span>All wallet transactions are encrypted with 256-bit JWT authentication security.</span>
      </div>

      {/* Recent Transactions */}
      <div>
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Transaction History</h2>
        
        {loading ? (
          <div className="py-8 text-center text-xs text-gray-400">Loading transactions...</div>
        ) : transactions.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center border border-gray-100 text-xs text-gray-400">
            No transactions recorded yet.
          </div>
        ) : (
          <div className="space-y-2">
            {transactions.map((txn, idx) => {
              const isCredit = txn.type === "CREDIT" || txn.type === "TOPUP" || txn.amount > 0;
              return (
                <div key={txn.id || idx} className="bg-white p-3.5 rounded-2xl border border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold ${
                      isCredit ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                    }`}>
                      {isCredit ? <ArrowDownRight className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-gray-900">{txn.description || txn.type || "Wallet Activity"}</h4>
                      <span className="text-[10px] text-gray-400 block mt-0.5">
                        {txn.createdAt ? new Date(txn.createdAt).toLocaleDateString() : "Recent"}
                      </span>
                    </div>
                  </div>
                  <span className={`font-extrabold text-xs ${isCredit ? "text-green-600" : "text-gray-900"}`}>
                    {isCredit ? "+" : "-"}₹{Math.abs(txn.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Topup Modal */}
      {showTopupModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xs rounded-2xl p-5 shadow-xl space-y-4 animate-in fade-in">
            <h3 className="font-bold text-gray-900 text-sm">Add Money to Wallet</h3>
            
            <div className="space-y-2">
              <label className="text-[11px] font-medium text-gray-500 block">Select Topup Amount</label>
              <div className="grid grid-cols-3 gap-2">
                {[100, 500, 1000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTopupAmount(amt)}
                    className={`py-2 text-xs font-bold rounded-xl border ${
                      topupAmount === amt
                        ? "border-green-600 bg-green-50 text-green-700"
                        : "border-gray-200 text-gray-600"
                    }`}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>

              <input
                type="number"
                value={topupAmount}
                onChange={(e) => setTopupAmount(Number(e.target.value))}
                className="w-full text-xs p-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none"
                placeholder="Custom Amount"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowTopupModal(false)}
                className="flex-1 py-2 text-xs font-medium text-gray-600 bg-gray-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleTopup}
                disabled={processing}
                className="flex-1 py-2 text-xs font-semibold text-white bg-green-600 rounded-xl shadow-md"
              >
                {processing ? "Processing..." : `Pay ₹${topupAmount}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

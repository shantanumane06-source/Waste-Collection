import { useState, useEffect } from "react";
import { getWallet, getWalletTxns, createTopupOrder } from "../api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useRazorpay } from "../hooks/useRazorpay";
import Card from "../components/Card";

const CATEGORY_ICONS = {
  TOPUP: "💳", BOOKING_PAYMENT: "♻️", REFUND: "↩️",
  SIGNUP_BONUS: "🎁", REFERRAL_BONUS: "👥", WITHDRAWAL: "🏦",
  ADMIN_CREDIT: "🔧", ADMIN_DEBIT: "🔧",
};
const TOPUP_AMOUNTS = [100, 200, 500, 1000];

export default function WalletPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { openCheckout } = useRazorpay();

  const [wallet, setWallet]   = useState(null);
  const [txns, setTxns]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [topupAmt, setTopupAmt]   = useState(500);
  const [customAmt, setCustomAmt] = useState("");
  const [topupLoading, setTopupLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    Promise.all([
      getWallet().then(r => setWallet(r.data)),
      getWalletTxns().then(r => setTxns(Array.isArray(r.data) ? r.data : [])),
    ]).finally(() => setLoading(false));
  }, [user, navigate]);

  async function handleTopup() {
    const amount = customAmt ? parseFloat(customAmt) : topupAmt;
    if (!amount || amount < 10) { setMsg({ type: "error", text: "Minimum top-up is ₹10" }); return; }
    setTopupLoading(true); setMsg(null);
    try {
      const { data: order } = await createTopupOrder(amount);
      openCheckout({
        orderId:     order.orderId,
        amount:      order.amount,
        description: `Wallet Top-up ₹${amount}`,
        email:       user.email,
        onSuccess: (result) => {
          setMsg({ type: "success", text: `✅ ₹${amount} added to wallet!` });
          getWallet().then(r => setWallet(r.data));
          getWalletTxns().then(r => setTxns(Array.isArray(r.data) ? r.data : []));
          setTopupLoading(false);
        },
        onError: (e) => { setMsg({ type: "error", text: e }); setTopupLoading(false); },
      });
    } catch (e) {
      setMsg({ type: "error", text: e.response?.data?.message || "Top-up failed." });
      setTopupLoading(false);
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-4xl animate-spin">♻️</div>
    </div>
  );

  const balance = wallet?.balance ?? 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold text-gray-900">My Wallet</h1>
      <p className="text-sm text-gray-500 mt-1 mb-6">Manage your EcoCollect balance</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {/* Balance card */}
        <div className="sm:col-span-1 rounded-2xl p-6 text-white flex flex-col justify-between"
          style={{ background: "linear-gradient(135deg,#1a7a4a,#1149a3)", minHeight: 140 }}>
          <p className="text-sm opacity-75">Available Balance</p>
          <div>
            <p className="text-4xl font-bold">
              ₹{parseFloat(balance).toFixed(2)}
            </p>
            <p className="text-xs opacity-60 mt-1">{user?.email}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col gap-1 shadow-sm">
          <p className="text-xs text-gray-500">Total Earned</p>
          <p className="text-2xl font-bold text-emerald-600">
            ₹{parseFloat(wallet?.totalEarned ?? 0).toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-auto">Credits + bonuses</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col gap-1 shadow-sm">
          <p className="text-xs text-gray-500">Total Spent</p>
          <p className="text-2xl font-bold text-red-500">
            ₹{parseFloat(wallet?.totalSpent ?? 0).toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-auto">Bookings paid</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        {/* Transaction history */}
        <Card title="Transaction History">
          {txns.length === 0 ? (
            <p className="text-center text-gray-500 py-8 text-sm">No transactions yet.</p>
          ) : (
            <div className="flex flex-col gap-2 max-h-[420px] overflow-y-auto pr-1">
              {txns.map(tx => (
                <div key={tx.id}
                  className="flex items-center justify-between py-2.5 border-b border-gray-200 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{CATEGORY_ICONS[tx.category] || "💰"}</span>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{tx.description}</p>
                      <p className="text-xs text-gray-500">
                        {tx.createdAt ? new Date(tx.createdAt).toLocaleString() : "—"}
                        {tx.category && <span className="ml-2 text-gray-500">{tx.category.replace("_", " ")}</span>}
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 ml-3">
                    <p className={`font-bold text-sm ${tx.type === "CREDIT" ? "text-emerald-600" : "text-red-500"}`}>
                      {tx.type === "CREDIT" ? "+" : "-"}₹{parseFloat(tx.amount).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500">Bal: ₹{parseFloat(tx.balanceAfter ?? 0).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Top-up */}
        <Card title="💳 Top Up Wallet">
          <p className="text-xs text-gray-500 mb-3">Quick amounts</p>
          <div className="grid grid-cols-2 gap-2 mb-4">
            {TOPUP_AMOUNTS.map(a => (
              <button key={a} onClick={() => { setTopupAmt(a); setCustomAmt(""); }}
                className={`py-2 rounded-xl text-sm font-bold border-[1.5px] cursor-pointer transition-all ${
                  topupAmt === a && !customAmt
                    ? "bg-emerald-600 text-white border-green-600"
                    : "bg-white text-gray-700 border-gray-200 hover:border-green-400"
                }`}>
                ₹{a}
              </button>
            ))}
          </div>

          <div className="mb-4">
            <p className="text-xs text-gray-500 mb-1.5">Or enter amount</p>
            <div className="flex items-center border-[1.5px] border-gray-200 rounded-xl overflow-hidden focus-within:border-green-500 transition-colors">
              <span className="pl-3 text-gray-500 font-semibold text-sm">₹</span>
              <input type="number" min="10" placeholder="Custom amount"
                value={customAmt} onChange={e => { setCustomAmt(e.target.value); setTopupAmt(0); }}
                className="flex-1 py-2.5 px-2 text-sm outline-none bg-transparent" />
            </div>
          </div>

          {msg && (
            <div className={`mb-3 px-3 py-2 rounded-xl text-sm font-medium ${
              msg.type === "success" ? "bg-emerald-50 text-emerald-700 border border-gray-200"
                                     : "bg-red-50 text-red-600 border border-red-200"
            }`}>{msg.text}</div>
          )}

          <button onClick={handleTopup} disabled={topupLoading}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm border-none cursor-pointer transition-colors disabled:opacity-60">
            {topupLoading ? "Opening payment…" : `Add ₹${customAmt || topupAmt} to Wallet`}
          </button>

          <p className="text-xs text-gray-500 text-center mt-3">
            Powered by Razorpay · Secure & encrypted
          </p>
        </Card>
      </div>
    </div>
  );
}

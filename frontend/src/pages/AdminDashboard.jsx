import { useState, useEffect, useCallback } from "react";
import {
  getAdminStats, getAdminUsers, getAdminCollectors, getAdminBookings,
  getAdminComplaints, getAdminPayments, getAdminWallets,
  adminPromoteUser, adminDemoteUser, adminDeleteUser,
  adminUpdateCollector, adminDeleteCollector, adminSetRating,
  adminAssignCollector, adminUpdateBooking,
  adminResolveComplaint, adminWalletAdjust, getAllCollectors, refundBooking
} from "../api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Stat({ icon, value, label, color="text-gray-900" }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl px-4 py-4 shadow-sm">
      <div className="text-2xl mb-1">{icon}</div>
      <p className={`text-3xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
    </div>
  );
}

function Badge({ status }) {
  const map = {
    PENDING:"bg-amber-100 text-amber-700", ASSIGNED:"bg-blue-100 text-emerald-700",
    COMPLETED:"bg-green-100 text-emerald-700", CANCELLED:"bg-red-100 text-red-600",
    OPEN:"bg-red-100 text-red-600", RESOLVED:"bg-green-100 text-emerald-700",
    PAID:"bg-green-100 text-emerald-700", UNPAID:"bg-amber-100 text-amber-700",
    REFUNDED:"bg-blue-100 text-emerald-700", USER:"bg-gray-100 text-gray-600",
    COLLECTOR:"bg-blue-100 text-emerald-700", ADMIN:"bg-red-100 text-red-600",
    CREATED:"bg-amber-100 text-amber-700", FAILED:"bg-red-100 text-red-600",
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${map[status]||"bg-gray-100 text-gray-500"}`}>
      {status}
    </span>
  );
}

const WASTE_ICONS = { DRY:"🗞️", WET:"🥬", PLASTIC:"🧴", E_WASTE:"💻" };
const TABS = [
  {key:"overview",label:"📊 Overview"},
  {key:"users",label:"👥 Users"},
  {key:"collectors",label:"🚛 Collectors"},
  {key:"bookings",label:"📦 Bookings"},
  {key:"complaints",label:"📣 Complaints"},
  {key:"payments",label:"💳 Payments"},
  {key:"wallets",label:"👜 Wallets"},
];

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [collectors, setCollectors] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [payments, setPayments] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [allCols, setAllCols] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [walletAdj, setWalletAdj] = useState(null);
  const [adjAmt, setAdjAmt] = useState("");
  const [adjType, setAdjType] = useState("CREDIT");
  const [adjReason, setAdjReason] = useState("");
  const [editCol, setEditCol] = useState(null);
  const [editZone, setEditZone] = useState("");
  const [editVeh, setEditVeh] = useState("");

  const reload = useCallback(() => {
    setLoading(true);
    Promise.all([
      getAdminStats().then(r=>setStats(r.data)).catch(()=>{}),
      getAdminUsers().then(r=>setUsers(r.data)).catch(()=>setUsers([])),
      getAdminCollectors().then(r=>setCollectors(r.data)).catch(()=>setCollectors([])),
      getAdminBookings().then(r=>setBookings(r.data)).catch(()=>setBookings([])),
      getAdminComplaints().then(r=>setComplaints(r.data)).catch(()=>setComplaints([])),
      getAdminPayments().then(r=>setPayments(r.data)).catch(()=>setPayments([])),
      getAdminWallets().then(r=>setWallets(r.data)).catch(()=>setWallets([])),
      getAllCollectors().then(r=>setAllCols(r.data)).catch(()=>{}),
    ]).finally(()=>setLoading(false));
  },[]);

  useEffect(()=>{
    if(!user||user.role!=="ADMIN"){navigate("/login");return;}
    reload();
  },[user,navigate,reload]);

  const fUsers = users.filter(u=>[u.name,u.email].join(" ").toLowerCase().includes(search.toLowerCase()));
  const fCols  = collectors.filter(c=>[c.name,c.zone,c.email||""].join(" ").toLowerCase().includes(search.toLowerCase()));
  const fBooks = bookings.filter(b=>[b.userName,b.address,b.status||""].join(" ").toLowerCase().includes(search.toLowerCase()));
  const fComps = complaints.filter(c=>[c.issueType,c.message,c.status||""].join(" ").toLowerCase().includes(search.toLowerCase()));

  async function doWalletAdjust(){
    if(!adjAmt||!adjReason)return;
    await adminWalletAdjust(walletAdj.userId,parseFloat(adjAmt),adjType,adjReason);
    setWalletAdj(null);setAdjAmt("");setAdjReason("");reload();
  }
  async function doEditCollector(){
    await adminUpdateCollector(editCol.id,{zone:editZone,vehicleNumber:editVeh});
    setEditCol(null);reload();
  }
  async function doSetRating(id){
    const r=parseFloat(window.prompt("New rating (0-5):"));
    if(!isNaN(r)){await adminSetRating(id,Math.min(5,Math.max(0,r)));reload();}
  }

  if(loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-4xl animate-spin">♻️</div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-xs text-gray-500 mt-0.5">{user?.email} · EcoCollect</p>
        </div>
        <div className="flex gap-2">
          <button onClick={reload} className="px-3 py-1.5 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 hover:bg-emerald-50 cursor-pointer bg-transparent">🔄 Refresh</button>
          <button onClick={logout} className="px-3 py-1.5 border border-red-200 rounded-xl text-xs font-semibold text-red-500 hover:bg-red-50 cursor-pointer bg-transparent">Logout</button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-emerald-50 rounded-xl p-1 mb-6 overflow-x-auto">
        {TABS.map(({key,label})=>(
          <button key={key} onClick={()=>{setTab(key);setSearch("");}}
            className={`flex-shrink-0 px-3 py-2 rounded-[9px] text-sm font-bold border-none cursor-pointer transition-all ${tab===key?"bg-white text-emerald-700 shadow-sm":"bg-transparent text-gray-700"}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Search bar (not on overview) */}
      {tab!=="overview"&&tab!=="payments"&&tab!=="wallets"&&(
        <div className="mb-4">
          <input value={search} onChange={e=>setSearch(e.target.value)}
            placeholder={`Search ${tab}…`}
            className="px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-green-500 bg-white w-full sm:w-72" />
        </div>
      )}

      {/* ── OVERVIEW ── */}
      {tab==="overview"&&stats&&(
        <div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <Stat icon="👥" value={stats.totalUsers} label="Users" color="text-blue-600"/>
            <Stat icon="🚛" value={stats.totalCollectors} label="Collectors" color="text-indigo-600"/>
            <Stat icon="📦" value={stats.totalBookings} label="Bookings"/>
            <Stat icon="⏳" value={stats.pendingBookings} label="Pending" color="text-amber-500"/>
            <Stat icon="✅" value={stats.completedBookings} label="Completed" color="text-emerald-600"/>
            <Stat icon="📣" value={stats.openComplaints} label="Open Complaints" color="text-red-500"/>
            <Stat icon="⭐" value={stats.avgRating} label="Avg Rating" color="text-amber-500"/>
            <Stat icon="💰" value={`₹${parseFloat(stats.totalRevenue??0).toFixed(0)}`} label="Revenue" color="text-emerald-700"/>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h3 className="font-bold text-sm mb-3">Waste Type Breakdown</h3>
              {Object.entries(stats.wasteTypeBreakdown||{}).map(([t,c])=>{
                const pct=stats.totalBookings>0?Math.round(c/stats.totalBookings*100):0;
                return <div key={t} className="mb-2">
                  <div className="flex justify-between text-xs mb-0.5"><span>{WASTE_ICONS[t]} {t}</span><span className="font-bold">{c} ({pct}%)</span></div>
                  <div className="h-2 bg-gray-50 rounded-full"><div className="h-full bg-emerald-500 rounded-full" style={{width:`${pct}%`}}/></div>
                </div>;
              })}
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h3 className="font-bold text-sm mb-3">Status Breakdown</h3>
              {Object.entries(stats.statusBreakdown||{}).map(([s,c])=>{
                const pct=stats.totalBookings>0?Math.round(c/stats.totalBookings*100):0;
                const col={PENDING:"bg-amber-400",ASSIGNED:"bg-emerald-500",COMPLETED:"bg-emerald-500",CANCELLED:"bg-red-400"};
                return <div key={s} className="mb-2">
                  <div className="flex justify-between text-xs mb-0.5"><span>{s}</span><span className="font-bold">{c} ({pct}%)</span></div>
                  <div className="h-2 bg-gray-50 rounded-full"><div className={`h-full rounded-full ${col[s]||"bg-gray-400"}`} style={{width:`${pct}%`}}/></div>
                </div>;
              })}
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <h3 className="font-bold text-sm mb-4">Monthly Booking Trend</h3>
            <div className="flex items-end gap-3 h-28">
              {(stats.monthlyTrend||[]).map(({month,count})=>{
                const mx=Math.max(...(stats.monthlyTrend||[]).map(m=>m.count),1);
                return <div key={month} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs font-bold">{count}</span>
                  <div className="w-full bg-emerald-500 rounded-t-md" style={{height:`${Math.max(count/mx*100,4)}%`,minHeight:4}}/>
                  <span className="text-xs text-gray-500">{month}</span>
                </div>;
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── USERS ── */}
      {tab==="users"&&(
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-sm border-collapse">
            <thead><tr className="bg-emerald-50 text-gray-500 text-xs font-semibold">
              <th className="px-4 py-3 text-left">ID</th><th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Email</th><th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-left">Bookings</th><th className="px-4 py-3 text-left">Wallet</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr></thead>
            <tbody>
              {fUsers.map((u,i)=>(
                <tr key={u.id} className={`border-b border-gray-200 ${i%2===0?"bg-white":"bg-gray-50"}`}>
                  <td className="px-4 py-3 text-xs text-gray-500">{u.id}</td>
                  <td className="px-4 py-3 font-semibold">{u.name}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{u.email}</td>
                  <td className="px-4 py-3"><Badge status={u.role}/></td>
                  <td className="px-4 py-3 text-xs">{u.totalBookings}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-emerald-600">₹{parseFloat(u.walletBalance??0).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 flex-wrap">
                      {u.role!=="ADMIN"&&<button onClick={()=>adminPromoteUser(u.id).then(reload)} className="px-2 py-1 text-xs bg-blue-600 text-white rounded-lg border-none cursor-pointer">↑ Admin</button>}
                      {u.role==="ADMIN"&&<button onClick={()=>adminDemoteUser(u.id).then(reload)} className="px-2 py-1 text-xs bg-amber-500 text-white rounded-lg border-none cursor-pointer">↓ User</button>}
                      <button onClick={()=>{setWalletAdj({userId:u.id,name:u.name});setAdjType("CREDIT");}} className="px-2 py-1 text-xs bg-emerald-600 text-white rounded-lg border-none cursor-pointer">+ Wallet</button>
                      <button onClick={()=>setConfirm({msg:`Delete ${u.name}?`,fn:()=>adminDeleteUser(u.id).then(()=>{setConfirm(null);reload();})})} className="px-2 py-1 text-xs bg-red-500 text-white rounded-lg border-none cursor-pointer">🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── COLLECTORS ── */}
      {tab==="collectors"&&(
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {fCols.map(c=>(
            <div key={c.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                    style={{background:"linear-gradient(135deg,#25a868,#2563eb)"}}>
                    {c.name?.slice(0,2).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-sm">{c.name}</p>
                    <p className="text-xs text-gray-500">{c.email||"—"}</p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${c.available?"bg-green-100 text-emerald-700":"bg-amber-100 text-amber-700"}`}>
                  {c.available?"Active":"Offline"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1 text-xs text-gray-500 mb-3">
                <span>📍 {c.zone||"—"}</span><span>🚗 {c.vehicleNumber||"—"}</span>
                <span>✅ {c.totalPickups??0} pickups</span><span>⭐ {c.rating?c.rating.toFixed(1):"—"}</span>
                <span>👜 ₹{parseFloat(c.walletBalance??0).toFixed(2)}</span>
              </div>
              <div className="flex gap-1 flex-wrap">
                <button onClick={()=>{setEditCol(c);setEditZone(c.zone||"");setEditVeh(c.vehicleNumber||"");}}
                  className="px-2 py-1 text-xs bg-blue-600 text-white rounded-lg border-none cursor-pointer">✏️ Edit</button>
                <button onClick={()=>doSetRating(c.id)}
                  className="px-2 py-1 text-xs bg-amber-500 text-white rounded-lg border-none cursor-pointer">⭐ Rate</button>
                <button onClick={()=>adminUpdateCollector(c.id,{available:!c.available}).then(reload)}
                  className="px-2 py-1 text-xs bg-emerald-600 text-white rounded-lg border-none cursor-pointer">
                  {c.available?"🔴 Offline":"🟢 Online"}</button>
                <button onClick={()=>setConfirm({msg:`Remove collector ${c.name}?`,fn:()=>adminDeleteCollector(c.id).then(()=>{setConfirm(null);reload();})})}
                  className="px-2 py-1 text-xs bg-red-500 text-white rounded-lg border-none cursor-pointer">🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── BOOKINGS ── */}
      {tab==="bookings"&&(
        <div className="flex flex-col gap-3">
          {fBooks.map(b=>(
            <div key={b.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-bold text-sm">{WASTE_ICONS[b.wasteType]||"♻️"} {b.wasteType?.replace("_","-")} #{b.id}</span>
                    <Badge status={b.status}/><Badge status={b.paymentStatus}/>
                  </div>
                  <p className="text-xs text-gray-500 truncate">📍 {b.address}</p>
                  <p className="text-xs text-gray-500">👤 {b.userName} · 🚛 {b.collectorName} · ₹{parseFloat(b.amount??0).toFixed(2)}</p>
                  <p className="text-xs text-gray-500">🕐 {b.dateTime?new Date(b.dateTime).toLocaleString():"—"}</p>
                </div>
                <div className="flex flex-col gap-2 min-w-[180px]">
                  {b.status==="PENDING"&&(
                    <select defaultValue="" onChange={e=>e.target.value&&adminAssignCollector(b.id,e.target.value).then(reload)}
                      className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white w-full">
                      <option value="">Assign collector…</option>
                      {allCols.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  )}
                  <div className="flex gap-1 flex-wrap">
                    {["PENDING","ASSIGNED","COMPLETED","CANCELLED"].map(s=>b.status!==s&&(
                      <button key={s} onClick={()=>adminUpdateBooking(b.id,{status:s}).then(reload)}
                        className="px-2 py-1 text-xs border border-gray-200 text-gray-700 rounded-lg bg-transparent cursor-pointer hover:bg-gray-50">
                        {s.slice(0,4)}
                      </button>
                    ))}
                    {b.paymentStatus==="PAID"&&b.status!=="CANCELLED"&&(
                      <button onClick={()=>refundBooking(b.id).then(reload)}
                        className="px-2 py-1 text-xs bg-blue-600 text-white rounded-lg border-none cursor-pointer">↩ Refund</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── COMPLAINTS ── */}
      {tab==="complaints"&&(
        <div className="flex flex-col gap-3">
          {fComps.map(c=>(
            <div key={c.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4 shadow-sm flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1"><span className="font-bold text-sm">{c.issueType}</span><Badge status={c.status}/></div>
                <p className="text-xs text-gray-500">{c.message}</p>
                <p className="text-xs text-gray-500 mt-1">🕐 {c.createdAt?new Date(c.createdAt).toLocaleString():"—"}</p>
              </div>
              {c.status==="OPEN"&&(
                <button onClick={()=>adminResolveComplaint(c.id).then(reload)}
                  className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-lg border-none cursor-pointer flex-shrink-0">✅ Resolve</button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── PAYMENTS ── */}
      {tab==="payments"&&(
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-xs border-collapse">
            <thead><tr className="bg-emerald-50 text-gray-500 font-semibold">
              <th className="px-4 py-3 text-left">ID</th><th className="px-4 py-3 text-left">Order ID</th>
              <th className="px-4 py-3 text-left">Purpose</th><th className="px-4 py-3 text-left">Amount</th>
              <th className="px-4 py-3 text-left">Status</th><th className="px-4 py-3 text-left">User</th>
              <th className="px-4 py-3 text-left">Date</th>
            </tr></thead>
            <tbody>
              {payments.map((p,i)=>(
                <tr key={p.id} className={`border-b border-gray-200 ${i%2===0?"bg-white":"bg-gray-50"}`}>
                  <td className="px-4 py-3">{p.id}</td>
                  <td className="px-4 py-3 font-mono">{p.razorpayOrderId?.slice(-12)||"—"}</td>
                  <td className="px-4 py-3"><Badge status={p.purpose}/></td>
                  <td className="px-4 py-3 font-semibold text-emerald-700">₹{parseFloat(p.amount??0).toFixed(2)}</td>
                  <td className="px-4 py-3"><Badge status={p.status}/></td>
                  <td className="px-4 py-3">{p.user?.email||"—"}</td>
                  <td className="px-4 py-3">{p.createdAt?new Date(p.createdAt).toLocaleDateString():"—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── WALLETS ── */}
      {tab==="wallets"&&(
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-sm border-collapse">
            <thead><tr className="bg-emerald-50 text-gray-500 text-xs font-semibold">
              <th className="px-4 py-3 text-left">User</th><th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Balance</th><th className="px-4 py-3 text-left">Earned</th>
              <th className="px-4 py-3 text-left">Spent</th><th className="px-4 py-3 text-left">Actions</th>
            </tr></thead>
            <tbody>
              {wallets.map((w,i)=>(
                <tr key={w.walletId} className={`border-b border-gray-200 ${i%2===0?"bg-white":"bg-gray-50"}`}>
                  <td className="px-4 py-3 font-semibold">{w.userName}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{w.userEmail}</td>
                  <td className="px-4 py-3 font-bold text-emerald-600">₹{parseFloat(w.balance??0).toFixed(2)}</td>
                  <td className="px-4 py-3 text-emerald-600">₹{parseFloat(w.totalEarned??0).toFixed(2)}</td>
                  <td className="px-4 py-3 text-red-500">₹{parseFloat(w.totalSpent??0).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={()=>{setWalletAdj({userId:w.userId,name:w.userName});setAdjType("CREDIT");}}
                        className="px-2 py-1 text-xs bg-emerald-600 text-white rounded-lg border-none cursor-pointer">+ Credit</button>
                      <button onClick={()=>{setWalletAdj({userId:w.userId,name:w.userName});setAdjType("DEBIT");}}
                        className="px-2 py-1 text-xs bg-red-500 text-white rounded-lg border-none cursor-pointer">− Debit</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── MODALS ── */}
      {walletAdj&&(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-bold mb-4">{adjType==="CREDIT"?"➕ Credit":"➖ Debit"} — {walletAdj.name}</h3>
            <div className="flex gap-2 mb-3">
              {["CREDIT","DEBIT"].map(t=>(
                <button key={t} onClick={()=>setAdjType(t)}
                  className={`flex-1 py-2 rounded-xl text-sm font-bold border-[1.5px] cursor-pointer ${adjType===t?"bg-emerald-600 text-white border-green-600":"bg-transparent text-gray-700 border-gray-200"}`}>
                  {t}
                </button>
              ))}
            </div>
            <input type="number" placeholder="Amount (₹)" value={adjAmt} onChange={e=>setAdjAmt(e.target.value)} min="1"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm mb-3 outline-none focus:border-green-500"/>
            <input type="text" placeholder="Reason / note" value={adjReason} onChange={e=>setAdjReason(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm mb-4 outline-none focus:border-green-500"/>
            <div className="flex gap-2">
              <button onClick={doWalletAdjust} className="flex-1 py-2 bg-emerald-600 text-white font-bold rounded-xl text-sm border-none cursor-pointer">Apply</button>
              <button onClick={()=>{setWalletAdj(null);setAdjAmt("");setAdjReason("");}} className="flex-1 py-2 border border-gray-200 text-gray-700 rounded-xl text-sm bg-transparent cursor-pointer">Cancel</button>
            </div>
          </div>
        </div>
      )}
      {editCol&&(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-lg font-bold mb-4">Edit — {editCol.name}</h3>
            <input type="text" placeholder="Zone / area" value={editZone} onChange={e=>setEditZone(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm mb-3 outline-none focus:border-green-500"/>
            <input type="text" placeholder="Vehicle number" value={editVeh} onChange={e=>setEditVeh(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm mb-4 outline-none focus:border-green-500"/>
            <div className="flex gap-2">
              <button onClick={doEditCollector} className="flex-1 py-2 bg-emerald-600 text-white font-bold rounded-xl text-sm border-none cursor-pointer">Save</button>
              <button onClick={()=>setEditCol(null)} className="flex-1 py-2 border border-gray-200 text-gray-700 rounded-xl text-sm bg-transparent cursor-pointer">Cancel</button>
            </div>
          </div>
        </div>
      )}
      {confirm&&(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <p className="text-sm font-semibold text-gray-900 mb-4">{confirm.msg}</p>
            <div className="flex gap-2">
              <button onClick={confirm.fn} className="flex-1 py-2 bg-red-500 text-white rounded-xl text-sm font-bold border-none cursor-pointer">Confirm</button>
              <button onClick={()=>setConfirm(null)} className="flex-1 py-2 border border-gray-200 text-gray-700 rounded-xl text-sm bg-transparent cursor-pointer">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { Leaf, ArrowRight, ShieldCheck, Truck, Recycle, Zap, Clock, ChevronRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getMyBookings } from "../api";

export default function HomeScreen({ setActiveTab }) {
  const { user, isAuthenticated, role } = useAuth();
  const [recentBooking, setRecentBooking] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      setLoading(true);
      getMyBookings()
        .then((res) => {
          if (res.data && res.data.length > 0) {
            setRecentBooking(res.data[0]); // newest booking
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [isAuthenticated]);

  return (
    <div className="p-4 space-y-5 pb-24">
      {/* Hero Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-green-600 via-emerald-600 to-teal-700 text-white p-6 shadow-xl shadow-green-600/20">
        <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex items-center justify-between mb-3">
          <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-green-100">
            <Zap className="w-3.5 h-3.5 fill-current text-yellow-300" /> Eco Action Platform
          </span>
          {role !== "GUEST" && (
            <span className="bg-emerald-900/40 border border-white/20 text-white px-2.5 py-0.5 rounded-lg text-xs font-semibold uppercase">
              {role}
            </span>
          )}
        </div>

        <h1 className="text-2xl font-extrabold text-white leading-tight mb-2">
          {isAuthenticated ? `Welcome back, ${user?.name || "Eco Citizen"}!` : "Sustainable Waste Collection at Your Doorstep"}
        </h1>
        
        <p className="text-xs text-green-100/90 leading-relaxed mb-5">
          Schedule instant door-step waste pick-up, earn digital wallet rewards, and build a cleaner green city.
        </p>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab(isAuthenticated ? "book" : "auth")}
            className="flex-1 bg-white text-green-700 font-bold py-3 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg hover:bg-green-50 active-press"
          >
            <span>Book Waste Pickup</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {role === "COLLECTOR" && (
            <button
              onClick={() => setActiveTab("collector")}
              className="bg-emerald-900/60 border border-white/30 text-white font-semibold py-3 px-4 rounded-2xl text-xs flex items-center gap-1.5 active-press"
            >
              <Truck className="w-4 h-4" />
              <span>Jobs</span>
            </button>
          )}

          {role === "ADMIN" && (
            <button
              onClick={() => setActiveTab("admin")}
              className="bg-emerald-900/60 border border-white/30 text-white font-semibold py-3 px-4 rounded-2xl text-xs flex items-center gap-1.5 active-press"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Recent Booking Tracker Banner */}
      {isAuthenticated && recentBooking && (
        <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-100 text-green-600 flex items-center justify-center font-bold">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs text-gray-900">{recentBooking.wasteType} Pickup</span>
                <span className={`badge ${
                  recentBooking.status === 'COMPLETED' ? 'badge-success' :
                  recentBooking.status === 'CANCELLED' ? 'badge-error' : 'badge-warning'
                }`}>
                  {recentBooking.status}
                </span>
              </div>
              <span className="text-[11px] text-gray-500 block mt-0.5">
                {recentBooking.pickupDate || "Scheduled"} • {recentBooking.weightKg} kg
              </span>
            </div>
          </div>
          <button 
            onClick={() => setActiveTab("bookings")}
            className="text-green-600 text-xs font-semibold flex items-center gap-0.5 hover:underline"
          >
            Details <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Impact Stats Grid */}
      <div>
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Your Eco Impact</h2>
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-sm text-center">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 mx-auto mb-1.5 flex items-center justify-center">
              <Recycle className="w-4 h-4" />
            </div>
            <span className="text-base font-extrabold text-gray-900 block">48.5 kg</span>
            <span className="text-[10px] text-gray-400 font-medium">Recycled</span>
          </div>

          <div className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-sm text-center">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 mx-auto mb-1.5 flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
            <span className="text-base font-extrabold text-gray-900 block">120 kWh</span>
            <span className="text-[10px] text-gray-400 font-medium">Energy Saved</span>
          </div>

          <div className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-sm text-center">
            <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 mx-auto mb-1.5 flex items-center justify-center">
              <Leaf className="w-4 h-4" />
            </div>
            <span className="text-base font-extrabold text-gray-900 block">14 Trees</span>
            <span className="text-[10px] text-gray-400 font-medium">CO2 Offset</span>
          </div>
        </div>
      </div>

      {/* Waste Categories Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Collectable Categories</h2>
          <span className="text-[11px] text-green-600 font-semibold cursor-pointer" onClick={() => setActiveTab("book")}>Select & Book</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { title: "Dry & Plastic Waste", desc: "Bottles, Containers, Wrappers", icon: "♻️", color: "bg-blue-50 text-blue-700" },
            { title: "Wet & Organic", desc: "Food scraps, Compostables", icon: "🌱", color: "bg-emerald-50 text-emerald-700" },
            { title: "E-Waste & Electronics", desc: "Phones, Cables, Appliances", icon: "⚡", color: "bg-amber-50 text-amber-700" },
            { title: "Paper & Cardboard", desc: "Newspapers, Books, Cartons", icon: "📦", color: "bg-purple-50 text-purple-700" }
          ].map((cat, idx) => (
            <div 
              key={idx} 
              onClick={() => setActiveTab(isAuthenticated ? "book" : "auth")}
              className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm active-press cursor-pointer flex flex-col justify-between"
            >
              <div className="text-2xl mb-2">{cat.icon}</div>
              <div>
                <h3 className="font-bold text-xs text-gray-900">{cat.title}</h3>
                <p className="text-[10px] text-gray-500 mt-0.5">{cat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trust & Safety Features */}
      <div className="bg-gray-900 text-white rounded-3xl p-5 shadow-lg">
        <h3 className="font-bold text-sm text-white mb-3 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-green-400" /> EcoCollect Security Guaranteed
        </h3>
        <div className="space-y-2.5 text-xs text-gray-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
            <span>Verified Green Collectors with digital badge ID</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
            <span>Instant digital wallet cash payouts upon collection</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
            <span>Encrypted JWT security on all API endpoints</span>
          </div>
        </div>
      </div>
    </div>
  );
}

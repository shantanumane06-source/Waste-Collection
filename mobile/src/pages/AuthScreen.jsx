import React, { useState } from "react";
import { Leaf, Mail, Lock, User, Truck, ArrowRight, AlertCircle, CheckCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { registerCollector } from "../api";

export default function AuthScreen({ setActiveTab }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login"); // 'login' | 'register_user' | 'register_collector'

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicleNo, setVehicleNo] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (mode === "login") {
        await login(email, password);
        setSuccess("Signed in successfully!");
        setTimeout(() => setActiveTab("home"), 1000);
      } else if (mode === "register_user") {
        await register(name, email, password, "USER");
        setSuccess("Account created successfully!");
        setTimeout(() => setActiveTab("home"), 1000);
      } else if (mode === "register_collector") {
        await registerCollector({
          name,
          email,
          password,
          phone,
          vehicleNo,
        });
        // Login after register
        await login(email, password);
        setSuccess("Collector account registered successfully!");
        setTimeout(() => setActiveTab("collector"), 1000);
      }
    } catch (err) {
      console.error("Auth error:", err);
      setError(err.response?.data?.message || err.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-5 pb-24">
      {/* Header Banner */}
      <div className="text-center pt-4 pb-2">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-green-600 to-emerald-400 mx-auto flex items-center justify-center text-white shadow-lg shadow-green-600/30 mb-3">
          <Leaf className="w-7 h-7 fill-current" />
        </div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">EcoCollect Account</h1>
        <p className="text-xs text-gray-500 mt-1">Sign in or create your eco profile</p>
      </div>

      {/* Mode Selection Chips */}
      <div className="bg-gray-100 p-1 rounded-2xl flex items-center gap-1 text-xs">
        <button
          type="button"
          onClick={() => { setMode("login"); setError(""); setSuccess(""); }}
          className={`flex-1 py-2 font-bold rounded-xl transition-all ${
            mode === "login"
              ? "bg-white text-green-700 shadow-sm"
              : "text-gray-500 hover:text-gray-800"
          }`}
        >
          Sign In
        </button>

        <button
          type="button"
          onClick={() => { setMode("register_user"); setError(""); setSuccess(""); }}
          className={`flex-1 py-2 font-bold rounded-xl transition-all ${
            mode === "register_user"
              ? "bg-white text-green-700 shadow-sm"
              : "text-gray-500 hover:text-gray-800"
          }`}
        >
          Register Citizen
        </button>

        <button
          type="button"
          onClick={() => { setMode("register_collector"); setError(""); setSuccess(""); }}
          className={`flex-1 py-2 font-bold rounded-xl transition-all ${
            mode === "register_collector"
              ? "bg-white text-green-700 shadow-sm"
              : "text-gray-500 hover:text-gray-800"
          }`}
        >
          Join Collector
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-2xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-2xl text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Main Auth Form */}
      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-3.5">
        {mode !== "login" && (
          <div>
            <label className="text-[11px] font-bold text-gray-600 block mb-1">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full text-xs pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <label className="text-[11px] font-bold text-gray-600 block mb-1">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full text-xs pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] font-bold text-gray-600 block mb-1">Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full text-xs pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none"
            />
          </div>
        </div>

        {mode === "register_collector" && (
          <>
            <div>
              <label className="text-[11px] font-bold text-gray-600 block mb-1">Phone Number</label>
              <input
                type="tel"
                placeholder="+91 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full text-xs px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-gray-600 block mb-1">Vehicle Registration No.</label>
              <div className="relative">
                <Truck className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="MH-04-ECO-2026"
                  value={vehicleNo}
                  onChange={(e) => setVehicleNo(e.target.value)}
                  required
                  className="w-full text-xs pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none"
                />
              </div>
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-green-600/30 active-press disabled:opacity-50 mt-2"
        >
          {loading ? (
            <span>Processing...</span>
          ) : (
            <>
              <span>{mode === "login" ? "Sign In" : mode === "register_user" ? "Create Citizen Account" : "Register Collector"}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}

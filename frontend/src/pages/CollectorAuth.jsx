import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Card from "../components/Card";
import FormInput from "../components/FormInput";
import { useAuth } from "../context/AuthContext";

export default function CollectorAuth() {
  const navigate = useNavigate();
  const { login, collectorRegister, user } = useAuth();
  const [activeTab, setActiveTab] = useState("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regMobile, setRegMobile] = useState("");
  const [regVehicle, setRegVehicle] = useState("");
  const [regZone, setRegZone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");

  // If already logged in as COLLECTOR, redirect to dashboard
  useEffect(() => {
    if (user && user.role === "COLLECTOR") {
      navigate("/collector/dashboard", { replace: true });
    }
  }, [user, navigate]);

  async function handleLogin(e) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const data = await login(loginEmail, loginPassword);
      if (data.role !== "COLLECTOR") {
        setError("This portal is for collectors only.");
        return;
      }
      navigate("/collector/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check your credentials.");
    } finally { setLoading(false); }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError(""); setSuccessMsg("");

    if (regPassword !== regConfirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (regPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (regMobile && !/^\d{10}$/.test(regMobile)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    try {
      await collectorRegister({
        name: regName,
        email: regEmail,
        password: regPassword,
        mobile: regMobile,
        vehicleNumber: regVehicle,
        zone: regZone,
      });
      // Navigation is handled by the useEffect watching `user`
      setSuccessMsg("Registration successful! Redirecting to dashboard…");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally { setLoading(false); }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <div className="text-5xl mb-3">🚛</div>
        <h1 className="text-3xl font-bold text-gray-900">Collector Portal</h1>
        <p className="text-sm text-gray-500 mt-1">Join our network of eco-warriors</p>
      </div>

      <div className="flex gap-1 bg-emerald-50 rounded-xl p-1 mb-5">
        {["login", "register"].map((tab) => (
          <button key={tab} onClick={() => { setActiveTab(tab); setError(""); setSuccessMsg(""); }}
            className={`flex-1 py-2 rounded-[9px] text-sm font-bold border-none cursor-pointer capitalize transition-all ${
              activeTab === tab ? "bg-white text-emerald-700 shadow-sm" : "bg-transparent text-gray-700"
            }`}>
            {tab === "login" ? "🔐 Login" : "📝 Register"}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4 px-4 py-2.5 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">{error}</div>
      )}
      {successMsg && (
        <div className="mb-4 px-4 py-2.5 bg-emerald-50 border border-green-200 text-emerald-700 rounded-xl text-sm">{successMsg}</div>
      )}

      {activeTab === "login" ? (
        <Card>
          <form onSubmit={handleLogin}>
            <FormInput label="Email" type="email" placeholder="your@email.com"
              value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required />
            <FormInput label="Password" type="password" placeholder="Your password…"
              value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm border-none cursor-pointer transition-colors mt-2 disabled:opacity-60">
              {loading ? "Logging in…" : "Login →"}
            </button>
            <p className="text-center text-xs text-gray-500 mt-3">
              New collector?{" "}
              <span className="text-emerald-600 font-semibold cursor-pointer" onClick={() => setActiveTab("register")}>
                Register here
              </span>
            </p>
          </form>
        </Card>
      ) : (
        <Card>
          <form onSubmit={handleRegister}>
            <FormInput label="Full Name" type="text" placeholder="Your full name…"
              value={regName} onChange={(e) => setRegName(e.target.value)} required />
            <FormInput label="Email" type="email" placeholder="your@email.com"
              value={regEmail} onChange={(e) => setRegEmail(e.target.value)} required />
            <div className="grid grid-cols-2 gap-4">
              <FormInput label="Mobile Number" type="tel" placeholder="10-digit number"
                value={regMobile} onChange={(e) => setRegMobile(e.target.value)} required />
              <FormInput label="Vehicle Number" type="text" placeholder="MH12AB1234"
                value={regVehicle} onChange={(e) => setRegVehicle(e.target.value)} required />
            </div>
            <FormInput label="Zone / Area" type="text" placeholder="e.g. Solapur Central"
              value={regZone} onChange={(e) => setRegZone(e.target.value)} />
            <FormInput label="Create Password" type="password" placeholder="Min. 8 characters…"
              value={regPassword} onChange={(e) => setRegPassword(e.target.value)} required />
            <FormInput label="Confirm Password" type="password" placeholder="Re-enter password…"
              value={regConfirmPassword} onChange={(e) => setRegConfirmPassword(e.target.value)} required />
            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm border-none cursor-pointer transition-colors mt-2 disabled:opacity-60">
              {loading ? "Registering…" : "Register & Continue →"}
            </button>
            <p className="text-center text-xs text-gray-500 mt-3">
              Already registered?{" "}
              <span className="text-emerald-600 font-semibold cursor-pointer" onClick={() => setActiveTab("login")}>
                Login here
              </span>
            </p>
          </form>
        </Card>
      )}

      <div className="text-center mt-6">
        <button
          onClick={() => navigate("/login")}
          className="text-sm text-gray-600 hover:text-emerald-600 bg-transparent border-none cursor-pointer"
        >
          ← Back to login options
        </button>
      </div>
    </div>
  );
}

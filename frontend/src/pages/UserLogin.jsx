import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Card from "../components/Card";
import FormInput from "../components/FormInput";
import { useAuth } from "../context/AuthContext";

export default function UserLogin() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Login fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Register fields
  const [name, setName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [mobile, setMobile] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check credentials.");
    } finally { setLoading(false); }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await register({ name, email: regEmail, password: regPassword, mobileNumber: mobile || null });
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally { setLoading(false); }
  }

  const googleLogin = () => {
    window.location.href = "http://localhost:8081/oauth2/authorization/google";
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <div className="text-5xl mb-3">♻️</div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome to EcoCollect</h1>
        <p className="text-sm text-gray-500 mt-1">Sign in to book waste pickups</p>
      </div>

      {/* Google OAuth button */}
      <button
        onClick={googleLogin}
        className="w-full flex items-center justify-center gap-3 py-2.5 mb-5 border-[1.5px] border-gray-200 rounded-xl text-sm font-semibold bg-white hover:bg-gray-50 transition-colors cursor-pointer"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        Continue with Google
      </button>

      <div className="flex items-center gap-3 mb-5">
        <div className="flex-1 h-px bg-eco-border" />
        <span className="text-xs text-gray-500">or</span>
        <div className="flex-1 h-px bg-eco-border" />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-emerald-50 rounded-xl p-1 mb-5">
        {["login", "register"].map((t) => (
          <button key={t} onClick={() => { setTab(t); setError(""); }}
            className={`flex-1 py-2 rounded-[9px] text-sm font-bold border-none cursor-pointer capitalize transition-all ${
              tab === t ? "bg-white text-emerald-700 shadow-sm" : "bg-transparent text-gray-700"
            }`}>
            {t === "login" ? "🔐 Login" : "📝 Register"}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4 px-4 py-2.5 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">
          {error}
        </div>
      )}

      {tab === "login" ? (
        <Card>
          <form onSubmit={handleLogin}>
            <FormInput label="Email" type="email" placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <FormInput label="Password" type="password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm border-none cursor-pointer transition-colors mt-2 disabled:opacity-60">
              {loading ? "Logging in…" : "Login →"}
            </button>
          </form>
        </Card>
      ) : (
        <Card>
          <form onSubmit={handleRegister}>
            <FormInput label="Full Name" type="text" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required />
            <FormInput label="Email" type="email" placeholder="you@email.com" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} required />
            <FormInput label="Mobile (optional)" type="tel" placeholder="10-digit number" value={mobile} onChange={(e) => setMobile(e.target.value)} />
            <FormInput label="Password" type="password" placeholder="Min. 8 characters" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} required />
            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm border-none cursor-pointer transition-colors mt-2 disabled:opacity-60">
              {loading ? "Creating account…" : "Create Account →"}
            </button>
          </form>
        </Card>
      )}

      <div className="mt-6 space-y-3">
        <p className="text-center text-xs text-gray-500">
          Are you a collector?{" "}
          <Link to="/login/collector" className="text-emerald-600 font-semibold">Register here</Link>
        </p>
        <button
          onClick={() => navigate("/login")}
          className="w-full text-sm text-gray-600 hover:text-emerald-600 bg-transparent border-none cursor-pointer"
        >
          ← Back to login options
        </button>
      </div>
    </div>
  );
}

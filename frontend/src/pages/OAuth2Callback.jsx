import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// This page handles redirect from backend after Google OAuth2 login.
// URL will look like: /oauth2/callback?token=xxx&role=user
export default function OAuth2Callback() {
  const navigate = useNavigate();
  const { user } = useAuth(); // AuthContext already processes the token from URL on mount

  useEffect(() => {
    // Give AuthContext a moment to process
    const timer = setTimeout(() => {
      if (user) {
        if (user.role === "ADMIN") navigate("/admin");
        else if (user.role === "COLLECTOR") navigate("/collector/dashboard");
        else navigate("/");
      } else {
        navigate("/login");
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [user, navigate]);

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <div className="text-5xl mb-4 animate-spin">♻️</div>
        <p className="text-gray-700 font-semibold">Signing you in…</p>
      </div>
    </div>
  );
}

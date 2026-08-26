import React, { createContext, useContext, useState, useEffect } from "react";
import { loginUser as apiLoginUser, registerUser as apiRegisterUser, getMe, getWalletBalance } from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("eco_user");
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem("eco_token") || null);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  // Load balance & user details when token exists
  const refreshUser = async () => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await getMe();
      setUser(res.data);
      localStorage.setItem("eco_user", JSON.stringify(res.data));

      // Fetch current wallet balance
      try {
        const balRes = await getWalletBalance();
        setBalance(balRes.data.balance || 0);
      } catch (e) {
        // Non-fatal if wallet fails or is empty
      }
    } catch (err) {
      console.error("Failed to load user info:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, [token]);

  // Listen for unauthorized 401 event broadcast from API interceptor
  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setUser(null);
      localStorage.removeItem("eco_token");
      localStorage.removeItem("eco_user");
    };
    window.addEventListener("eco_auth_unauthorized", handleUnauthorized);
    return () => window.removeEventListener("eco_auth_unauthorized", handleUnauthorized);
  }, []);

  const login = async (email, password) => {
    const res = await apiLoginUser({ email, password });
    const jwtToken = res.data.token;
    localStorage.setItem("eco_token", jwtToken);
    setToken(jwtToken);
    
    // Construct initial user state from auth response if provided
    const userData = {
      id: res.data.userId,
      email: res.data.email,
      name: res.data.name || res.data.email.split("@")[0],
      role: res.data.role || "USER",
    };
    setUser(userData);
    localStorage.setItem("eco_user", JSON.stringify(userData));
    return userData;
  };

  const register = async (name, email, password, role = "USER") => {
    const res = await apiRegisterUser({ name, email, password, role });
    const jwtToken = res.data.token;
    if (jwtToken) {
      localStorage.setItem("eco_token", jwtToken);
      setToken(jwtToken);
    }
    return res.data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setBalance(0);
    localStorage.removeItem("eco_token");
    localStorage.removeItem("eco_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        balance,
        setBalance,
        loading,
        login,
        register,
        logout,
        refreshUser,
        isAuthenticated: !!token && !!user,
        role: user?.role || "GUEST",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

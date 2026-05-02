import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { loginUser, registerUser, registerCollector, getMe } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // { email, name, role }
  const [token, setToken] = useState(() => localStorage.getItem("eco_token"));
  const [loading, setLoading] = useState(!!localStorage.getItem("eco_token"));

  // On mount, if token exists fetch current user
  useEffect(() => {
    if (token) {
      getMe()
        .then((r) => {
          const u = r.data;
          setUser({ email: u.email, name: u.name, role: u.role });
        })
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []); // eslint-disable-line

  // Handle OAuth2 redirect callback (?token=...&role=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthToken = params.get("token");
    if (oauthToken) {
      localStorage.setItem("eco_token", oauthToken);
      setToken(oauthToken);
      // Clear the query string
      window.history.replaceState({}, "", window.location.pathname);
      getMe()
        .then((r) => {
          const u = r.data;
          setUser({ email: u.email, name: u.name, role: u.role });
        })
        .catch(() => {});
    }
  }, []);

  const saveAuth = (data) => {
    localStorage.setItem("eco_token", data.token);
    setToken(data.token);
    setUser({ email: data.email, name: data.name, role: data.role });
  };

  const login = async (email, password) => {
    const { data } = await loginUser({ email, password });
    saveAuth(data);
    return data;
  };

  const register = async (payload) => {
    const { data } = await registerUser(payload);
    saveAuth(data);
    return data;
  };

  const collectorRegister = async (payload) => {
    const { data } = await registerCollector(payload);
    saveAuth(data);
    return data;
  };

  const logout = useCallback(() => {
    localStorage.removeItem("eco_token");
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, register, collectorRegister, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

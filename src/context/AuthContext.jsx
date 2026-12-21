import { createContext, useContext, useState, useCallback, useEffect } from "react";
import authService from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() => !!localStorage.getItem("token"));

  useEffect(() => {
    localStorage.removeItem("user");
    let active = true;
    const restore = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;
      const current = () => active && token === localStorage.getItem("token");
      try {
        const { data } = await authService.getProfile();
        if (!current()) return;
        if (data?._id) setUser({ ...data, id: data._id });
        else localStorage.removeItem("token");
      } catch (error) {
        if (current() && error.response?.status === 401) localStorage.removeItem("token");
      } finally {
        if (active) setChecking(false);
      }
    };
    restore();
    const syncSession = event => {
      if (event.key === "token" || event.key === null) window.location.reload();
    };
    window.addEventListener("storage", syncSession);
    return () => {
      active = false;
      window.removeEventListener("storage", syncSession);
    };
  }, []);

  const login = useCallback((userData, token) => {
    localStorage.setItem("token", token);
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  if (checking) return <div role="status" className="min-h-screen pt-32 text-center text-white">Đang xác minh phiên đăng nhập…</div>;
  return <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};

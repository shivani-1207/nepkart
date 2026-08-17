import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("nepkartUser");
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (!localStorage.getItem("nepkartToken")) return;
    api.get("/auth/me").then((res) => setUser(res.data.user)).catch(() => logout());
  }, []);

  function saveSession(data) {
    localStorage.setItem("nepkartToken", data.token);
    localStorage.setItem("nepkartUser", JSON.stringify(data.user));
    setUser(data.user);
  }

  async function login(payload) {
    try {
      const { data } = await api.post("/auth/login", payload);
      saveSession(data);
      toast.success("Welcome to Nepkart");
      return data;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }

  async function register(payload) {
    try {
      const { data } = await api.post("/auth/register", payload);
      saveSession(data);
      toast.success("Account created");
      return data;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }

  async function requestOtp(payload) {
    const body = typeof payload === "string" ? { phone: payload, channel: "phone" } : payload;
    try {
      const { data } = await api.post("/auth/otp/request", body);
      toast.success(data.devOtp ? `OTP sent. Dev OTP: ${data.devOtp}` : "OTP sent");
      return data;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }

  async function verifyOtp(payload) {
    try {
      const { data } = await api.post("/auth/otp/verify", payload);
      saveSession(data);
      toast.success("OTP verified");
      return data;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }

  async function updateProfile(payload) {
    const { data } = await api.put("/auth/profile", payload);
    const nextUser = data.user;
    localStorage.setItem("nepkartUser", JSON.stringify(nextUser));
    setUser(nextUser);
    toast.success("Profile saved");
    return nextUser;
  }

  function logout() {
    localStorage.removeItem("nepkartToken");
    localStorage.removeItem("nepkartUser");
    setUser(null);
  }

  const value = useMemo(() => ({ user, login, register, requestOtp, verifyOtp, updateProfile, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

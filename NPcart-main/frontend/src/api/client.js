import axios from "axios";

const productionApiUrl = "https://npcart-backend.onrender.com/api";
const defaultApiUrl =
  typeof window !== "undefined" && window.location.hostname
    ? window.location.hostname.endsWith("vercel.app") || window.location.hostname === "npcart.vercel.app"
      ? productionApiUrl
      : `${window.location.protocol}//${window.location.hostname}:5000/api`
    : "http://localhost:5000/api";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || defaultApiUrl,
  timeout: 10000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("nepkartToken");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || "Something went wrong.";
    return Promise.reject(new Error(message));
  }
);

export default api;

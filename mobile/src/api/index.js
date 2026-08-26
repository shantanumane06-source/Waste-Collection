import axios from "axios";

// Dynamically determine the backend API URL
const getInitialBaseUrl = () => {
  const saved = localStorage.getItem("eco_mobile_api_url");
  const currentHost = typeof window !== "undefined" && window.location.hostname ? window.location.hostname : "localhost";
  
  // If user is on a remote device (e.g. phone with IP) and saved URL is localhost, discard outdated localhost
  if (saved && !saved.includes("localhost")) {
    return saved;
  }
  return `http://${currentHost}:8081/api`;
};

const DEFAULT_API_URL = getInitialBaseUrl();

const API = axios.create({
  baseURL: DEFAULT_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

// Helper to update dynamic API base URL (useful when switching emulator/device IPs)
export const updateApiBaseUrl = (newUrl) => {
  localStorage.setItem("eco_mobile_api_url", newUrl);
  API.defaults.baseURL = newUrl;
};

export const getApiBaseUrl = () => API.defaults.baseURL;

// Request Interceptor: Attach Bearer JWT token if available
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("eco_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Security check for 401 Unauthorized token expiry
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear invalid credentials and notify auth context
      localStorage.removeItem("eco_token");
      localStorage.removeItem("eco_user");
      window.dispatchEvent(new Event("eco_auth_unauthorized"));
    }
    return Promise.reject(error);
  }
);

// ── Authentication Endpoints ──────────────────────────────────────────────────
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);
export const registerCollector = (data) => API.post("/auth/collector/register", data);

// ── Users & Collector Profiles ────────────────────────────────────────────────
export const getMe = () => API.get("/users/me");
export const getMyCollectorProfile = () => API.get("/collector/me");
export const setAvailability = (available) =>
  API.put("/collector/availability", null, { params: { available } });

// ── Bookings Endpoints ───────────────────────────────────────────────────────
export const createBooking = (data) => API.post("/bookings", data);
export const getMyBookings = () => API.get("/bookings/my");
export const getPendingBookings = () => API.get("/bookings/pending");
export const getCollectorBookings = () => API.get("/bookings/collector");
export const getAllBookings = () => API.get("/bookings");
export const cancelBooking = (id) => API.put(`/bookings/${id}/cancel`);
export const updateBookingStatus = (id, status) =>
  API.put(`/bookings/${id}/status`, null, { params: { status } });
export const assignCollector = (bookingId, collectorId) =>
  API.put(`/bookings/${bookingId}/assign/${collectorId}`);

// ── Payment Endpoints ───────────────────────────────────────────────────────
export const createBookingOrder = (bookingId) => API.post(`/payment/booking-order/${bookingId}`);
export const createTopupOrder = (amount) => API.post(`/payment/topup-order`, null, { params: { amount } });
export const verifyPayment = (data) => API.post("/payment/verify", data);
export const walletPayBooking = (bookingId) => API.post(`/payment/wallet-pay/${bookingId}`);
export const refundBooking = (bookingId) => API.post(`/payment/refund/${bookingId}`);

// ── Wallet Endpoints ────────────────────────────────────────────────────────
export const getWallet = () => API.get("/wallet");
export const getWalletBalance = () => API.get("/wallet/balance");
export const getWalletTxns = () => API.get("/wallet/transactions");

// ── Complaints & Feedback ───────────────────────────────────────────────────
export const submitComplaint = (data) => API.post("/complaints", data);
export const getMyComplaints = () => API.get("/complaints/my");
export const getAllComplaints = () => API.get("/complaints");
export const resolveComplaint = (id) => API.put(`/complaints/${id}/resolve`);
export const submitFeedback = (data) => API.post("/feedback", data);
export const getAllFeedback = () => API.get("/feedback");

// ── Admin Control Endpoints ─────────────────────────────────────────────────
export const getAdminStats = () => API.get("/admin/stats");
export const getAdminUsers = () => API.get("/admin/users");
export const adminPromoteUser = (id) => API.put(`/admin/users/${id}/promote`);
export const adminDemoteUser = (id) => API.put(`/admin/users/${id}/demote`);
export const adminDeleteUser = (id) => API.delete(`/admin/users/${id}`);
export const getAdminCollectors = () => API.get("/admin/collectors");
export const getAdminBookings = () => API.get("/admin/bookings");
export const getAdminComplaints = () => API.get("/admin/complaints");
export const adminResolveComplaint = (id, note) => API.put(`/admin/complaints/${id}/resolve`, null, { params: note ? { note } : {} });
export const getAdminPayments = () => API.get("/admin/payments");
export const getAdminWallets = () => API.get("/admin/wallets");
export const adminWalletAdjust = (userId, amount, type, reason) =>
  API.post(`/admin/wallets/${userId}/adjust`, null, { params: { amount, type, reason } });

export default API;

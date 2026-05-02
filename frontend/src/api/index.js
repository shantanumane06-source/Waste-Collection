import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8081/api",
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("eco_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Auth ──────────────────────────────────────────────────────────────────────
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);
export const registerCollector = (data) => API.post("/auth/collector/register", data);

// ── Bookings ─────────────────────────────────────────────────────────────────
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

// ── Complaints ────────────────────────────────────────────────────────────────
export const submitComplaint = (data) => API.post("/complaints", data);
export const getMyComplaints = () => API.get("/complaints/my");
export const getAllComplaints = () => API.get("/complaints");
export const resolveComplaint = (id) => API.put(`/complaints/${id}/resolve`);

// ── Feedback ─────────────────────────────────────────────────────────────────
export const submitFeedback = (data) => API.post("/feedback", data);
export const getAllFeedback = () => API.get("/feedback");

// ── Users ─────────────────────────────────────────────────────────────────────
export const getMe = () => API.get("/users/me");
export const getAllUsers = () => API.get("/users");

// ── Collectors ────────────────────────────────────────────────────────────────
export const getAllCollectors = () => API.get("/collector");
export const getMyCollectorProfile = () => API.get("/collector/me");
export const setAvailability = (available) =>
  API.put("/collector/availability", null, { params: { available } });

export default API;

// ── Payment ──────────────────────────────────────────────────────────────────
export const createBookingOrder  = (bookingId)   => API.post(`/payment/booking-order/${bookingId}`);
export const createTopupOrder    = (amount)      => API.post(`/payment/topup-order`, null, { params: { amount } });
export const verifyPayment       = (data)        => API.post("/payment/verify", data);
export const walletPayBooking    = (bookingId)   => API.post(`/payment/wallet-pay/${bookingId}`);
export const refundBooking       = (bookingId)   => API.post(`/payment/refund/${bookingId}`);

// ── Wallet ───────────────────────────────────────────────────────────────────
export const getWallet           = ()            => API.get("/wallet");
export const getWalletBalance    = ()            => API.get("/wallet/balance");
export const getWalletTxns       = ()            => API.get("/wallet/transactions");
export const adminAdjustWallet   = (userId, amount, type, reason) =>
  API.post(`/wallet/admin-adjust/${userId}`, null, { params: { amount, type, reason } });

// ── Admin ────────────────────────────────────────────────────────────────────
export const getAdminStats       = ()            => API.get("/admin/stats");
export const getAdminUsers       = ()            => API.get("/admin/users");
export const adminCreateUser     = (p)           => API.post("/admin/users", null, { params: p });
export const adminPromoteUser    = (id)          => API.put(`/admin/users/${id}/promote`);
export const adminDemoteUser     = (id)          => API.put(`/admin/users/${id}/demote`);
export const adminDeleteUser     = (id)          => API.delete(`/admin/users/${id}`);
export const getAdminCollectors  = ()            => API.get("/admin/collectors");
export const adminUpdateCollector= (id, p)       => API.put(`/admin/collectors/${id}`, null, { params: p });
export const adminDeleteCollector= (id)          => API.delete(`/admin/collectors/${id}`);
export const adminSetRating      = (id, rating)  => API.put(`/admin/collectors/${id}/rating`, null, { params: { rating } });
export const getAdminBookings    = ()            => API.get("/admin/bookings");
export const adminUpdateBooking  = (id, p)       => API.put(`/admin/bookings/${id}`, null, { params: p });
export const adminAssignCollector= (bId, cId)    => API.put(`/admin/bookings/${bId}/assign/${cId}`);
export const getAdminComplaints  = ()            => API.get("/admin/complaints");
export const adminResolveComplaint=(id, note)    => API.put(`/admin/complaints/${id}/resolve`, null, { params: note ? { note } : {} });
export const getAdminPayments    = ()            => API.get("/admin/payments");
export const getAdminWallets     = ()            => API.get("/admin/wallets");
export const adminWalletAdjust   = (userId, amount, type, reason) =>
  API.post(`/admin/wallets/${userId}/adjust`, null, { params: { amount, type, reason } });

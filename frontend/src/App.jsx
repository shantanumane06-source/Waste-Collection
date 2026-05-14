import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import UserLayout      from "./layouts/UserLayout";
import CollectorLayout from "./layouts/CollectorLayout";
import AdminLayout     from "./layouts/AdminLayout";
import Home              from "./pages/Home";
import About             from "./pages/About";
import BookWaste         from "./pages/BookWaste";
import MyBookings        from "./pages/MyBookings";
import WalletPage        from "./pages/WalletPage";
import LoginPage         from "./pages/LoginPage";
import UserLogin         from "./pages/UserLogin";
import AdminLogin        from "./pages/AdminLogin";
import OAuth2Callback    from "./pages/OAuth2Callback";
import CollectorAuth     from "./pages/CollectorAuth";
import CollectorDashboard from "./pages/CollectorDashboard";
import AdminDashboard    from "./pages/AdminDashboard";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route element={<UserLayout />}>
            <Route path="/"              element={<Home />} />
            <Route path="/about"         element={<About />} />
            <Route path="/login"         element={<LoginPage />} />
            <Route path="/login/user"    element={<UserLogin />} />
            <Route path="/login/admin"   element={<AdminLogin />} />
            <Route path="/oauth2/callback" element={<OAuth2Callback />} />
            <Route path="/book"          element={<ProtectedRoute allowedRoles={["USER"]}><BookWaste /></ProtectedRoute>} />
            <Route path="/bookings"      element={<ProtectedRoute allowedRoles={["USER"]}><MyBookings /></ProtectedRoute>} />
            <Route path="/wallet"        element={<ProtectedRoute allowedRoles={["USER","COLLECTOR","ADMIN"]}><WalletPage /></ProtectedRoute>} />
          </Route>
          <Route element={<CollectorLayout />}>
            <Route path="/login/collector"     element={<CollectorAuth />} />
            <Route path="/collector/dashboard" element={<ProtectedRoute allowedRoles={["COLLECTOR"]}><CollectorDashboard /></ProtectedRoute>} />
          </Route>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<ProtectedRoute allowedRoles={["ADMIN"]}><AdminDashboard /></ProtectedRoute>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

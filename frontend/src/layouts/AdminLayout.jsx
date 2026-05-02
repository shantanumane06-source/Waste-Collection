import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

/**
 * AdminLayout – wrapper for all admin pages.
 * Uses a blue accent strip to visually distinguish the admin role.
 */
export default function AdminLayout() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Role accent strip */}
      <div className="h-1 bg-gradient-to-r from-blue-700 via-blue-500 to-green-500" />
      <Navbar />
      <main className="flex-1 bg-gray-50">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

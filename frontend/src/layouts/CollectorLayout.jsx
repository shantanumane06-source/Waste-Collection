import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

/**
 * CollectorLayout – wrapper for all collector pages.
 * Adds a subtle green top-accent strip to visually distinguish the role.
 */
export default function CollectorLayout() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Role accent strip */}
      <div className="h-1 bg-gradient-to-r from-green-600 via-green-400 to-blue-500" />
      <Navbar />
      <main className="flex-1 bg-gray-50">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

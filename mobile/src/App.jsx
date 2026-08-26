import React, { useState } from "react";
import MobileHeader from "./components/MobileHeader";
import MobileNavbar from "./components/MobileNavbar";

// Pages
import HomeScreen from "./pages/HomeScreen";
import BookWasteScreen from "./pages/BookWasteScreen";
import MyBookingsScreen from "./pages/MyBookingsScreen";
import WalletScreen from "./pages/WalletScreen";
import CollectorScreen from "./pages/CollectorScreen";
import AuthScreen from "./pages/AuthScreen";
import ComplaintsScreen from "./pages/ComplaintsScreen";
import AdminScreen from "./pages/AdminScreen";

export default function App() {
  const [activeTab, setActiveTab] = useState("home");

  const renderScreen = () => {
    switch (activeTab) {
      case "home":
        return <HomeScreen setActiveTab={setActiveTab} />;
      case "book":
        return <BookWasteScreen setActiveTab={setActiveTab} />;
      case "bookings":
        return <MyBookingsScreen setActiveTab={setActiveTab} />;
      case "wallet":
        return <WalletScreen setActiveTab={setActiveTab} />;
      case "collector":
        return <CollectorScreen setActiveTab={setActiveTab} />;
      case "complaints":
        return <ComplaintsScreen setActiveTab={setActiveTab} />;
      case "admin":
        return <AdminScreen setActiveTab={setActiveTab} />;
      case "auth":
        return <AuthScreen setActiveTab={setActiveTab} />;
      default:
        return <HomeScreen setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="mobile-app-shell pt-safe pb-safe min-h-screen bg-gray-50 flex flex-col font-sans select-none antialiased">
      {/* Dynamic Header */}
      <MobileHeader activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Screen Body */}
      <main className="flex-1 overflow-y-auto no-scrollbar">
        {renderScreen()}
      </main>

      {/* Navigation Dock */}
      <MobileNavbar activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}

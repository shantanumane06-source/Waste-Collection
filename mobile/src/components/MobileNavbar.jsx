import React from "react";
import { Home, PlusCircle, Calendar, Wallet, MessageSquare, Truck, Shield, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function MobileNavbar({ activeTab, setActiveTab }) {
  const { role, isAuthenticated } = useAuth();

  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "book", label: "Book Waste", icon: PlusCircle },
    { id: "bookings", label: "Bookings", icon: Calendar },
    { id: "wallet", label: "Wallet", icon: Wallet },
  ];

  // Add role-specific tab
  if (role === "COLLECTOR") {
    navItems.push({ id: "collector", label: "Collector", icon: Truck });
  } else if (role === "ADMIN") {
    navItems.push({ id: "admin", label: "Admin", icon: Shield });
  } else {
    navItems.push({ id: "complaints", label: "Help & Feedback", icon: MessageSquare });
  }

  return (
    <nav className="glass-navbar fixed bottom-0 left-0 right-0 z-40 max-w-[480px] mx-auto px-2 py-1.5 pb-safe">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                if (!isAuthenticated && item.id !== "home") {
                  setActiveTab("auth");
                } else {
                  setActiveTab(item.id);
                }
              }}
              className={`flex flex-col items-center py-1 px-3 rounded-2xl transition-all duration-200 active-press ${
                isActive
                  ? "text-green-600 font-bold scale-105"
                  : "text-gray-400 font-medium hover:text-gray-600"
              }`}
            >
              <div className={`relative p-1 rounded-xl ${isActive ? "bg-green-100/70" : ""}`}>
                <Icon className="w-5 h-5" />
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-green-600 rounded-full" />
                )}
              </div>
              <span className="text-[10px] tracking-tight mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

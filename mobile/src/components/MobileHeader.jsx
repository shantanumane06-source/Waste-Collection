import React, { useState } from "react";
import { Leaf, Wallet, Settings, LogOut, Shield, Truck, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getApiBaseUrl, updateApiBaseUrl } from "../api";

export default function MobileHeader({ activeTab, setActiveTab }) {
  const { user, balance, logout, role, isAuthenticated } = useAuth();
  const [showSettings, setShowSettings] = useState(false);
  const [apiUrlInput, setApiUrlInput] = useState(getApiBaseUrl());

  const handleSaveSettings = () => {
    updateApiBaseUrl(apiUrlInput);
    setShowSettings(false);
    alert("API Base URL updated to: " + apiUrlInput);
  };

  return (
    <>
      <header className="glass-header sticky top-0 z-40 px-4 py-3 flex items-center justify-between shadow-sm">
        {/* Brand Header */}
        <div 
          onClick={() => setActiveTab("home")} 
          className="flex items-center gap-2 cursor-pointer active-press"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-green-600 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-green-600/20">
            <Leaf className="w-5 h-5 fill-current" />
          </div>
          <div>
            <span className="font-extrabold text-lg text-gray-900 tracking-tight leading-none block">
              Eco<span className="text-green-600">Collect</span>
            </span>
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold block">Mobile App</span>
          </div>
        </div>

        {/* User Balance & Controls */}
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <button
                onClick={() => setActiveTab("wallet")}
                className="flex items-center gap-1.5 bg-green-50 text-green-700 border border-green-200 px-2.5 py-1 rounded-full text-xs font-semibold active-press"
              >
                <Wallet className="w-3.5 h-3.5 text-green-600" />
                <span>₹{balance.toFixed(0)}</span>
              </button>

              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 rounded-xl text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors active-press"
                title="API Settings"
              >
                <Settings className="w-4 h-4" />
              </button>
            </>
          ) : (
            <button
              onClick={() => setActiveTab("auth")}
              className="bg-green-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-md shadow-green-600/30 active-press"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xs rounded-2xl p-5 shadow-xl animate-in fade-in zoom-in duration-150">
            <h3 className="font-bold text-gray-900 text-base mb-1">Mobile API Settings</h3>
            <p className="text-xs text-gray-500 mb-4">
              Configure backend Java endpoint host for physical device or emulator testing.
            </p>

            <div className="mb-4">
              <label className="text-xs font-medium text-gray-700 mb-1 block">API Base URL</label>
              <input
                type="text"
                value={apiUrlInput}
                onChange={(e) => setApiUrlInput(e.target.value)}
                className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:outline-none"
                placeholder="http://localhost:8081/api"
              />
              <span className="text-[10px] text-gray-400 mt-1 block">
                Use <code className="bg-gray-100 px-1 py-0.5 rounded">http://10.0.2.2:8081/api</code> for Android Emulator
              </span>
            </div>

            {isAuthenticated && (
              <div className="mb-4 p-2.5 bg-gray-50 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <span className="font-medium text-gray-800 block">{user?.name || user?.email}</span>
                  <span className="text-gray-500 text-[10px] capitalize">{role} Account</span>
                </div>
                <button
                  onClick={logout}
                  className="text-red-600 hover:text-red-700 flex items-center gap-1 font-semibold text-xs"
                >
                  <LogOut className="w-3.5 h-3.5" /> Logout
                </button>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => setShowSettings(false)}
                className="flex-1 py-2 text-xs font-medium text-gray-600 bg-gray-100 rounded-xl active-press"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSettings}
                className="flex-1 py-2 text-xs font-semibold text-white bg-green-600 rounded-xl shadow-md active-press"
              >
                Save Host
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

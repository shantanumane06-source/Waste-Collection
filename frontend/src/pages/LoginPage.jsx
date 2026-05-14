import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="text-6xl mb-4">♻️</div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">EcoCollect</h1>
          <p className="text-gray-600">Choose your login type to continue</p>
        </div>

        {/* Login Options */}
        <div className="space-y-4">
          {/* User Login */}
          <button
            onClick={() => navigate("/login/user")}
            className="w-full p-6 bg-white rounded-2xl shadow-md hover:shadow-lg hover:scale-105 transition-all border-2 border-transparent hover:border-emerald-500 cursor-pointer"
          >
            <div className="text-4xl mb-3">👤</div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">User Login</h2>
            <p className="text-sm text-gray-600">Book and manage waste pickups</p>
          </button>

          {/* Collector Login */}
          <button
            onClick={() => navigate("/login/collector")}
            className="w-full p-6 bg-white rounded-2xl shadow-md hover:shadow-lg hover:scale-105 transition-all border-2 border-transparent hover:border-blue-500 cursor-pointer"
          >
            <div className="text-4xl mb-3">🚛</div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">Collector Login</h2>
            <p className="text-sm text-gray-600">Join our eco-warrior network</p>
          </button>

          {/* Admin Login */}
          <button
            onClick={() => navigate("/login/admin")}
            className="w-full p-6 bg-white rounded-2xl shadow-md hover:shadow-lg hover:scale-105 transition-all border-2 border-transparent hover:border-red-500 cursor-pointer"
          >
            <div className="text-4xl mb-3">⚙️</div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">Admin Dashboard</h2>
            <p className="text-sm text-gray-600">Manage platform and users</p>
          </button>
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-600">
            New here?{" "}
            <button
              onClick={() => navigate("/login/user")}
              className="text-emerald-600 font-bold hover:underline bg-transparent border-none cursor-pointer"
            >
              Create an account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

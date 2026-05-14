import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Custom icons
const userIcon = L.icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const collectorIcon = L.icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export default function LocationTracker({ booking, onClose }) {
  const [userLoc, setUserLoc] = useState(null);
  const [bookingLoc, setBookingLoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Parse booking address to get coordinates
  useEffect(() => {
    if (booking?.address) {
      // Try to parse coordinates if in format "Lat: X.XXXX, Lng: Y.YYYY"
      const match = booking.address.match(/Lat:\s*([-\d.]+),\s*Lng:\s*([-\d.]+)/);
      if (match) {
        setBookingLoc({ lat: parseFloat(match[1]), lng: parseFloat(match[2]) });
      } else {
        // Use a default location if parsing fails (Solapur, Maharashtra)
        setBookingLoc({ lat: 17.6724, lng: 75.9254 });
      }
    }
  }, [booking]);

  // Get user's current location
  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLoading(false);
      },
      (err) => {
        console.error("Geolocation error:", err);
        // Use default Solapur location as fallback
        setUserLoc({ lat: 17.6724, lng: 75.9254 });
        setLoading(false);
      }
    );
  }, []);

  const mapCenter = userLoc || bookingLoc || { lat: 17.6724, lng: 75.9254 };
  const distance = userLoc && bookingLoc 
    ? calculateDistance(userLoc.lat, userLoc.lng, bookingLoc.lat, bookingLoc.lng)
    : null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-white">📍 Track Pickup</h2>
            <p className="text-sm text-emerald-100 mt-1">
              Booking #{booking?.id} · {booking?.address || "Loading..."}
            </p>
          </div>
          <button onClick={onClose} className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors">
            ✕
          </button>
        </div>

        {/* Map Container */}
        <div className="p-6">
          {loading ? (
            <div className="h-96 bg-gray-100 rounded-xl flex items-center justify-center text-gray-500">
              <div className="text-center">
                <div className="text-3xl mb-2 animate-spin">🌍</div>
                <p>Loading location...</p>
              </div>
            </div>
          ) : error ? (
            <div className="h-96 bg-red-50 rounded-xl flex items-center justify-center text-red-600">
              {error}
            </div>
          ) : (
            <MapContainer center={mapCenter} zoom={15} style={{ height: "400px", borderRadius: "0.75rem" }}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />

              {/* User Location */}
              {userLoc && (
                <>
                  <Marker position={[userLoc.lat, userLoc.lng]} icon={userIcon}>
                    <Popup>
                      <div className="text-sm">
                        <p className="font-bold">📍 Your Location</p>
                        <p className="text-xs text-gray-600">{userLoc.lat.toFixed(4)}, {userLoc.lng.toFixed(4)}</p>
                      </div>
                    </Popup>
                  </Marker>
                  <Circle center={[userLoc.lat, userLoc.lng]} radius={500} color="blue" fill={false} />
                </>
              )}

              {/* Booking Location */}
              {bookingLoc && (
                <>
                  <Marker position={[bookingLoc.lat, bookingLoc.lng]} icon={collectorIcon}>
                    <Popup>
                      <div className="text-sm">
                        <p className="font-bold">🚛 Pickup Location</p>
                        <p className="text-xs text-gray-600">{bookingLoc.lat.toFixed(4)}, {bookingLoc.lng.toFixed(4)}</p>
                      </div>
                    </Popup>
                  </Marker>
                </>
              )}
            </MapContainer>
          )}

          {/* Booking Details */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <p className="text-xs font-semibold text-blue-700 mb-1">📍 Your Location</p>
              {userLoc ? (
                <p className="text-sm text-blue-900 font-mono">{userLoc.lat.toFixed(4)}, {userLoc.lng.toFixed(4)}</p>
              ) : (
                <p className="text-sm text-blue-600">Detecting...</p>
              )}
            </div>

            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <p className="text-xs font-semibold text-green-700 mb-1">🚛 Pickup Address</p>
              <p className="text-sm text-green-900 font-mono truncate">{booking?.address || "—"}</p>
            </div>
          </div>

          {/* Distance & Status */}
          {distance && (
            <div className="mt-4 bg-emerald-50 rounded-lg p-4 border border-emerald-200">
              <p className="text-sm font-semibold text-emerald-800 mb-2">📏 Distance: {distance.toFixed(1)} km</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${Math.min(100, (distance / 50) * 100)}%` }}></div>
                </div>
                <span className="text-xs text-gray-600">{Math.round((distance / 50) * 100)}%</span>
              </div>
            </div>
          )}

          {/* Booking Info */}
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
              <p className="text-gray-600 font-semibold">Status</p>
              <p className="text-gray-900 font-bold mt-1">{booking?.status || "—"}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
              <p className="text-gray-600 font-semibold">Collector</p>
              <p className="text-gray-900 font-bold mt-1">{booking?.collectorName || "Unassigned"}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
              <p className="text-gray-600 font-semibold">Date & Time</p>
              <p className="text-gray-900 font-bold mt-1 text-xs">{booking?.dateTime ? new Date(booking.dateTime).toLocaleString() : "—"}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
              <p className="text-gray-600 font-semibold">Waste Type</p>
              <p className="text-gray-900 font-bold mt-1">{booking?.wasteType?.replace("_", "-") || "—"}</p>
            </div>
          </div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="mt-6 w-full px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg border-none cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

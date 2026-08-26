import 'dart:convert';
import 'package:http/http.dart' as http;
import '../config/api_config.dart';

class ApiService {
  static String? _authToken;

  static void setAuthToken(String? token) {
    _authToken = token;
  }

  static String? get authToken => _authToken;

  static Map<String, String> get _headers => {
        'Content-Type': 'application/json',
        if (_authToken != null) 'Authorization': 'Bearer $_authToken',
      };

  static dynamic _handleResponse(http.Response response) {
    if (response.statusCode == 401) {
      _authToken = null;
      throw Exception('Session expired (401). Please log in again.');
    }
    if (response.statusCode >= 200 && response.statusCode < 300) {
      if (response.body.isEmpty) return null;
      return jsonDecode(response.body);
    } else {
      Map<String, dynamic>? errJson;
      try {
        errJson = jsonDecode(response.body);
      } catch (_) {}
      throw Exception(errJson?['message'] ?? 'API Error (${response.statusCode})');
    }
  }

  // ── Authentication ──────────────────────────────────────────────────────────
  static Future<Map<String, dynamic>> login(String email, String password) async {
    final response = await http.post(
      Uri.parse('${ApiConfig.baseUrl}/auth/login'),
      headers: _headers,
      body: jsonEncode({'email': email, 'password': password}),
    );
    final data = _handleResponse(response);
    if (data['token'] != null) {
      setAuthToken(data['token']);
    }
    return data;
  }

  static Future<Map<String, dynamic>> register(String name, String email, String password, String role) async {
    final response = await http.post(
      Uri.parse('${ApiConfig.baseUrl}/auth/register'),
      headers: _headers,
      body: jsonEncode({'name': name, 'email': email, 'password': password, 'role': role}),
    );
    final data = _handleResponse(response);
    if (data['token'] != null) {
      setAuthToken(data['token']);
    }
    return data;
  }

  // ── User Profile ─────────────────────────────────────────────────────────────
  static Future<Map<String, dynamic>> getMe() async {
    final response = await http.get(
      Uri.parse('${ApiConfig.baseUrl}/users/me'),
      headers: _headers,
    );
    return _handleResponse(response);
  }

  static Future<Map<String, dynamic>> getCollectorMe() async {
    final response = await http.get(
      Uri.parse('${ApiConfig.baseUrl}/collector/me'),
      headers: _headers,
    );
    return _handleResponse(response);
  }

  static Future<dynamic> setCollectorAvailability(bool available) async {
    final response = await http.put(
      Uri.parse('${ApiConfig.baseUrl}/collector/availability?available=$available'),
      headers: _headers,
    );
    return _handleResponse(response);
  }

  // ── Bookings ─────────────────────────────────────────────────────────────────
  static Future<Map<String, dynamic>> createBooking(Map<String, dynamic> bookingData) async {
    final response = await http.post(
      Uri.parse('${ApiConfig.baseUrl}/bookings'),
      headers: _headers,
      body: jsonEncode(bookingData),
    );
    return _handleResponse(response);
  }

  static Future<List<dynamic>> getMyBookings() async {
    final response = await http.get(
      Uri.parse('${ApiConfig.baseUrl}/bookings/my'),
      headers: _headers,
    );
    final data = _handleResponse(response);
    return data is List ? data : [];
  }

  static Future<List<dynamic>> getPendingBookings() async {
    final response = await http.get(
      Uri.parse('${ApiConfig.baseUrl}/bookings/pending'),
      headers: _headers,
    );
    final data = _handleResponse(response);
    return data is List ? data : [];
  }

  static Future<List<dynamic>> getCollectorBookings() async {
    final response = await http.get(
      Uri.parse('${ApiConfig.baseUrl}/bookings/collector'),
      headers: _headers,
    );
    final data = _handleResponse(response);
    return data is List ? data : [];
  }

  static Future<dynamic> cancelBooking(int id) async {
    final response = await http.put(
      Uri.parse('${ApiConfig.baseUrl}/bookings/$id/cancel'),
      headers: _headers,
    );
    return _handleResponse(response);
  }

  static Future<dynamic> updateBookingStatus(int id, String status) async {
    final response = await http.put(
      Uri.parse('${ApiConfig.baseUrl}/bookings/$id/status?status=$status'),
      headers: _headers,
    );
    return _handleResponse(response);
  }

  static Future<dynamic> assignCollector(int bookingId, int collectorId) async {
    final response = await http.put(
      Uri.parse('${ApiConfig.baseUrl}/bookings/$bookingId/assign/$collectorId'),
      headers: _headers,
    );
    return _handleResponse(response);
  }

  // ── Wallet & Payments ────────────────────────────────────────────────────────
  static Future<Map<String, dynamic>> getWalletBalance() async {
    final response = await http.get(
      Uri.parse('${ApiConfig.baseUrl}/wallet/balance'),
      headers: _headers,
    );
    return _handleResponse(response);
  }

  static Future<List<dynamic>> getWalletTransactions() async {
    final response = await http.get(
      Uri.parse('${ApiConfig.baseUrl}/wallet/transactions'),
      headers: _headers,
    );
    final data = _handleResponse(response);
    return data is List ? data : [];
  }

  static Future<Map<String, dynamic>> createTopupOrder(double amount) async {
    final response = await http.post(
      Uri.parse('${ApiConfig.baseUrl}/payment/topup-order?amount=$amount'),
      headers: _headers,
    );
    return _handleResponse(response);
  }

  static Future<dynamic> verifyPayment(Map<String, dynamic> payDetails) async {
    final response = await http.post(
      Uri.parse('${ApiConfig.baseUrl}/payment/verify'),
      headers: _headers,
      body: jsonEncode(payDetails),
    );
    return _handleResponse(response);
  }

  static Future<dynamic> walletPayBooking(int bookingId) async {
    final response = await http.post(
      Uri.parse('${ApiConfig.baseUrl}/payment/wallet-pay/$bookingId'),
      headers: _headers,
    );
    return _handleResponse(response);
  }

  // ── Complaints & Feedback ────────────────────────────────────────────────────
  static Future<Map<String, dynamic>> submitComplaint(Map<String, dynamic> complaintData) async {
    final response = await http.post(
      Uri.parse('${ApiConfig.baseUrl}/complaints'),
      headers: _headers,
      body: jsonEncode(complaintData),
    );
    return _handleResponse(response);
  }

  static Future<List<dynamic>> getMyComplaints() async {
    final response = await http.get(
      Uri.parse('${ApiConfig.baseUrl}/complaints/my'),
      headers: _headers,
    );
    final data = _handleResponse(response);
    return data is List ? data : [];
  }

  static Future<Map<String, dynamic>> submitFeedback(Map<String, dynamic> feedbackData) async {
    final response = await http.post(
      Uri.parse('${ApiConfig.baseUrl}/feedback'),
      headers: _headers,
      body: jsonEncode(feedbackData),
    );
    return _handleResponse(response);
  }

  // ── Admin ────────────────────────────────────────────────────────────────────
  static Future<Map<String, dynamic>> getAdminStats() async {
    final response = await http.get(
      Uri.parse('${ApiConfig.baseUrl}/admin/stats'),
      headers: _headers,
    );
    return _handleResponse(response);
  }
}

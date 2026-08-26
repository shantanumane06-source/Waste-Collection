import 'package:flutter/foundation.dart';

class ApiConfig {
  // Default base URL: localhost for web, 10.117.26.110 for physical phone / Wi-Fi
  static String _baseUrl = kIsWeb ? "http://localhost:8081/api" : "http://10.117.26.110:8081/api";

  static String get baseUrl => _baseUrl;

  static void setBaseUrl(String newUrl) {
    _baseUrl = newUrl;
  }
}

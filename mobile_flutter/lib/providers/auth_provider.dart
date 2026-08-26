import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/user_model.dart';
import '../services/api_service.dart';

class AuthProvider extends ChangeNotifier {
  UserModel? _user;
  String? _token;
  double _balance = 0.0;
  bool _isLoading = true;

  UserModel? get user => _user;
  String? get token => _token;
  double get balance => _balance;
  bool get isLoading => _isLoading;
  bool get isAuthenticated => _token != null && _user != null;
  String get role => _user?.role ?? 'GUEST';

  AuthProvider() {
    _loadSavedAuth();
  }

  Future<void> _loadSavedAuth() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      _token = prefs.getString('eco_token');
      final userStr = prefs.getString('eco_user');

      if (_token != null) {
        ApiService.setAuthToken(_token);
        if (userStr != null) {
          _user = UserModel.fromJson(jsonDecode(userStr));
        }
        await fetchUserInfo();
      }
    } catch (e) {
      debugPrint("Auth loading error: $e");
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> fetchUserInfo() async {
    if (_token == null) return;
    try {
      final meData = await ApiService.getMe();
      _user = UserModel.fromJson(meData);
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('eco_user', jsonEncode(_user!.toJson()));

      // Fetch balance
      final balData = await ApiService.getWalletBalance();
      _balance = (balData['balance'] ?? 0.0).toDouble();
    } catch (e) {
      debugPrint("Fetch user info error: $e");
    }
    notifyListeners();
  }

  Future<void> login(String email, String password) async {
    _isLoading = true;
    notifyListeners();
    try {
      final data = await ApiService.login(email, password);
      _token = data['token'];
      _user = UserModel(
        id: data['userId'],
        email: email,
        name: data['name'] ?? email.split('@')[0],
        role: data['role'] ?? 'USER',
      );

      final prefs = await SharedPreferences.getInstance();
      if (_token != null) await prefs.setString('eco_token', _token!);
      await prefs.setString('eco_user', jsonEncode(_user!.toJson()));

      await fetchUserInfo();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> register(String name, String email, String password, String role) async {
    _isLoading = true;
    notifyListeners();
    try {
      final data = await ApiService.register(name, email, password, role);
      _token = data['token'];
      _user = UserModel(
        email: email,
        name: name,
        role: role,
      );

      final prefs = await SharedPreferences.getInstance();
      if (_token != null) await prefs.setString('eco_token', _token!);
      await prefs.setString('eco_user', jsonEncode(_user!.toJson()));

      await fetchUserInfo();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> logout() async {
    _token = null;
    _user = null;
    _balance = 0.0;
    ApiService.setAuthToken(null);
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('eco_token');
    await prefs.remove('eco_user');
    notifyListeners();
  }

  void updateBalance(double newBal) {
    _balance = newBal;
    notifyListeners();
  }
}

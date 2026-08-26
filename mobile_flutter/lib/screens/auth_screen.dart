import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';

class AuthScreen extends StatefulWidget {
  final Function(int) onTabChange;

  const AuthScreen({super.key, required this.onTabChange});

  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  bool _isLogin = true;
  String _selectedRole = "USER";

  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController(text: "user@example.com");
  final _passwordCtrl = TextEditingController(text: "password123");

  bool _isSubmitting = false;
  String? _errorMsg;

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(20.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const SizedBox(height: 20),
          Center(
            child: Container(
              width: 60,
              height: 60,
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF16A34A), Color(0xFF059669)],
                ),
                borderRadius: BorderRadius.circular(20),
              ),
              child: const Icon(Icons.eco, color: Colors.white, size: 32),
            ),
          ),
          const SizedBox(height: 12),
          Center(
            child: Text(
              _isLogin ? "Welcome Back to EcoCollect" : "Create EcoCollect Account",
              style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800),
            ),
          ),
          const SizedBox(height: 24),

          if (_errorMsg != null) ...[
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.red.shade50,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.red.shade200),
              ),
              child: Text(_errorMsg!, style: const TextStyle(color: Colors.red, fontSize: 12)),
            ),
            const SizedBox(height: 16),
          ],

          if (!_isLogin) ...[
            TextField(
              controller: _nameCtrl,
              decoration: const InputDecoration(labelText: "Full Name", prefixIcon: Icon(Icons.person)),
            ),
            const SizedBox(height: 12),
          ],

          TextField(
            controller: _emailCtrl,
            decoration: const InputDecoration(labelText: "Email Address", prefixIcon: Icon(Icons.email)),
            keyboardType: TextInputType.emailAddress,
          ),
          const SizedBox(height: 12),

          TextField(
            controller: _passwordCtrl,
            decoration: const InputDecoration(labelText: "Password", prefixIcon: Icon(Icons.lock)),
            obscureText: true,
          ),
          const SizedBox(height: 16),

          if (!_isLogin) ...[
            const Text("SELECT ROLE", style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.grey)),
            const SizedBox(height: 6),
            Row(
              children: ["USER", "COLLECTOR", "ADMIN"].map((r) {
                final isSel = _selectedRole == r;
                return Padding(
                  padding: const EdgeInsets.only(right: 8.0),
                  child: ChoiceChip(
                    label: Text(r, style: TextStyle(fontSize: 11, color: isSel ? Colors.white : Colors.black87)),
                    selected: isSel,
                    selectedColor: const Color(0xFF16A34A),
                    onSelected: (val) => setState(() => _selectedRole = r),
                  ),
                );
              }).toList(),
            ),
            const SizedBox(height: 16),
          ],

          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: _isSubmitting ? null : _submitAuth,
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF16A34A),
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 16),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
              ),
              child: _isSubmitting
                  ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                  : Text(_isLogin ? "Sign In" : "Register Account", style: const TextStyle(fontWeight: FontWeight.bold)),
            ),
          ),
          const SizedBox(height: 16),

          Center(
            child: TextButton(
              onPressed: () => setState(() => _isLogin = !_isLogin),
              child: Text(
                _isLogin ? "Don't have an account? Register" : "Already have an account? Sign In",
                style: const TextStyle(color: Color(0xFF16A34A), fontWeight: FontWeight.bold, fontSize: 12),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _submitAuth() async {
    setState(() {
      _errorMsg = null;
      _isSubmitting = true;
    });

    final auth = Provider.of<AuthProvider>(context, listen: false);
    try {
      if (_isLogin) {
        await auth.login(_emailCtrl.text.trim(), _passwordCtrl.text.trim());
      } else {
        await auth.register(_nameCtrl.text.trim(), _emailCtrl.text.trim(), _passwordCtrl.text.trim(), _selectedRole);
      }
      widget.onTabChange(0);
    } catch (e) {
      setState(() => _errorMsg = e.toString().replaceAll("Exception: ", ""));
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }
}

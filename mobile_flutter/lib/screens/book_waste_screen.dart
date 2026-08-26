import 'package:flutter/material.dart';
import '../services/api_service.dart';

class BookWasteScreen extends StatefulWidget {
  final Function(int) onTabChange;

  const BookWasteScreen({super.key, required this.onTabChange});

  @override
  State<BookWasteScreen> createState() => _BookWasteScreenState();
}

class _BookWasteScreenState extends State<BookWasteScreen> {
  String _wasteType = "PLASTIC";
  double _weightKg = 5.0;
  final DateTime _pickupDate = DateTime.now().add(const Duration(days: 1));
  final String _timeSlot = "10:00 AM - 12:00 PM";

  final _streetCtrl = TextEditingController(text: "123 Green Street");
  final _cityCtrl = TextEditingController(text: "Mumbai");
  final _postalCtrl = TextEditingController(text: "400001");
  final _notesCtrl = TextEditingController();

  bool _isSubmitting = false;
  String? _errorMsg;

  final Map<String, int> _prices = {
    "PLASTIC": 15,
    "PAPER": 12,
    "EWASTE": 35,
    "ORGANIC": 8,
    "METAL": 25,
    "HAZARDOUS": 20,
  };

  @override
  Widget build(BuildContext context) {
    final rate = _prices[_wasteType] ?? 15;
    final estimatedReward = rate * _weightKg;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            "Schedule Waste Pickup",
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800),
          ),
          const Text(
            "Fast doorstep collection with instant wallet rewards",
            style: TextStyle(fontSize: 12, color: Colors.grey),
          ),
          const SizedBox(height: 16),

          if (_errorMsg != null) ...[
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.red.shade50,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.red.shade200),
              ),
              child: Row(
                children: [
                  const Icon(Icons.error_outline, color: Colors.red, size: 20),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      _errorMsg!,
                      style: const TextStyle(color: Colors.red, fontSize: 12),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
          ],

          // 1. Waste Category
          const Text(
            "1. SELECT CATEGORY",
            style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.grey),
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: _prices.keys.map((cat) {
              final isSel = _wasteType == cat;
              return ChoiceChip(
                label: Text("$cat (₹${_prices[cat]}/kg)"),
                selected: isSel,
                selectedColor: const Color(0xFFDCFCE7),
                backgroundColor: Colors.white,
                labelStyle: TextStyle(
                  color: isSel ? const Color(0xFF16A34A) : Colors.black87,
                  fontWeight: isSel ? FontWeight.bold : FontWeight.normal,
                  fontSize: 11,
                ),
                onSelected: (selected) {
                  if (selected) setState(() => _wasteType = cat);
                },
              );
            }).toList(),
          ),

          const SizedBox(height: 20),

          // 2. Weight Slider
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: Colors.grey.shade200),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text("2. ESTIMATED WEIGHT", style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.grey)),
                    Text("${_weightKg.toInt()} kg", style: const TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF16A34A))),
                  ],
                ),
                Slider(
                  value: _weightKg,
                  min: 1,
                  max: 50,
                  divisions: 49,
                  activeColor: const Color(0xFF16A34A),
                  onChanged: (v) => setState(() => _weightKg = v),
                ),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text("Estimated Value:", style: TextStyle(fontSize: 12, color: Colors.grey)),
                    Text("₹${estimatedReward.toInt()}", style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Color(0xFF16A34A))),
                  ],
                ),
              ],
            ),
          ),

          const SizedBox(height: 16),

          // 3. Address Form
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: Colors.grey.shade200),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text("3. PICKUP ADDRESS", style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.grey)),
                const SizedBox(height: 8),
                TextField(
                  controller: _streetCtrl,
                  decoration: const InputDecoration(labelText: "Street Address", isDense: true),
                  style: const TextStyle(fontSize: 12),
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _cityCtrl,
                        decoration: const InputDecoration(labelText: "City", isDense: true),
                        style: const TextStyle(fontSize: 12),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: TextField(
                        controller: _postalCtrl,
                        decoration: const InputDecoration(labelText: "Postal Code", isDense: true),
                        style: const TextStyle(fontSize: 12),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),

          const SizedBox(height: 20),

          // Submit Button
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: _isSubmitting ? null : _handleBooking,
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF16A34A),
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 16),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
              ),
              child: _isSubmitting
                  ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                  : Text("Confirm & Book Pickup (₹${estimatedReward.toInt()})", style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _handleBooking() async {
    setState(() => _errorMsg = null);
    if (_streetCtrl.text.trim().isEmpty) {
      setState(() => _errorMsg = "Street address is required.");
      return;
    }

    setState(() => _isSubmitting = true);
    try {
      final payload = {
        'wasteType': _wasteType,
        'weightKg': _weightKg,
        'pickupDate': _pickupDate.toIso8601String().split('T')[0],
        'timeSlot': _timeSlot,
        'address': {
          'street': _streetCtrl.text.trim(),
          'city': _cityCtrl.text.trim(),
          'postalCode': _postalCtrl.text.trim(),
        },
        'notes': _notesCtrl.text.trim(),
      };

      await ApiService.createBooking(payload);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Pickup scheduled successfully!"), backgroundColor: Color(0xFF16A34A)),
        );
        widget.onTabChange(2);
      }
    } catch (e) {
      setState(() => _errorMsg = e.toString().replaceAll("Exception: ", ""));
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }
}

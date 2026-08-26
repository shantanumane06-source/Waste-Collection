import 'package:flutter/material.dart';
import '../models/booking_model.dart';
import '../services/api_service.dart';

class MyBookingsScreen extends StatefulWidget {
  final Function(int) onTabChange;

  const MyBookingsScreen({super.key, required this.onTabChange});

  @override
  State<MyBookingsScreen> createState() => _MyBookingsScreenState();
}

class _MyBookingsScreenState extends State<MyBookingsScreen> {
  List<BookingModel> _bookings = [];
  bool _isLoading = true;
  String _filter = "ALL";

  @override
  void initState() {
    super.initState();
    _loadBookings();
  }

  Future<void> _loadBookings() async {
    setState(() => _isLoading = true);
    try {
      final list = await ApiService.getMyBookings();
      setState(() {
        _bookings = list.map((b) => BookingModel.fromJson(b)).toList();
      });
    } catch (e) {
      debugPrint("Error loading bookings: $e");
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _bookings.where((b) {
      if (_filter == "ALL") return true;
      return b.status == _filter;
    }).toList();

    return RefreshIndicator(
      onRefresh: _loadBookings,
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text("My Pickups", style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
                    Text("Track & manage scheduled collections", style: TextStyle(fontSize: 12, color: Colors.grey)),
                  ],
                ),
                IconButton(
                  icon: const Icon(Icons.refresh, color: Color(0xFF16A34A)),
                  onPressed: _loadBookings,
                ),
              ],
            ),
            const SizedBox(height: 12),

            // Filters
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: ["ALL", "PENDING", "ASSIGNED", "COMPLETED", "CANCELLED"].map((st) {
                  final isSel = _filter == st;
                  return Padding(
                    padding: const EdgeInsets.only(right: 6.0),
                    child: FilterChip(
                      label: Text(st, style: TextStyle(fontSize: 10, color: isSel ? Colors.white : Colors.black87)),
                      selected: isSel,
                      selectedColor: const Color(0xFF16A34A),
                      backgroundColor: Colors.white,
                      onSelected: (val) => setState(() => _filter = st),
                    ),
                  );
                }).toList(),
              ),
            ),

            const SizedBox(height: 12),

            Expanded(
              child: _isLoading
                  ? const Center(child: CircularProgressIndicator(color: Color(0xFF16A34A)))
                  : filtered.isEmpty
                      ? Center(
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              const Icon(Icons.inbox, size: 48, color: Colors.grey),
                              const SizedBox(height: 8),
                              Text("No $_filter bookings found", style: const TextStyle(color: Colors.grey)),
                              const SizedBox(height: 12),
                              ElevatedButton(
                                onPressed: () => widget.onTabChange(1),
                                style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF16A34A)),
                                child: const Text("Book Waste Pickup", style: TextStyle(color: Colors.white)),
                              ),
                            ],
                          ),
                        )
                      : ListView.builder(
                          itemCount: filtered.length,
                          itemBuilder: (ctx, idx) {
                            final b = filtered[idx];
                            return Card(
                              margin: const EdgeInsets.only(bottom: 12),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                              elevation: 1,
                              child: Padding(
                                padding: const EdgeInsets.all(14.0),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                      children: [
                                        Text(
                                          "#${b.id ?? 0} • ${b.wasteType}",
                                          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                                        ),
                                        Container(
                                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                          decoration: BoxDecoration(
                                            color: b.status == 'COMPLETED'
                                                ? Colors.green.shade100
                                                : b.status == 'CANCELLED'
                                                    ? Colors.red.shade100
                                                    : Colors.amber.shade100,
                                            borderRadius: BorderRadius.circular(12),
                                          ),
                                          child: Text(
                                            b.status,
                                            style: TextStyle(
                                              fontSize: 10,
                                              fontWeight: FontWeight.bold,
                                              color: b.status == 'COMPLETED'
                                                  ? Colors.green.shade900
                                                  : b.status == 'CANCELLED'
                                                      ? Colors.red.shade900
                                                      : Colors.amber.shade900,
                                            ),
                                          ),
                                        ),
                                      ],
                                    ),
                                    const SizedBox(height: 6),
                                    Text("Weight: ${b.weightKg} kg  |  Date: ${b.pickupDate}", style: const TextStyle(fontSize: 11, color: Colors.grey)),
                                    if (b.street != null) Text("Address: ${b.street}, ${b.city}", style: const TextStyle(fontSize: 11, color: Colors.grey)),
                                    const Divider(height: 16),
                                    Row(
                                      mainAxisAlignment: MainAxisAlignment.end,
                                      children: [
                                        if (b.status == "PENDING")
                                          TextButton(
                                            onPressed: () => _handleCancel(b.id!),
                                            child: const Text("Cancel Pickup", style: TextStyle(color: Colors.red, fontSize: 11)),
                                          ),
                                      ],
                                    ),
                                  ],
                                ),
                              ),
                            );
                          },
                        ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _handleCancel(int id) async {
    try {
      await ApiService.cancelBooking(id);
      _loadBookings();
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    }
  }
}

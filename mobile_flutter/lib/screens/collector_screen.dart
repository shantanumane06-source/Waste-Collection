import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import '../services/api_service.dart';

class CollectorScreen extends StatefulWidget {
  const CollectorScreen({super.key});

  @override
  State<CollectorScreen> createState() => _CollectorScreenState();
}

class _CollectorScreenState extends State<CollectorScreen> {
  bool _isAvailable = true;
  List<dynamic> _myJobs = [];
  List<dynamic> _pendingJobs = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadCollectorData();
  }

  Future<void> _loadCollectorData() async {
    setState(() => _isLoading = true);
    try {
      final myRes = await ApiService.getCollectorBookings();
      final pendRes = await ApiService.getPendingBookings();
      setState(() {
        _myJobs = myRes;
        _pendingJobs = pendRes;
      });
    } catch (e) {
      debugPrint("Collector error: $e");
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      onRefresh: _loadCollectorData,
      child: SingleChildScrollView(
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
                    Text("Collector Hub", style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
                    Text("Manage pickup route & status", style: TextStyle(fontSize: 12, color: Colors.grey)),
                  ],
                ),
                Switch(
                  value: _isAvailable,
                  activeThumbColor: const Color(0xFF16A34A),
                  onChanged: (val) async {
                    setState(() => _isAvailable = val);
                    await ApiService.setCollectorAvailability(val);
                  },
                ),
              ],
            ),
            const SizedBox(height: 16),

            // Active jobs
            Text("MY ACTIVE JOBS (${_myJobs.length})", style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.grey)),
            const SizedBox(height: 8),
            _isLoading
                ? const Center(child: CircularProgressIndicator(color: Color(0xFF16A34A)))
                : _myJobs.isEmpty
                    ? const Card(child: Padding(padding: EdgeInsets.all(16), child: Text("No active pickups assigned.")))
                    : ListView.builder(
                        shrinkWrap: true,
                        physics: const NeverScrollableScrollPhysics(),
                        itemCount: _myJobs.length,
                        itemBuilder: (ctx, idx) {
                          final job = _myJobs[idx];
                          return Card(
                            margin: const EdgeInsets.only(bottom: 8),
                            child: ListTile(
                              title: Text("#${job['id']} • ${job['wasteType']}"),
                              subtitle: Text("Weight: ${job['weightKg']} kg"),
                              trailing: ElevatedButton(
                                onPressed: () async {
                                  await ApiService.updateBookingStatus(job['id'], 'COMPLETED');
                                  _loadCollectorData();
                                },
                                style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF16A34A)),
                                child: const Text("Complete", style: TextStyle(color: Colors.white, fontSize: 11)),
                              ),
                            ),
                          );
                        },
                      ),

            const SizedBox(height: 16),
            Text("UNASSIGNED REQUESTS (${_pendingJobs.length})", style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.grey)),
            const SizedBox(height: 8),
            _pendingJobs.isEmpty
                ? const Card(child: Padding(padding: EdgeInsets.all(16), child: Text("No pending requests in your area.")))
                : ListView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: _pendingJobs.length,
                    itemBuilder: (ctx, idx) {
                      final job = _pendingJobs[idx];
                      return Card(
                        margin: const EdgeInsets.only(bottom: 8),
                        child: ListTile(
                          title: Text("#${job['id']} • ${job['wasteType']}"),
                          subtitle: Text("Weight: ${job['weightKg']} kg"),
                          trailing: ElevatedButton(
                            onPressed: () async {
                              final auth = Provider.of<AuthProvider>(context, listen: false);
                              final collectorId = auth.user?.id ?? 1;
                              await ApiService.assignCollector(job['id'], collectorId);
                              _loadCollectorData();
                            },
                            style: ElevatedButton.styleFrom(backgroundColor: Colors.blue),
                            child: const Text("Accept Job", style: TextStyle(color: Colors.white, fontSize: 11)),
                          ),
                        ),
                      );
                    },
                  ),
          ],
        ),
      ),
    );
  }
}

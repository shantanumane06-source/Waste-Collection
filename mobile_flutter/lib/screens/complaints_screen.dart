import 'package:flutter/material.dart';
import '../services/api_service.dart';

class ComplaintsScreen extends StatefulWidget {
  const ComplaintsScreen({super.key});

  @override
  State<ComplaintsScreen> createState() => _ComplaintsScreenState();
}

class _ComplaintsScreenState extends State<ComplaintsScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  List<dynamic> _complaints = [];
  bool _isLoading = true;

  // Complaint Form
  final _bookingIdCtrl = TextEditingController();
  final _descCtrl = TextEditingController();
  String _category = "PICKUP_DELAY";
  bool _isSubmitting = false;

  // Feedback Form
  int _rating = 5;
  final _commentsCtrl = TextEditingController();
  bool _isSubmittingFeedback = false;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    _loadComplaints();
  }

  @override
  void dispose() {
    _tabController.dispose();
    _bookingIdCtrl.dispose();
    _descCtrl.dispose();
    _commentsCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadComplaints() async {
    setState(() => _isLoading = true);
    try {
      final list = await ApiService.getMyComplaints();
      setState(() => _complaints = list);
    } catch (e) {
      debugPrint("Error loading complaints: $e");
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _submitComplaint() async {
    if (_descCtrl.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Please describe your issue.")),
      );
      return;
    }
    setState(() => _isSubmitting = true);
    try {
      final payload = {
        'bookingId': _bookingIdCtrl.text.isNotEmpty ? int.tryParse(_bookingIdCtrl.text.trim()) : null,
        'category': _category,
        'description': _descCtrl.text.trim(),
      };
      await ApiService.submitComplaint(payload);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Complaint registered successfully!"), backgroundColor: Color(0xFF16A34A)),
        );
        _descCtrl.clear();
        _bookingIdCtrl.clear();
        _loadComplaints();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e.toString().replaceAll("Exception: ", ""))),
        );
      }
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  Future<void> _submitFeedback() async {
    if (_commentsCtrl.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text("Please write your feedback.")),
      );
      return;
    }
    setState(() => _isSubmittingFeedback = true);
    try {
      final payload = {
        'rating': _rating,
        'comments': _commentsCtrl.text.trim(),
      };
      await ApiService.submitFeedback(payload);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text("Thank you for your feedback!"), backgroundColor: Color(0xFF16A34A)),
        );
        _commentsCtrl.clear();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e.toString().replaceAll("Exception: ", ""))),
        );
      }
    } finally {
      if (mounted) setState(() => _isSubmittingFeedback = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: PreferredSize(
        preferredSize: const Size.fromHeight(48),
        child: Container(
          color: Colors.white,
          child: TabBar(
            controller: _tabController,
            indicatorColor: const Color(0xFF16A34A),
            labelColor: const Color(0xFF16A34A),
            unselectedLabelColor: Colors.grey,
            labelStyle: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12),
            tabs: const [
              Tab(text: "File Complaint"),
              Tab(text: "App Feedback"),
            ],
          ),
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          // Tab 1: Complaints Form & History
          SingleChildScrollView(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text("Help & Support", style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                const Text("File an issue with your pickup or service", style: TextStyle(fontSize: 12, color: Colors.grey)),
                const SizedBox(height: 16),

                // Complaint Form Card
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
                        children: [
                          Expanded(
                            child: TextField(
                              controller: _bookingIdCtrl,
                              keyboardType: TextInputType.number,
                              decoration: const InputDecoration(labelText: "Booking ID (Optional)", isDense: true),
                              style: const TextStyle(fontSize: 12),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: DropdownButtonFormField<String>(
                              value: _category,
                              isDense: true,
                              decoration: const InputDecoration(labelText: "Category"),
                              style: const TextStyle(fontSize: 12, color: Colors.black87),
                              items: const [
                                DropdownMenuItem(value: "PICKUP_DELAY", child: Text("Pickup Delay")),
                                DropdownMenuItem(value: "WEIGHING_MISMATCH", child: Text("Weighing Issue")),
                                DropdownMenuItem(value: "COLLECTOR_BEHAVIOR", child: Text("Collector Behavior")),
                                DropdownMenuItem(value: "PAYMENT_ISSUE", child: Text("Payment Issue")),
                                DropdownMenuItem(value: "OTHER", child: Text("Other")),
                              ],
                              onChanged: (val) => setState(() => _category = val ?? "PICKUP_DELAY"),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      TextField(
                        controller: _descCtrl,
                        maxLines: 3,
                        decoration: const InputDecoration(labelText: "Description", hintText: "Describe the issue in detail..."),
                        style: const TextStyle(fontSize: 12),
                      ),
                      const SizedBox(height: 16),
                      SizedBox(
                        width: double.infinity,
                        child: ElevatedButton(
                          onPressed: _isSubmitting ? null : _submitComplaint,
                          style: ElevatedButton.styleFrom(backgroundColor: Colors.red.shade600),
                          child: _isSubmitting
                              ? const SizedBox(height: 18, width: 18, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                              : const Text("Submit Complaint", style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 20),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text("MY REGISTERED COMPLAINTS", style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.grey)),
                    IconButton(icon: const Icon(Icons.refresh, size: 18, color: Color(0xFF16A34A)), onPressed: _loadComplaints),
                  ],
                ),
                const SizedBox(height: 8),

                _isLoading
                    ? const Center(child: CircularProgressIndicator(color: Color(0xFF16A34A)))
                    : _complaints.isEmpty
                        ? const Card(child: Padding(padding: EdgeInsets.all(16), child: Text("No past complaints filed.")))
                        : ListView.builder(
                            shrinkWrap: true,
                            physics: const NeverScrollableScrollPhysics(),
                            itemCount: _complaints.length,
                            itemBuilder: (ctx, idx) {
                              final c = _complaints[idx];
                              return Card(
                                margin: const EdgeInsets.only(bottom: 8),
                                child: ListTile(
                                  title: Text("#${c['id']} • ${c['category']}", style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                                  subtitle: Text(c['description'] ?? "", style: const TextStyle(fontSize: 11)),
                                  trailing: Chip(
                                    label: Text(c['status'] ?? "PENDING", style: const TextStyle(fontSize: 9, color: Colors.white)),
                                    backgroundColor: c['status'] == 'RESOLVED' ? Colors.green : Colors.orange,
                                  ),
                                ),
                              );
                            },
                          ),
              ],
            ),
          ),

          // Tab 2: Feedback Form
          SingleChildScrollView(
            padding: const EdgeInsets.all(16.0),
            child: Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: Colors.grey.shade200),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text("Rate EcoCollect Experience", style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 12),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: List.generate(5, (index) {
                      final star = index + 1;
                      return IconButton(
                        icon: Icon(
                          star <= _rating ? Icons.star : Icons.star_border,
                          color: Colors.amber,
                          size: 32,
                        ),
                        onPressed: () => setState(() => _rating = star),
                      );
                    }),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _commentsCtrl,
                    maxLines: 4,
                    decoration: const InputDecoration(labelText: "Comments & Feedback", hintText: "Tell us how we can improve..."),
                    style: const TextStyle(fontSize: 12),
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: _isSubmittingFeedback ? null : _submitFeedback,
                      style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF16A34A)),
                      child: _isSubmittingFeedback
                          ? const SizedBox(height: 18, width: 18, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                          : const Text("Send Feedback", style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

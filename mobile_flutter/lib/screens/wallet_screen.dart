import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import '../models/wallet_model.dart';
import '../services/api_service.dart';

class WalletScreen extends StatefulWidget {
  const WalletScreen({super.key});

  @override
  State<WalletScreen> createState() => _WalletScreenState();
}

class _WalletScreenState extends State<WalletScreen> {
  List<WalletTransactionModel> _txns = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadWallet();
  }

  Future<void> _loadWallet() async {
    setState(() => _isLoading = true);
    final auth = Provider.of<AuthProvider>(context, listen: false);
    try {
      await auth.fetchUserInfo();
      final txnsData = await ApiService.getWalletTransactions();
      setState(() {
        _txns = txnsData.map((t) => WalletTransactionModel.fromJson(t)).toList();
      });
    } catch (e) {
      debugPrint("Wallet load error: $e");
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context);

    return RefreshIndicator(
      onRefresh: _loadWallet,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text("Eco Wallet", style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
            const Text("Digital waste rewards & balance", style: TextStyle(fontSize: 12, color: Colors.grey)),
            const SizedBox(height: 16),

            // Card
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF047857), Color(0xFF10B981)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(24),
                boxShadow: [
                  BoxShadow(
                    color: const Color(0xFF10B981).withValues(alpha: 0.3),
                    blurRadius: 16,
                    offset: const Offset(0, 8),
                  ),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Row(
                    children: [
                      Icon(Icons.account_balance_wallet, color: Colors.white, size: 20),
                      SizedBox(width: 8),
                      Text("ECO DIGITAL WALLET", style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1.1)),
                    ],
                  ),
                  const SizedBox(height: 16),
                  Text("₹${auth.balance.toStringAsFixed(2)}", style: const TextStyle(color: Colors.white, fontSize: 32, fontWeight: FontWeight.w800)),
                  const SizedBox(height: 16),
                  ElevatedButton.icon(
                    onPressed: () => _showTopupDialog(context),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.white,
                      foregroundColor: const Color(0xFF047857),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                    ),
                    icon: const Icon(Icons.add, size: 18),
                    label: const Text("Add Money", style: TextStyle(fontWeight: FontWeight.bold)),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 24),

            const Text("TRANSACTION HISTORY", style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.grey, letterSpacing: 1.1)),
            const SizedBox(height: 12),

            _isLoading
                ? const Center(child: CircularProgressIndicator(color: Color(0xFF16A34A)))
                : _txns.isEmpty
                    ? const Center(child: Text("No transactions yet.", style: TextStyle(color: Colors.grey, fontSize: 12)))
                    : ListView.builder(
                        shrinkWrap: true,
                        physics: const NeverScrollableScrollPhysics(),
                        itemCount: _txns.length,
                        itemBuilder: (ctx, idx) {
                          final t = _txns[idx];
                          final isCredit = t.amount > 0 || t.type == "CREDIT" || t.type == "TOPUP";
                          return Card(
                            margin: const EdgeInsets.only(bottom: 8),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                            child: ListTile(
                              leading: CircleAvatar(
                                backgroundColor: isCredit ? Colors.green.shade100 : Colors.red.shade100,
                                child: Icon(
                                  isCredit ? Icons.arrow_downward : Icons.arrow_upward,
                                  color: isCredit ? Colors.green.shade800 : Colors.red.shade800,
                                  size: 18,
                                ),
                              ),
                              title: Text(t.description ?? t.type, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                              trailing: Text(
                                "${isCredit ? '+' : ''}₹${t.amount.abs().toStringAsFixed(0)}",
                                style: TextStyle(
                                  fontWeight: FontWeight.bold,
                                  color: isCredit ? Colors.green : Colors.black,
                                  fontSize: 14,
                                ),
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

  void _showTopupDialog(BuildContext context) {
    double amt = 500;
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text("Add Money to Wallet", style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [100.0, 500.0, 1000.0].map((a) {
                return ChoiceChip(
                  label: Text("₹${a.toInt()}"),
                  selected: amt == a,
                  onSelected: (sel) {
                    if (sel) setState(() => amt = a);
                  },
                );
              }).toList(),
            ),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text("Cancel")),
          ElevatedButton(
            onPressed: () async {
              Navigator.pop(ctx);
              try {
                await ApiService.createTopupOrder(amt);
                await ApiService.verifyPayment({
                  'razorpayOrderId': 'order_${DateTime.now().millisecondsSinceEpoch}',
                  'razorpayPaymentId': 'pay_${DateTime.now().millisecondsSinceEpoch}',
                  'razorpaySignature': 'sig_${DateTime.now().millisecondsSinceEpoch}',
                });
                _loadWallet();
              } catch (e) {
                debugPrint("Topup error: $e");
              }
            },
            style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF16A34A)),
            child: const Text("Pay", style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }
}

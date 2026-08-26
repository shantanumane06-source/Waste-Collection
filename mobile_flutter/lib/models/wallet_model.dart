class WalletModel {
  final double balance;
  final List<WalletTransactionModel> transactions;

  WalletModel({
    required this.balance,
    required this.transactions,
  });

  factory WalletModel.fromJson(Map<String, dynamic> json) {
    var txnsJson = json['transactions'] as List? ?? [];
    return WalletModel(
      balance: (json['balance'] ?? 0.0).toDouble(),
      transactions: txnsJson.map((t) => WalletTransactionModel.fromJson(t)).toList(),
    );
  }
}

class WalletTransactionModel {
  final int? id;
  final double amount;
  final String type;
  final String? description;
  final String? createdAt;

  WalletTransactionModel({
    this.id,
    required this.amount,
    required this.type,
    this.description,
    this.createdAt,
  });

  factory WalletTransactionModel.fromJson(Map<String, dynamic> json) {
    return WalletTransactionModel(
      id: json['id'],
      amount: (json['amount'] ?? 0.0).toDouble(),
      type: json['type'] ?? 'TRANSACTION',
      description: json['description'] ?? json['reason'],
      createdAt: json['createdAt']?.toString(),
    );
  }
}

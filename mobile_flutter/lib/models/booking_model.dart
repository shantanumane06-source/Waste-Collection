class BookingModel {
  final int? id;
  final String wasteType;
  final double weightKg;
  final String pickupDate;
  final String timeSlot;
  final String status;
  final String? paymentStatus;
  final double? price;
  final String? street;
  final String? city;

  BookingModel({
    this.id,
    required this.wasteType,
    required this.weightKg,
    required this.pickupDate,
    required this.timeSlot,
    required this.status,
    this.paymentStatus,
    this.price,
    this.street,
    this.city,
  });

  factory BookingModel.fromJson(Map<String, dynamic> json) {
    Map<String, dynamic>? addr = json['address'] is Map<String, dynamic> ? json['address'] : null;
    return BookingModel(
      id: json['id'],
      wasteType: json['wasteType'] ?? 'PLASTIC',
      weightKg: (json['weightKg'] ?? json['weight'] ?? 0.0).toDouble(),
      pickupDate: json['pickupDate'] ?? '',
      timeSlot: json['timeSlot'] ?? '',
      status: json['status'] ?? 'PENDING',
      paymentStatus: json['paymentStatus'],
      price: json['price'] != null ? (json['price'] as num).toDouble() : null,
      street: addr?['street'],
      city: addr?['city'],
    );
  }
}

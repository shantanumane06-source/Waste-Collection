class UserModel {
  final int? id;
  final String email;
  final String name;
  final String role;

  UserModel({
    this.id,
    required this.email,
    required this.name,
    required this.role,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['id'] is int ? json['id'] : (json['userId'] is int ? json['userId'] : null),
      email: json['email'] ?? '',
      name: json['name'] ?? json['email']?.split('@')[0] ?? 'User',
      role: json['role'] ?? 'USER',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'email': email,
      'name': name,
      'role': role,
    };
  }
}

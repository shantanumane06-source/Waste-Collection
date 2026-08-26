import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'config/api_config.dart';
import 'providers/auth_provider.dart';
import 'screens/home_screen.dart';
import 'screens/book_waste_screen.dart';
import 'screens/my_bookings_screen.dart';
import 'screens/wallet_screen.dart';
import 'screens/collector_screen.dart';
import 'screens/complaints_screen.dart';
import 'screens/admin_screen.dart';
import 'screens/auth_screen.dart';

void main() {
  runApp(
    ChangeNotifierProvider(
      create: (_) => AuthProvider(),
      child: const EcoCollectApp(),
    ),
  );
}

class EcoCollectApp extends StatelessWidget {
  const EcoCollectApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'EcoCollect Mobile',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF16A34A),
          primary: const Color(0xFF16A34A),
          secondary: const Color(0xFF059669),
          surface: const Color(0xFFF9FAFB),
        ),
        scaffoldBackgroundColor: const Color(0xFFF9FAFB),
        appBarTheme: const AppBarTheme(
          backgroundColor: Colors.white,
          elevation: 0,
          scrolledUnderElevation: 1,
          iconTheme: IconThemeData(color: Colors.black87),
        ),
      ),
      home: const MainLayout(),
    );
  }
}

class MainLayout extends StatefulWidget {
  const MainLayout({super.key});

  @override
  State<MainLayout> createState() => _MainLayoutState();
}

class _MainLayoutState extends State<MainLayout> {
  int _currentIndex = 0;

  void _onTabChange(int index) {
    setState(() {
      _currentIndex = index;
    });
  }

  @override
  Widget build(BuildContext context) {
    final auth = Provider.of<AuthProvider>(context);

    Widget roleSpecificScreen;
    String roleLabel = "Account";
    IconData roleIcon = Icons.login;

    if (!auth.isAuthenticated) {
      roleSpecificScreen = AuthScreen(onTabChange: _onTabChange);
      roleLabel = "Account";
      roleIcon = Icons.login;
    } else if (auth.role == "COLLECTOR") {
      roleSpecificScreen = const CollectorScreen();
      roleLabel = "Collector";
      roleIcon = Icons.local_shipping;
    } else if (auth.role == "ADMIN") {
      roleSpecificScreen = const AdminScreen();
      roleLabel = "Admin";
      roleIcon = Icons.security;
    } else {
      roleSpecificScreen = const ComplaintsScreen();
      roleLabel = "Support";
      roleIcon = Icons.help_outline;
    }

    final List<Widget> screens = [
      HomeScreen(onTabChange: _onTabChange),
      BookWasteScreen(onTabChange: _onTabChange),
      MyBookingsScreen(onTabChange: _onTabChange),
      const WalletScreen(),
      roleSpecificScreen,
    ];

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: const Color(0xFF16A34A),
                borderRadius: BorderRadius.circular(10),
              ),
              child: const Icon(Icons.eco, color: Colors.white, size: 20),
            ),
            const SizedBox(width: 8),
            RichText(
              text: const TextSpan(
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: Colors.black87),
                children: [
                  TextSpan(text: "Eco"),
                  TextSpan(text: "Collect", style: TextStyle(color: Color(0xFF16A34A))),
                ],
              ),
            ),
          ],
        ),
        actions: [
          if (auth.isAuthenticated)
            Padding(
              padding: const EdgeInsets.only(right: 8.0),
              child: ActionChip(
                avatar: const Icon(Icons.account_balance_wallet, size: 14, color: Color(0xFF16A34A)),
                label: Text("₹${auth.balance.toInt()}", style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                backgroundColor: const Color(0xFFDCFCE7),
                onPressed: () => _onTabChange(3),
              ),
            ),
          IconButton(
            icon: const Icon(Icons.settings, size: 20),
            onPressed: () => _showSettingsDialog(context),
          ),
          if (auth.isAuthenticated)
            IconButton(
              icon: const Icon(Icons.logout, size: 20, color: Colors.red),
              onPressed: () => auth.logout(),
            ),
        ],
      ),
      body: SafeArea(
        child: IndexedStack(
          index: _currentIndex < screens.length ? _currentIndex : 0,
          children: screens,
        ),
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex < 5 ? _currentIndex : 0,
        onDestinationSelected: _onTabChange,
        indicatorColor: const Color(0xFFDCFCE7),
        destinations: [
          const NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home, color: Color(0xFF16A34A)), label: "Home"),
          const NavigationDestination(icon: Icon(Icons.add_circle_outline), selectedIcon: Icon(Icons.add_circle, color: Color(0xFF16A34A)), label: "Book"),
          const NavigationDestination(icon: Icon(Icons.calendar_today_outlined), selectedIcon: Icon(Icons.calendar_today, color: Color(0xFF16A34A)), label: "Bookings"),
          const NavigationDestination(icon: Icon(Icons.account_balance_wallet_outlined), selectedIcon: Icon(Icons.account_balance_wallet, color: Color(0xFF16A34A)), label: "Wallet"),
          NavigationDestination(
            icon: Icon(roleIcon),
            selectedIcon: Icon(roleIcon, color: const Color(0xFF16A34A)),
            label: roleLabel,
          ),
        ],
      ),
    );
  }

  void _showSettingsDialog(BuildContext context) {
    final controller = TextEditingController(text: ApiConfig.baseUrl);
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text("Mobile Host Settings", style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text("Configured Spring Boot API URL:", style: TextStyle(fontSize: 12, color: Colors.grey)),
            const SizedBox(height: 8),
            TextField(
              controller: controller,
              decoration: const InputDecoration(border: OutlineInputBorder(), isDense: true),
              style: const TextStyle(fontSize: 12),
            ),
            const SizedBox(height: 6),
            const Text("• Use 10.0.2.2:8081 for Android Emulator\n• Use your Wi-Fi IP for Physical Device", style: TextStyle(fontSize: 10, color: Colors.grey)),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text("Cancel")),
          ElevatedButton(
            onPressed: () {
              ApiConfig.setBaseUrl(controller.text.trim());
              Navigator.pop(ctx);
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(content: Text("API Host updated: ${controller.text.trim()}")),
              );
            },
            style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF16A34A)),
            child: const Text("Save", style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }
}

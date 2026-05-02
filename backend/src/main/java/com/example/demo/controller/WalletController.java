package com.example.demo.controller;

import com.example.demo.entity.Wallet;
import com.example.demo.entity.WalletTransaction;
import com.example.demo.services.WalletService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wallet")
@CrossOrigin
@RequiredArgsConstructor
public class WalletController {

    private final WalletService walletService;

    // Get current user wallet (creates if first time)
    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Wallet> getWallet(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(walletService.getOrCreateWallet(user.getUsername()));
    }

    // Get balance only
    @GetMapping("/balance")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getBalance(@AuthenticationPrincipal UserDetails user) {
        BigDecimal balance = walletService.getBalance(user.getUsername());
        return ResponseEntity.ok(Map.of("balance", balance));
    }

    // Get transaction history
    @GetMapping("/transactions")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<WalletTransaction>> getTransactions(@AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(walletService.getTransactions(user.getUsername()));
    }

    // Admin: view all wallets
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> allWallets() {
        return ResponseEntity.ok(walletService.platformSummary().entrySet().stream()
                .map(e -> Map.of("key", e.getKey(), "value", e.getValue()))
                .toList());
    }

    // Admin: adjust wallet balance
    @PostMapping("/admin-adjust/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> adminAdjust(
            @PathVariable Long userId,
            @RequestParam BigDecimal amount,
            @RequestParam String type,     // CREDIT or DEBIT
            @RequestParam String reason) {
        return ResponseEntity.ok(Map.of("transaction",
                walletService.adminAdjust(userId, amount, type, reason)));
    }
}

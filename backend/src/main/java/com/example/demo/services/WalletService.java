package com.example.demo.services;

import com.example.demo.entity.*;
import com.example.demo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class WalletService {

    private final WalletRepo walletRepo;
    private final WalletTransactionRepo txRepo;
    private final UserRepo userRepo;

    @Value("${wallet.signup.bonus:50.00}")
    private BigDecimal signupBonus;

    // ── Get or create wallet ─────────────────────────────────────────────────
    @Transactional
    public Wallet getOrCreateWallet(String email) {
        UserEntity user = userRepo.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        return walletRepo.findByUserId(user.getId()).orElseGet(() -> {
            Wallet w = Wallet.builder().user(user).balance(BigDecimal.ZERO).build();
            walletRepo.save(w);
            // Give signup bonus
            credit(w, signupBonus, WalletTransaction.Category.SIGNUP_BONUS, "Welcome bonus! 🎉", null, null);
            return walletRepo.findByUserId(user.getId()).orElse(w);
        });
    }

    // ── Credit wallet ────────────────────────────────────────────────────────
    @Transactional
    public WalletTransaction credit(Wallet wallet, BigDecimal amount,
                                    WalletTransaction.Category category,
                                    String description,
                                    String rzpOrderId, String rzpPaymentId) {
        wallet.setBalance(wallet.getBalance().add(amount));
        wallet.setTotalEarned(wallet.getTotalEarned().add(amount));
        walletRepo.save(wallet);

        WalletTransaction tx = WalletTransaction.builder()
                .wallet(wallet)
                .type(WalletTransaction.Type.CREDIT)
                .category(category)
                .amount(amount)
                .balanceAfter(wallet.getBalance())
                .description(description)
                .razorpayOrderId(rzpOrderId)
                .razorpayPaymentId(rzpPaymentId)
                .status(WalletTransaction.Status.SUCCESS)
                .build();
        return txRepo.save(tx);
    }

    // ── Debit wallet ─────────────────────────────────────────────────────────
    @Transactional
    public WalletTransaction debit(Wallet wallet, BigDecimal amount,
                                   WalletTransaction.Category category,
                                   String description, Long bookingId) {
        if (wallet.getBalance().compareTo(amount) < 0)
            throw new RuntimeException("Insufficient wallet balance");
        wallet.setBalance(wallet.getBalance().subtract(amount));
        wallet.setTotalSpent(wallet.getTotalSpent().add(amount));
        walletRepo.save(wallet);

        WalletTransaction tx = WalletTransaction.builder()
                .wallet(wallet)
                .type(WalletTransaction.Type.DEBIT)
                .category(category)
                .amount(amount)
                .balanceAfter(wallet.getBalance())
                .description(description)
                .bookingId(bookingId)
                .status(WalletTransaction.Status.SUCCESS)
                .build();
        return txRepo.save(tx);
    }

    // ── Get balance ──────────────────────────────────────────────────────────
    public BigDecimal getBalance(String email) {
        return walletRepo.findByUserEmail(email)
                .map(Wallet::getBalance).orElse(BigDecimal.ZERO);
    }

    // ── Get transactions ─────────────────────────────────────────────────────
    public List<WalletTransaction> getTransactions(String email) {
        return txRepo.findByWalletUserEmailOrderByCreatedAtDesc(email);
    }

    // ── Admin: credit/debit any user ─────────────────────────────────────────
    @Transactional
    public WalletTransaction adminAdjust(Long userId, BigDecimal amount,
                                         String type, String reason) {
        UserEntity user = userRepo.findById(userId).orElseThrow();
        Wallet wallet = walletRepo.findByUserId(userId).orElseGet(() -> {
            Wallet w = Wallet.builder().user(user).balance(BigDecimal.ZERO).build();
            return walletRepo.save(w);
        });

        if ("CREDIT".equalsIgnoreCase(type)) {
            return credit(wallet, amount, WalletTransaction.Category.ADMIN_CREDIT, reason, null, null);
        } else {
            return debit(wallet, amount, WalletTransaction.Category.ADMIN_DEBIT, reason, null);
        }
    }

    // ── Summary map for admin dashboard ─────────────────────────────────────
    public Map<String, Object> platformSummary() {
        List<Wallet> all = walletRepo.findAll();
        BigDecimal totalBalance = all.stream().map(Wallet::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalEarned  = all.stream().map(Wallet::getTotalEarned)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return Map.of(
                "totalUsersWithWallet", all.size(),
                "totalPlatformBalance", totalBalance,
                "totalEverCredited", totalEarned
        );
    }
}

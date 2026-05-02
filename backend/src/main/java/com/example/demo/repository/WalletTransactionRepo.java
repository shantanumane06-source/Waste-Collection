package com.example.demo.repository;

import com.example.demo.entity.WalletTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.math.BigDecimal;
import java.util.List;

public interface WalletTransactionRepo extends JpaRepository<WalletTransaction, Long> {
    List<WalletTransaction> findByWalletIdOrderByCreatedAtDesc(Long walletId);
    List<WalletTransaction> findByWalletUserEmailOrderByCreatedAtDesc(String email);

    @Query("SELECT COALESCE(SUM(t.amount),0) FROM WalletTransaction t WHERE t.wallet.user.email = :email AND t.type = 'CREDIT'")
    BigDecimal totalCreditByEmail(String email);

    @Query("SELECT COALESCE(SUM(t.amount),0) FROM WalletTransaction t WHERE t.wallet.user.email = :email AND t.type = 'DEBIT'")
    BigDecimal totalDebitByEmail(String email);
}

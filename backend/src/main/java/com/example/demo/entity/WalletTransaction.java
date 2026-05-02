package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "wallet_transactions")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class WalletTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "wallet_id")
    private Wallet wallet;

    @Enumerated(EnumType.STRING)
    private Type type;           // CREDIT / DEBIT

    @Enumerated(EnumType.STRING)
    private Category category;   // BOOKING_PAYMENT, REFUND, TOPUP, SIGNUP_BONUS, REFERRAL_BONUS, WITHDRAWAL

    private BigDecimal amount;
    private BigDecimal balanceAfter;

    private String description;
    private String razorpayOrderId;
    private String razorpayPaymentId;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Status status = Status.SUCCESS;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    // nullable – links to which booking this txn belongs to
    private Long bookingId;

    public enum Type     { CREDIT, DEBIT }
    public enum Category { BOOKING_PAYMENT, REFUND, TOPUP, SIGNUP_BONUS, REFERRAL_BONUS, WITHDRAWAL, ADMIN_CREDIT, ADMIN_DEBIT }
    public enum Status   { SUCCESS, FAILED, PENDING }
}

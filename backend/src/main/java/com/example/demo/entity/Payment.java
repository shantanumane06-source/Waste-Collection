package com.example.demo.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;

    @Enumerated(EnumType.STRING)
    private Purpose purpose;   // BOOKING, WALLET_TOPUP

    private BigDecimal amount; // in INR

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Status status = Status.CREATED;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private UserEntity user;

    // For BOOKING purpose
    private Long bookingId;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime paidAt;

    private String notes;

    public enum Purpose { BOOKING, WALLET_TOPUP }
    public enum Status  { CREATED, PAID, FAILED, REFUNDED }
}

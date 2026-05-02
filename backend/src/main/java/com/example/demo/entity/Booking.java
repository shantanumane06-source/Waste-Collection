package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@AllArgsConstructor @NoArgsConstructor @Builder @Data
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime dateTime;
    private String address;

    @Enumerated(EnumType.STRING)
    private PaymentMode payment;  // ONLINE, CASH, WALLET

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Status status = Status.PENDING;

    @Enumerated(EnumType.STRING)
    private WasteType wasteType;

    @Enumerated(EnumType.STRING)
    private Subscription subscription;

    // Pricing
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private PaymentStatus paymentStatus = PaymentStatus.UNPAID;

    private String razorpayOrderId;

    @JsonIgnoreProperties({"addresses", "bookings", "password"})
    @ManyToOne
    @JoinColumn(name = "user_id")
    private UserEntity user;

    @JsonIgnoreProperties({"bookings", "user"})
    @ManyToOne
    @JoinColumn(name = "collector_id")
    private CollectorEntity collector;

    public enum WasteType    { DRY, WET, PLASTIC, E_WASTE }
    public enum PaymentMode  { ONLINE, CASH, WALLET }
    public enum Status       { PENDING, ASSIGNED, COMPLETED, CANCELLED }
    public enum Subscription { ONE_TIME, WEEKLY, MONTHLY }
    public enum PaymentStatus{ UNPAID, PAID, REFUNDED }
}

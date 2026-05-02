package com.example.demo.services;

import com.example.demo.entity.*;
import com.example.demo.entity.Payment;
import com.example.demo.repository.*;
import com.razorpay.*;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class RazorpayService {

    @Value("${razorpay.key.id}")
    private String keyId;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    private final PaymentRepo paymentRepo;
    private final BookingRepo bookingRepo;
    private final WalletService walletService;
    private final WalletRepo walletRepo;
    private final UserRepo userRepo;

    // ── Create Razorpay order for BOOKING ────────────────────────────────────
    @Transactional
    public Map<String, Object> createBookingOrder(Long bookingId, String email) throws Exception {
        Booking booking = bookingRepo.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        BigDecimal amount = booking.getAmount() != null ? booking.getAmount() : new BigDecimal("99.00");
        int amountPaise = amount.multiply(BigDecimal.valueOf(100)).intValue();

        RazorpayClient client = new RazorpayClient(keyId, keySecret);
        JSONObject opts = new JSONObject();
        opts.put("amount", amountPaise);
        opts.put("currency", "INR");
        opts.put("receipt", "booking_" + bookingId);
        opts.put("notes", new JSONObject().put("bookingId", bookingId).put("email", email));

        Order order = client.orders.create(opts);
        String orderId = order.get("id");

        // Save pending payment record
        UserEntity user = userRepo.findByEmail(email).orElseThrow();
        Payment payment = Payment.builder()
                .razorpayOrderId(orderId)
                .purpose(Payment.Purpose.BOOKING)
                .amount(amount)
                .status(Payment.Status.CREATED)
                .user(user)
                .bookingId(bookingId)
                .build();
        paymentRepo.save(payment);

        booking.setRazorpayOrderId(orderId);
        bookingRepo.save(booking);

        return Map.of(
                "orderId", orderId,
                "amount", amountPaise,
                "currency", "INR",
                "keyId", keyId,
                "bookingId", bookingId
        );
    }

    // ── Create Razorpay order for WALLET TOPUP ───────────────────────────────
    @Transactional
    public Map<String, Object> createTopupOrder(BigDecimal amount, String email) throws Exception {
        int amountPaise = amount.multiply(BigDecimal.valueOf(100)).intValue();

        RazorpayClient client = new RazorpayClient(keyId, keySecret);
        JSONObject opts = new JSONObject();
        opts.put("amount", amountPaise);
        opts.put("currency", "INR");
        opts.put("receipt", "topup_" + System.currentTimeMillis());
        opts.put("notes", new JSONObject().put("purpose", "WALLET_TOPUP").put("email", email));

        Order order = client.orders.create(opts);
        String orderId = order.get("id");

        UserEntity user = userRepo.findByEmail(email).orElseThrow();
        Payment payment = Payment.builder()
                .razorpayOrderId(orderId)
                .purpose(Payment.Purpose.WALLET_TOPUP)
                .amount(amount)
                .status(Payment.Status.CREATED)
                .user(user)
                .build();
        paymentRepo.save(payment);

        return Map.of(
                "orderId", orderId,
                "amount", amountPaise,
                "currency", "INR",
                "keyId", keyId
        );
    }

    // ── Verify signature & mark paid ─────────────────────────────────────────
    @Transactional
    public Map<String, Object> verifyAndCapture(String razorpayOrderId,
                                                 String razorpayPaymentId,
                                                 String razorpaySignature,
                                                 String email) throws Exception {
        // Signature verification
        String payload = razorpayOrderId + "|" + razorpayPaymentId;
        String expected = hmacSHA256(payload, keySecret);
        if (!expected.equals(razorpaySignature))
            throw new RuntimeException("Payment signature verification failed");

        Payment payment = paymentRepo.findByRazorpayOrderId(razorpayOrderId)
                .orElseThrow(() -> new RuntimeException("Payment record not found"));

        payment.setRazorpayPaymentId(razorpayPaymentId);
        payment.setRazorpaySignature(razorpaySignature);
        payment.setStatus(Payment.Status.PAID);
        payment.setPaidAt(LocalDateTime.now());
        paymentRepo.save(payment);

        Wallet wallet = walletService.getOrCreateWallet(email);

        if (payment.getPurpose() == Payment.Purpose.WALLET_TOPUP) {
            walletService.credit(wallet, payment.getAmount(),
                    WalletTransaction.Category.TOPUP,
                    "Wallet top-up via Razorpay", razorpayOrderId, razorpayPaymentId);
            return Map.of("status", "SUCCESS", "purpose", "WALLET_TOPUP",
                    "amount", payment.getAmount(),
                    "newBalance", walletService.getBalance(email));
        } else {
            // BOOKING payment
            Booking booking = bookingRepo.findById(payment.getBookingId()).orElseThrow();
            booking.setPaymentStatus(Booking.PaymentStatus.PAID);
            bookingRepo.save(booking);

            walletService.credit(wallet, payment.getAmount(),
                    WalletTransaction.Category.REFUND,
                    "Payment for booking #" + booking.getId(), razorpayOrderId, razorpayPaymentId);

            return Map.of("status", "SUCCESS", "purpose", "BOOKING",
                    "bookingId", booking.getId(), "amount", payment.getAmount());
        }
    }

    // ── Pay booking from wallet ──────────────────────────────────────────────
    @Transactional
    public Map<String, Object> payBookingFromWallet(Long bookingId, String email) {
        Booking booking = bookingRepo.findById(bookingId).orElseThrow();
        BigDecimal amount = booking.getAmount() != null ? booking.getAmount() : new BigDecimal("99.00");

        Wallet wallet = walletService.getOrCreateWallet(email);
        walletService.debit(wallet, amount,
                WalletTransaction.Category.BOOKING_PAYMENT,
                "Payment for booking #" + bookingId, bookingId);

        booking.setPaymentStatus(Booking.PaymentStatus.PAID);
        booking.setPayment(Booking.PaymentMode.WALLET);
        bookingRepo.save(booking);

        return Map.of("status", "SUCCESS", "bookingId", bookingId,
                "amount", amount, "newBalance", walletService.getBalance(email));
    }

    // ── Refund ───────────────────────────────────────────────────────────────
    @Transactional
    public Map<String, Object> refundToWallet(Long bookingId, String adminEmail) {
        Booking booking = bookingRepo.findById(bookingId).orElseThrow();
        String userEmail = booking.getUser().getEmail();
        BigDecimal amount = booking.getAmount() != null ? booking.getAmount() : new BigDecimal("99.00");

        Wallet wallet = walletService.getOrCreateWallet(userEmail);
        walletService.credit(wallet, amount,
                WalletTransaction.Category.REFUND,
                "Refund for cancelled booking #" + bookingId, null, null);

        booking.setPaymentStatus(Booking.PaymentStatus.REFUNDED);
        booking.setStatus(Booking.Status.CANCELLED);
        bookingRepo.save(booking);

        return Map.of("status", "REFUNDED", "bookingId", bookingId,
                "refundedAmount", amount, "userEmail", userEmail);
    }

    // ── HMAC-SHA256 ──────────────────────────────────────────────────────────
    private String hmacSHA256(String data, String secret) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        return HexFormat.of().formatHex(hash);
    }
}

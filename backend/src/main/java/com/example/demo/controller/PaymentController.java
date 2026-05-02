package com.example.demo.controller;

import com.example.demo.services.RazorpayService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin
@RequiredArgsConstructor
public class PaymentController {

    private final RazorpayService razorpayService;

    // Create Razorpay order for a booking (ONLINE payment)
    @PostMapping("/booking-order/{bookingId}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Map<String, Object>> createBookingOrder(
            @PathVariable Long bookingId,
            @AuthenticationPrincipal UserDetails user) throws Exception {
        return ResponseEntity.ok(razorpayService.createBookingOrder(bookingId, user.getUsername()));
    }

    // Create Razorpay order for wallet top-up
    @PostMapping("/topup-order")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> createTopupOrder(
            @RequestParam BigDecimal amount,
            @AuthenticationPrincipal UserDetails user) throws Exception {
        return ResponseEntity.ok(razorpayService.createTopupOrder(amount, user.getUsername()));
    }

    // Verify Razorpay signature after payment success on frontend
    @PostMapping("/verify")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> verifyPayment(
            @RequestBody Map<String, String> payload,
            @AuthenticationPrincipal UserDetails user) throws Exception {
        return ResponseEntity.ok(razorpayService.verifyAndCapture(
                payload.get("razorpayOrderId"),
                payload.get("razorpayPaymentId"),
                payload.get("razorpaySignature"),
                user.getUsername()
        ));
    }

    // Pay booking using wallet balance
    @PostMapping("/wallet-pay/{bookingId}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Map<String, Object>> walletPay(
            @PathVariable Long bookingId,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(razorpayService.payBookingFromWallet(bookingId, user.getUsername()));
    }

    // Admin: refund booking to wallet
    @PostMapping("/refund/{bookingId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> refund(
            @PathVariable Long bookingId,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(razorpayService.refundToWallet(bookingId, user.getUsername()));
    }
}

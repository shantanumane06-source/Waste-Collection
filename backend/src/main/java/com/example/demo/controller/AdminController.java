package com.example.demo.controller;

import com.example.demo.dto.BookingDto;
import com.example.demo.entity.*;
import com.example.demo.services.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final BookingService bookingService;

    // ── Platform Stats ───────────────────────────────────────────────────────
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        return ResponseEntity.ok(adminService.getPlatformStats());
    }

    // ── User Management ──────────────────────────────────────────────────────
    @GetMapping("/users")
    public ResponseEntity<List<Map<String, Object>>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsersEnriched());
    }

    @PostMapping("/users")
    public ResponseEntity<UserEntity> createUser(
            @RequestParam String name,
            @RequestParam String email,
            @RequestParam String password,
            @RequestParam(defaultValue = "USER") String role) {
        return ResponseEntity.ok(adminService.createUserByAdmin(name, email, password, role));
    }

    @PutMapping("/users/{id}/promote")
    public ResponseEntity<Map<String, Object>> promoteUser(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.promoteToAdmin(id));
    }

    @PutMapping("/users/{id}/demote")
    public ResponseEntity<Map<String, Object>> demoteUser(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.demoteUser(id));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Map<String, Object>> deleteUser(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.deleteUser(id));
    }

    // ── Collector Management ─────────────────────────────────────────────────
    @GetMapping("/collectors")
    public ResponseEntity<List<Map<String, Object>>> getAllCollectors() {
        return ResponseEntity.ok(adminService.getAllCollectorsEnriched());
    }

    @PutMapping("/collectors/{id}")
    public ResponseEntity<CollectorEntity> updateCollector(
            @PathVariable Long id,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String zone,
            @RequestParam(required = false) String vehicleNumber,
            @RequestParam(required = false) Boolean available) {
        return ResponseEntity.ok(adminService.updateCollector(id, name, zone, vehicleNumber, available));
    }

    @PutMapping("/collectors/{id}/rating")
    public ResponseEntity<CollectorEntity> setRating(
            @PathVariable Long id,
            @RequestParam Double rating) {
        return ResponseEntity.ok(adminService.setCollectorRating(id, rating));
    }

    @DeleteMapping("/collectors/{id}")
    public ResponseEntity<Map<String, Object>> deleteCollector(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.deleteCollector(id));
    }

    // ── Booking Management ───────────────────────────────────────────────────
    @GetMapping("/bookings")
    public ResponseEntity<List<BookingDto.Response>> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    @PutMapping("/bookings/{id}")
    public ResponseEntity<Map<String, Object>> forceUpdateBooking(
            @PathVariable Long id,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long collectorId) {
        Booking updated = adminService.forceUpdateBooking(id, status, collectorId);
        return ResponseEntity.ok(Map.of("id", updated.getId(),
                "status", updated.getStatus().name(),
                "collector", updated.getCollector() != null ? updated.getCollector().getName() : "Unassigned"));
    }

    @PutMapping("/bookings/{bookingId}/assign/{collectorId}")
    public ResponseEntity<BookingDto.Response> assignCollector(
            @PathVariable Long bookingId,
            @PathVariable Long collectorId) {
        return ResponseEntity.ok(bookingService.assignCollector(bookingId, collectorId));
    }

    // ── Complaint Management ─────────────────────────────────────────────────
    @GetMapping("/complaints")
    public ResponseEntity<List<ComplaintEntity>> getAllComplaints() {
        return ResponseEntity.ok(adminService.getAllComplaints());
    }

    @PutMapping("/complaints/{id}/resolve")
    public ResponseEntity<ComplaintEntity> resolveComplaint(
            @PathVariable Long id,
            @RequestParam(required = false) String note) {
        return ResponseEntity.ok(adminService.resolveComplaint(id, note));
    }

    // ── Payment Management ───────────────────────────────────────────────────
    @GetMapping("/payments")
    public ResponseEntity<List<Payment>> getAllPayments() {
        return ResponseEntity.ok(adminService.getAllPayments());
    }

    // ── Wallet Management ────────────────────────────────────────────────────
    @GetMapping("/wallets")
    public ResponseEntity<List<Map<String, Object>>> getAllWallets() {
        return ResponseEntity.ok(adminService.getAllWallets());
    }

    @PostMapping("/wallets/{userId}/adjust")
    public ResponseEntity<Map<String, Object>> adjustWallet(
            @PathVariable Long userId,
            @RequestParam BigDecimal amount,
            @RequestParam String type,
            @RequestParam String reason) {
        return ResponseEntity.ok(adminService.adminWalletAdjust(userId, amount, type, reason));
    }
}

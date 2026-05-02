package com.example.demo.services;

import com.example.demo.entity.*;
import com.example.demo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepo userRepo;
    private final CollectorRepo collectorRepo;
    private final BookingRepo bookingRepo;
    private final ComplaintRepo complaintRepo;
    private final FeedbackRepo feedbackRepo;
    private final WalletRepo walletRepo;
    private final WalletTransactionRepo txRepo;
    private final PaymentRepo paymentRepo;
    private final PasswordEncoder passwordEncoder;
    private final WalletService walletService;

    // ── Platform Dashboard Stats ─────────────────────────────────────────────
    public Map<String, Object> getPlatformStats() {
        long totalUsers      = userRepo.findAll().stream().filter(u -> u.getRole() == UserEntity.Role.USER).count();
        long totalCollectors = collectorRepo.count();
        long totalBookings   = bookingRepo.count();
        long pendingBookings = bookingRepo.findByStatus(Booking.Status.PENDING).size();
        long completedBookings = bookingRepo.findByStatus(Booking.Status.COMPLETED).size();
        long openComplaints  = complaintRepo.findByStatus(ComplaintEntity.Status.OPEN).size();

        BigDecimal totalRevenue = paymentRepo.findAll().stream()
                .filter(p -> p.getStatus() == Payment.Status.PAID)
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        double avgRating = feedbackRepo.findAll().stream()
                .mapToInt(f -> f.getRating() != null ? f.getRating() : 0)
                .average().orElse(0.0);

        // Bookings by waste type
        Map<String, Long> wasteTypeBreakdown = bookingRepo.findAll().stream()
                .filter(b -> b.getWasteType() != null)
                .collect(Collectors.groupingBy(b -> b.getWasteType().name(), Collectors.counting()));

        // Bookings by status
        Map<String, Long> statusBreakdown = bookingRepo.findAll().stream()
                .filter(b -> b.getStatus() != null)
                .collect(Collectors.groupingBy(b -> b.getStatus().name(), Collectors.counting()));

        // Monthly booking counts (last 6 months)
        List<Map<String, Object>> monthlyTrend = getMonthlyBookingTrend();

        return Map.ofEntries(
                Map.entry("totalUsers", totalUsers),
                Map.entry("totalCollectors", totalCollectors),
                Map.entry("totalBookings", totalBookings),
                Map.entry("pendingBookings", pendingBookings),
                Map.entry("completedBookings", completedBookings),
                Map.entry("openComplaints", openComplaints),
                Map.entry("totalRevenue", totalRevenue),
                Map.entry("avgRating", Math.round(avgRating * 10.0) / 10.0),
                Map.entry("wasteTypeBreakdown", wasteTypeBreakdown),
                Map.entry("statusBreakdown", statusBreakdown),
                Map.entry("monthlyTrend", monthlyTrend)
        );
    }

    private List<Map<String, Object>> getMonthlyBookingTrend() {
        List<Map<String, Object>> result = new ArrayList<>();
        LocalDate now = LocalDate.now();
        for (int i = 5; i >= 0; i--) {
            LocalDate month = now.minusMonths(i);
            long count = bookingRepo.findAll().stream()
                    .filter(b -> b.getDateTime() != null
                            && b.getDateTime().getMonthValue() == month.getMonthValue()
                            && b.getDateTime().getYear() == month.getYear())
                    .count();
            result.add(Map.of(
                    "month", month.getMonth().name().substring(0, 3),
                    "count", count
            ));
        }
        return result;
    }

    // ── User Management ──────────────────────────────────────────────────────
    public List<Map<String, Object>> getAllUsersEnriched() {
        return userRepo.findAll().stream().map(u -> {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", u.getId());
            map.put("name", u.getName());
            map.put("email", u.getEmail());
            map.put("mobile", u.getMobileNumber());
            map.put("role", u.getRole());
            map.put("provider", u.getProvider());
            map.put("totalBookings", bookingRepo.findByUserId(u.getId()).size());
            walletRepo.findByUserId(u.getId())
                    .ifPresent(w -> map.put("walletBalance", w.getBalance()));
            if (!map.containsKey("walletBalance")) map.put("walletBalance", BigDecimal.ZERO);
            return map;
        }).collect(Collectors.toList());
    }

    @Transactional
    public Map<String, Object> promoteToAdmin(Long userId) {
        UserEntity u = userRepo.findById(userId).orElseThrow();
        u.setRole(UserEntity.Role.ADMIN);
        userRepo.save(u);
        return Map.of("id", userId, "role", "ADMIN", "message", "User promoted to ADMIN");
    }

    @Transactional
    public Map<String, Object> demoteUser(Long userId) {
        UserEntity u = userRepo.findById(userId).orElseThrow();
        u.setRole(UserEntity.Role.USER);
        userRepo.save(u);
        return Map.of("id", userId, "role", "USER", "message", "User role set to USER");
    }

    @Transactional
    public Map<String, Object> deleteUser(Long userId) {
        userRepo.deleteById(userId);
        return Map.of("deleted", true, "userId", userId);
    }

    @Transactional
    public UserEntity createUserByAdmin(String name, String email, String password, String role) {
        if (userRepo.existsByEmail(email)) throw new RuntimeException("Email already exists");
        UserEntity u = new UserEntity();
        u.setName(name); u.setEmail(email);
        u.setPassword(passwordEncoder.encode(password));
        u.setRole(UserEntity.Role.valueOf(role.toUpperCase()));
        return userRepo.save(u);
    }

    // ── Collector Management ─────────────────────────────────────────────────
    public List<Map<String, Object>> getAllCollectorsEnriched() {
        return collectorRepo.findAll().stream().map(c -> {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", c.getId());
            map.put("name", c.getName());
            map.put("mobile", c.getMobile());
            map.put("vehicleNumber", c.getVehicleNumber());
            map.put("zone", c.getZone());
            map.put("available", c.getAvailable());
            map.put("rating", c.getRating());
            map.put("totalPickups", bookingRepo.findByCollectorId(c.getId()).stream()
                    .filter(b -> b.getStatus() == Booking.Status.COMPLETED).count());
            map.put("pendingPickups", bookingRepo.findByCollectorId(c.getId()).stream()
                    .filter(b -> b.getStatus() == Booking.Status.ASSIGNED).count());
            if (c.getUser() != null) {
                map.put("email", c.getUser().getEmail());
                walletRepo.findByUserId(c.getUser().getId())
                        .ifPresent(w -> map.put("walletBalance", w.getBalance()));
            }
            if (!map.containsKey("walletBalance")) map.put("walletBalance", BigDecimal.ZERO);
            return map;
        }).collect(Collectors.toList());
    }

    @Transactional
    public CollectorEntity updateCollector(Long id, String name, String zone, String vehicleNumber, Boolean available) {
        CollectorEntity c = collectorRepo.findById(id).orElseThrow();
        if (name != null) c.setName(name);
        if (zone != null) c.setZone(zone);
        if (vehicleNumber != null) c.setVehicleNumber(vehicleNumber);
        if (available != null) c.setAvailable(available);
        return collectorRepo.save(c);
    }

    @Transactional
    public Map<String, Object> deleteCollector(Long id) {
        CollectorEntity c = collectorRepo.findById(id).orElseThrow();
        if (c.getUser() != null) {
            c.getUser().setRole(UserEntity.Role.USER);
            userRepo.save(c.getUser());
        }
        collectorRepo.deleteById(id);
        return Map.of("deleted", true, "collectorId", id);
    }

    @Transactional
    public CollectorEntity setCollectorRating(Long id, Double rating) {
        CollectorEntity c = collectorRepo.findById(id).orElseThrow();
        c.setRating(rating);
        return collectorRepo.save(c);
    }

    // ── Booking Management ───────────────────────────────────────────────────
    public List<Booking> getAllBookingsAdmin() { return bookingRepo.findAll(); }

    @Transactional
    public Booking forceUpdateBooking(Long id, String status, Long collectorId) {
        Booking b = bookingRepo.findById(id).orElseThrow();
        if (status != null) b.setStatus(Booking.Status.valueOf(status.toUpperCase()));
        if (collectorId != null) {
            CollectorEntity c = collectorRepo.findById(collectorId).orElseThrow();
            b.setCollector(c);
        }
        return bookingRepo.save(b);
    }

    // ── Complaint Management ─────────────────────────────────────────────────
    public List<ComplaintEntity> getAllComplaints() { return complaintRepo.findAll(); }

    @Transactional
    public ComplaintEntity resolveComplaint(Long id, String adminNote) {
        ComplaintEntity c = complaintRepo.findById(id).orElseThrow();
        c.setStatus(ComplaintEntity.Status.RESOLVED);
        if (adminNote != null) c.setMessage(c.getMessage() + "\n[Admin]: " + adminNote);
        return complaintRepo.save(c);
    }

    // ── Payment & Wallet Admin ───────────────────────────────────────────────
    public List<Payment> getAllPayments() { return paymentRepo.findAll(); }

    public List<Map<String, Object>> getAllWallets() {
        return walletRepo.findAll().stream().map(w -> {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("walletId", w.getId());
            map.put("userId", w.getUser().getId());
            map.put("userName", w.getUser().getName());
            map.put("userEmail", w.getUser().getEmail());
            map.put("balance", w.getBalance());
            map.put("totalEarned", w.getTotalEarned());
            map.put("totalSpent", w.getTotalSpent());
            return map;
        }).collect(Collectors.toList());
    }

    @Transactional
    public Map<String, Object> adminWalletAdjust(Long userId, BigDecimal amount, String type, String reason) {
        return Map.of("transaction", walletService.adminAdjust(userId, amount, type, reason));
    }
}

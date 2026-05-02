package com.example.demo.services;

import com.example.demo.dto.BookingDto;
import com.example.demo.entity.*;
import com.example.demo.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepo bookingRepo;
    private final UserRepo userRepo;
    private final CollectorRepo collectorRepo;
    private final WalletService walletService;
    private final WalletRepo walletRepo;

    private static BigDecimal calculateAmount(Booking.WasteType type, Booking.Subscription sub) {
        BigDecimal base = switch (type) {
            case DRY     -> new BigDecimal("49.00");
            case WET     -> new BigDecimal("39.00");
            case PLASTIC -> new BigDecimal("59.00");
            case E_WASTE -> new BigDecimal("149.00");
        };
        return switch (sub) {
            case ONE_TIME -> base;
            case WEEKLY   -> base.multiply(new BigDecimal("3.5"));
            case MONTHLY  -> base.multiply(new BigDecimal("12.0"));
        };
    }

    @Transactional
    public BookingDto.Response createBooking(BookingDto.CreateRequest req, String email) {
        UserEntity user = userRepo.findByEmail(email).orElseThrow();
        Booking.WasteType wt  = Booking.WasteType.valueOf(req.getWasteType().toUpperCase());
        Booking.Subscription sub = Booking.Subscription.valueOf(req.getSubscription().toUpperCase());
        Booking.PaymentMode pm   = Booking.PaymentMode.valueOf(req.getPayment().toUpperCase());
        BigDecimal amount = calculateAmount(wt, sub);

        Booking booking = new Booking();
        booking.setUser(user); booking.setAddress(req.getAddress());
        booking.setDateTime(LocalDateTime.parse(req.getDateTime()));
        booking.setWasteType(wt); booking.setPayment(pm);
        booking.setSubscription(sub); booking.setStatus(Booking.Status.PENDING);
        booking.setAmount(amount); booking.setPaymentStatus(Booking.PaymentStatus.UNPAID);

        if (pm == Booking.PaymentMode.WALLET) {
            Booking saved = bookingRepo.save(booking);
            Wallet wallet = walletService.getOrCreateWallet(email);
            walletService.debit(wallet, amount, WalletTransaction.Category.BOOKING_PAYMENT,
                    "Payment for booking #" + saved.getId(), saved.getId());
            saved.setPaymentStatus(Booking.PaymentStatus.PAID);
            return BookingDto.Response.from(bookingRepo.save(saved));
        }
        return BookingDto.Response.from(bookingRepo.save(booking));
    }

    public List<BookingDto.Response> getMyBookings(String email) {
        return bookingRepo.findByUserEmail(email).stream().map(BookingDto.Response::from).collect(Collectors.toList());
    }

    public List<BookingDto.Response> getAllBookings() {
        return bookingRepo.findAll().stream().map(BookingDto.Response::from).collect(Collectors.toList());
    }

    public List<BookingDto.Response> getPendingBookings() {
        return bookingRepo.findByStatus(Booking.Status.PENDING).stream().map(BookingDto.Response::from).collect(Collectors.toList());
    }

    public List<BookingDto.Response> getCollectorBookings(String email) {
        CollectorEntity c = collectorRepo.findByUserId(userRepo.findByEmail(email).orElseThrow().getId())
                .orElseThrow(() -> new RuntimeException("Collector profile not found"));
        return bookingRepo.findByCollectorId(c.getId()).stream().map(BookingDto.Response::from).collect(Collectors.toList());
    }

    @Transactional
    public BookingDto.Response updateStatus(Long id, String status) {
        Booking b = bookingRepo.findById(id).orElseThrow();
        b.setStatus(Booking.Status.valueOf(status.toUpperCase()));
        return BookingDto.Response.from(bookingRepo.save(b));
    }

    @Transactional
    public BookingDto.Response assignCollector(Long bookingId, Long collectorId) {
        Booking b = bookingRepo.findById(bookingId).orElseThrow();
        b.setCollector(collectorRepo.findById(collectorId).orElseThrow());
        b.setStatus(Booking.Status.ASSIGNED);
        return BookingDto.Response.from(bookingRepo.save(b));
    }

    @Transactional
    public BookingDto.Response cancelBooking(Long id, String email) {
        Booking b = bookingRepo.findById(id).orElseThrow();
        if (!b.getUser().getEmail().equals(email)) throw new RuntimeException("Not authorized");
        b.setStatus(Booking.Status.CANCELLED);
        if (b.getPaymentStatus() == Booking.PaymentStatus.PAID && b.getAmount() != null) {
            Wallet wallet = walletService.getOrCreateWallet(email);
            walletService.credit(wallet, b.getAmount(), WalletTransaction.Category.REFUND,
                    "Refund for cancelled booking #" + id, null, null);
            b.setPaymentStatus(Booking.PaymentStatus.REFUNDED);
        }
        return BookingDto.Response.from(bookingRepo.save(b));
    }
}

package com.example.demo.controller;

import com.example.demo.dto.BookingDto;
import com.example.demo.services.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin
public class BookingController {

    @Autowired private BookingService bookingService;

    // User creates a booking
    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<BookingDto.Response> create(
            @RequestBody BookingDto.CreateRequest req,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(bookingService.createBooking(req, user.getUsername()));
    }

    // User views their own bookings
    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public ResponseEntity<List<BookingDto.Response>> myBookings(
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(bookingService.getMyBookings(user.getUsername()));
    }

    // User cancels their booking
    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<BookingDto.Response> cancel(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(bookingService.cancelBooking(id, user.getUsername()));
    }

    // Collector views pending bookings (nearby requests)
    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('COLLECTOR','ADMIN')")
    public ResponseEntity<List<BookingDto.Response>> pending() {
        return ResponseEntity.ok(bookingService.getPendingBookings());
    }

    // Collector views their assigned bookings
    @GetMapping("/collector")
    @PreAuthorize("hasRole('COLLECTOR')")
    public ResponseEntity<List<BookingDto.Response>> collectorBookings(
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(bookingService.getCollectorBookings(user.getUsername()));
    }

    // Collector updates status (COMPLETED / ASSIGNED)
    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('COLLECTOR','ADMIN')")
    public ResponseEntity<BookingDto.Response> updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        return ResponseEntity.ok(bookingService.updateStatus(id, status));
    }

    // Admin views all bookings
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<BookingDto.Response>> all() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    // Admin assigns collector to a booking
    @PutMapping("/{bookingId}/assign/{collectorId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BookingDto.Response> assign(
            @PathVariable Long bookingId,
            @PathVariable Long collectorId) {
        return ResponseEntity.ok(bookingService.assignCollector(bookingId, collectorId));
    }
}

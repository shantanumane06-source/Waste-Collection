package com.example.demo.repository;

import com.example.demo.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingRepo extends JpaRepository<Booking, Long> {
    List<Booking> findByStatus(Booking.Status status);
    List<Booking> findByCollectorId(Long collectorId);
    List<Booking> findByUserId(Long userId);
    List<Booking> findByUserEmail(String email);
}

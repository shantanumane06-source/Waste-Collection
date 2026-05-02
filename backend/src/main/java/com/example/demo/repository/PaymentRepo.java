package com.example.demo.repository;

import com.example.demo.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PaymentRepo extends JpaRepository<Payment, Long> {
    Optional<Payment> findByRazorpayOrderId(String orderId);
    List<Payment> findByUserEmailOrderByCreatedAtDesc(String email);
    List<Payment> findByUserIdOrderByCreatedAtDesc(Long userId);
}

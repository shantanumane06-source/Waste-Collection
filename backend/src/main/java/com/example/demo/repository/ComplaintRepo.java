package com.example.demo.repository;

import com.example.demo.entity.ComplaintEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ComplaintRepo extends JpaRepository<ComplaintEntity, Long> {
    List<ComplaintEntity> findByUserId(Long userId);
    List<ComplaintEntity> findByUserEmail(String email);
    List<ComplaintEntity> findByStatus(ComplaintEntity.Status status);
}

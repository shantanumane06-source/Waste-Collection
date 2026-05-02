package com.example.demo.repository;

import com.example.demo.entity.FeedBackEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FeedbackRepo extends JpaRepository<FeedBackEntity, Long> {
    List<FeedBackEntity> findByUserId(Long userId);
    List<FeedBackEntity> findByUserEmail(String email);
}

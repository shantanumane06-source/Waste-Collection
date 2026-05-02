package com.example.demo.repository;

import com.example.demo.entity.CollectorEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CollectorRepo extends JpaRepository<CollectorEntity, Long> {
    Optional<CollectorEntity> findByName(String name);
    Optional<CollectorEntity> findByUserId(Long userId);
}

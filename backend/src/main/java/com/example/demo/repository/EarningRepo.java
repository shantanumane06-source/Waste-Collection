package com.example.demo.repository;

import com.example.demo.entity.EarningEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EarningRepo extends JpaRepository<EarningEntity, Long> {
    List<EarningEntity> findByCollectorId(Long collectorId);
}

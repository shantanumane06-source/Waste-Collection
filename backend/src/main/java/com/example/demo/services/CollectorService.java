package com.example.demo.services;

import com.example.demo.entity.CollectorEntity;
import com.example.demo.repository.CollectorRepo;
import com.example.demo.repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CollectorService {

    @Autowired private CollectorRepo collectorRepo;
    @Autowired private UserRepo userRepo;

    public List<CollectorEntity> getAllCollectors() { return collectorRepo.findAll(); }

    public Optional<CollectorEntity> getCollectorByName(String name) { return collectorRepo.findByName(name); }

    public Optional<CollectorEntity> getMyProfile(String email) {
        return userRepo.findByEmail(email)
                .flatMap(u -> collectorRepo.findByUserId(u.getId()));
    }

    public CollectorEntity updateAvailability(String email, boolean available) {
        CollectorEntity c = userRepo.findByEmail(email)
                .flatMap(u -> collectorRepo.findByUserId(u.getId()))
                .orElseThrow(() -> new RuntimeException("Collector not found"));
        c.setAvailable(available);
        return collectorRepo.save(c);
    }
}

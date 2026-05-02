package com.example.demo.controller;

import com.example.demo.entity.CollectorEntity;
import com.example.demo.services.CollectorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/collector")
@CrossOrigin
public class CollectorController {

    @Autowired private CollectorService collectorService;

    // Admin: get all collectors
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<CollectorEntity>> getAll() {
        return ResponseEntity.ok(collectorService.getAllCollectors());
    }

    // Collector: get own profile
    @GetMapping("/me")
    @PreAuthorize("hasRole('COLLECTOR')")
    public ResponseEntity<CollectorEntity> me(@AuthenticationPrincipal UserDetails user) {
        return collectorService.getMyProfile(user.getUsername())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Collector: toggle availability
    @PutMapping("/availability")
    @PreAuthorize("hasRole('COLLECTOR')")
    public ResponseEntity<CollectorEntity> setAvailability(
            @RequestParam boolean available,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(collectorService.updateAvailability(user.getUsername(), available));
    }
}

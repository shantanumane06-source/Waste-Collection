package com.example.demo.controller;

import com.example.demo.dto.ComplaintFeedbackDto;
import com.example.demo.entity.ComplaintEntity;
import com.example.demo.services.ComplaintService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/complaints")
@CrossOrigin
public class ComplaintController {

    @Autowired private ComplaintService complaintService;

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ComplaintEntity> submit(
            @RequestBody ComplaintFeedbackDto.ComplaintRequest req,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(complaintService.submit(req, user.getUsername()));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<List<ComplaintEntity>> myComplaints(
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(complaintService.getMyComplaints(user.getUsername()));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ComplaintEntity>> all() {
        return ResponseEntity.ok(complaintService.getAllComplaints());
    }

    @PutMapping("/{id}/resolve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ComplaintEntity> resolve(@PathVariable Long id) {
        return ResponseEntity.ok(complaintService.resolve(id));
    }
}

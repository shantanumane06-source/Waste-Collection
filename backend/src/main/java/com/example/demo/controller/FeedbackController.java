package com.example.demo.controller;

import com.example.demo.dto.ComplaintFeedbackDto;
import com.example.demo.entity.FeedBackEntity;
import com.example.demo.services.FeedBackService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/feedback")
@CrossOrigin
public class FeedbackController {

    @Autowired private FeedBackService feedBackService;

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<FeedBackEntity> submit(
            @RequestBody ComplaintFeedbackDto.FeedbackRequest req,
            @AuthenticationPrincipal UserDetails user) {
        return ResponseEntity.ok(feedBackService.submit(req, user.getUsername()));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<FeedBackEntity>> all() {
        return ResponseEntity.ok(feedBackService.getAll());
    }
}

package com.example.demo.services;

import com.example.demo.dto.ComplaintFeedbackDto;
import com.example.demo.entity.FeedBackEntity;
import com.example.demo.entity.UserEntity;
import com.example.demo.repository.FeedbackRepo;
import com.example.demo.repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FeedBackService {

    @Autowired private FeedbackRepo feedbackRepo;
    @Autowired private UserRepo userRepo;

    public FeedBackEntity submit(ComplaintFeedbackDto.FeedbackRequest req, String email) {
        UserEntity user = userRepo.findByEmail(email).orElseThrow();
        FeedBackEntity fb = new FeedBackEntity();
        fb.setRating(req.getRating());
        fb.setMessage(req.getMessage());
        fb.setUser(user);
        return feedbackRepo.save(fb);
    }

    public List<FeedBackEntity> getAll() { return feedbackRepo.findAll(); }
}

package com.example.demo.services;

import com.example.demo.dto.ComplaintFeedbackDto;
import com.example.demo.entity.ComplaintEntity;
import com.example.demo.entity.UserEntity;
import com.example.demo.repository.ComplaintRepo;
import com.example.demo.repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ComplaintService {

    @Autowired private ComplaintRepo complaintRepo;
    @Autowired private UserRepo userRepo;

    public ComplaintEntity submit(ComplaintFeedbackDto.ComplaintRequest req, String email) {
        UserEntity user = userRepo.findByEmail(email).orElseThrow();
        ComplaintEntity c = new ComplaintEntity();
        c.setIssueType(req.getIssueType());
        c.setMessage(req.getMessage());
        c.setUser(user);
        c.setStatus(ComplaintEntity.Status.OPEN);
        return complaintRepo.save(c);
    }

    public List<ComplaintEntity> getMyComplaints(String email) {
        return complaintRepo.findByUserEmail(email);
    }

    public List<ComplaintEntity> getAllComplaints() { return complaintRepo.findAll(); }

    public ComplaintEntity resolve(Long id) {
        ComplaintEntity c = complaintRepo.findById(id).orElseThrow();
        c.setStatus(ComplaintEntity.Status.RESOLVED);
        return complaintRepo.save(c);
    }
}

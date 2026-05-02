package com.example.demo.services;

import com.example.demo.entity.UserEntity;
import com.example.demo.repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    @Autowired private UserRepo userRepo;

    public List<UserEntity> getAllUsers() { return userRepo.findAll(); }

    public Optional<UserEntity> getUserById(Long id) { return userRepo.findById(id); }

    public Optional<UserEntity> getUserByEmail(String email) { return userRepo.findByEmail(email); }

    public UserEntity blockUser(Long id) {
        UserEntity user = userRepo.findById(id).orElseThrow();
        user.setRole(UserEntity.Role.USER); // can extend with a blocked field
        return userRepo.save(user);
    }
}

package com.example.demo.services;

import com.example.demo.dto.AuthDto;
import com.example.demo.entity.CollectorEntity;
import com.example.demo.entity.UserEntity;
import com.example.demo.repository.CollectorRepo;
import com.example.demo.repository.UserRepo;
import com.example.demo.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired private UserRepo userRepo;
    @Autowired private CollectorRepo collectorRepo;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private AuthenticationManager authManager;
    @Autowired private JwtTokenProvider jwtProvider;

    public AuthDto.JwtResponse registerUser(AuthDto.RegisterRequest req) {
        if (userRepo.existsByEmail(req.getEmail()))
            throw new RuntimeException("Email already registered");

        UserEntity user = new UserEntity();
        user.setName(req.getName());
        user.setEmail(req.getEmail());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setMobileNumber(req.getMobileNumber());
        user.setRole(UserEntity.Role.USER);
        userRepo.save(user);

        String token = jwtProvider.generateTokenFromEmail(user.getEmail());
        return new AuthDto.JwtResponse(token, user.getEmail(), user.getName(), user.getRole().name());
    }

    public AuthDto.JwtResponse loginUser(AuthDto.LoginRequest req) {
        Authentication auth = authManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword()));
        String token = jwtProvider.generateToken(auth);
        UserEntity user = userRepo.findByEmail(req.getEmail()).orElseThrow();
        return new AuthDto.JwtResponse(token, user.getEmail(), user.getName(), user.getRole().name());
    }

    public AuthDto.JwtResponse registerCollector(AuthDto.CollectorRegisterRequest req) {
        if (userRepo.existsByEmail(req.getEmail()))
            throw new RuntimeException("Email already registered");

        // Create user account with COLLECTOR role
        UserEntity user = new UserEntity();
        user.setName(req.getName());
        user.setEmail(req.getEmail());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setRole(UserEntity.Role.COLLECTOR);
        user = userRepo.save(user);

        if (req.getMobile() != null && !req.getMobile().isBlank()) {
            user.setMobileNumber(Long.parseLong(req.getMobile()));
        }
        // Create collector profile
        CollectorEntity collector = new CollectorEntity();
        collector.setName(req.getName());
        collector.setMobile(req.getMobile());
        collector.setVehicleNumber(req.getVehicleNumber());
        collector.setZone(req.getZone());
        collector.setUser(user);
        collector.setAvailable(true);
        collector.setTotalPickups(0);
        collectorRepo.save(collector);

        String token = jwtProvider.generateTokenFromEmail(user.getEmail());
        return new AuthDto.JwtResponse(token, user.getEmail(), user.getName(), user.getRole().name());
    }
}

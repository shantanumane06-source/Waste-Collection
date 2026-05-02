package com.example.demo.controller;

import com.example.demo.dto.AuthDto;
import com.example.demo.services.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin
public class AuthController {

    @Autowired private AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthDto.JwtResponse> register(@Valid @RequestBody AuthDto.RegisterRequest req) {
        return ResponseEntity.ok(authService.registerUser(req));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthDto.JwtResponse> login(@Valid @RequestBody AuthDto.LoginRequest req) {
        return ResponseEntity.ok(authService.loginUser(req));
    }

    @PostMapping("/collector/register")
    public ResponseEntity<AuthDto.JwtResponse> collectorRegister(
            @Valid @RequestBody AuthDto.CollectorRegisterRequest req) {
        return ResponseEntity.ok(authService.registerCollector(req));
    }
}

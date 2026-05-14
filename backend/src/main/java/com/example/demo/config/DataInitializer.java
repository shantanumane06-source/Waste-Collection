package com.example.demo.config;

import com.example.demo.entity.UserEntity;
import com.example.demo.repository.UserRepo;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initDatabase(UserRepo userRepo, PasswordEncoder passwordEncoder) {
        return args -> {
            if (!userRepo.existsByEmail("admin@ecocollect.com")) {
                UserEntity admin = new UserEntity();
                admin.setName("Admin User");
                admin.setEmail("admin@ecocollect.com");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRole(UserEntity.Role.ADMIN);
                userRepo.save(admin);
                System.out.println("Default Admin user created: admin@ecocollect.com / admin123");
            } else {
                System.out.println("Admin user already exists.");
            }
        };
    }
}

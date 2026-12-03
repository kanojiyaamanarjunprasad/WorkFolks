
package com.aman.employeemanagementsystem.config;

import com.aman.employeemanagementsystem.entity.AppUser;
import com.aman.employeemanagementsystem.repository.AppUserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminPasswordReset implements ApplicationRunner {

    private final AppUserRepository repository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.reset-password:}")
    private String newPassword;

    public AdminPasswordReset(
            AppUserRepository repository,
            PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {

        if (newPassword == null || newPassword.isBlank()) {
            return;
        }

        if (newPassword.length() < 12) {
            throw new IllegalStateException(
                "Password must contain at least 12 characters."
            );
        }

        var admins = repository.findByRoleIgnoreCase("ADMIN");

        if (admins.isEmpty()) {
            throw new IllegalStateException("Admin account not found.");
        }

        AppUser admin = admins.get(0);
        admin.setPasswordHash(passwordEncoder.encode(newPassword));
        repository.save(admin);

        System.out.println("Admin password reset successfully.");
    }
}

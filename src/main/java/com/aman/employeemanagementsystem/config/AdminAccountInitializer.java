
package com.aman.employeemanagementsystem.config;

import com.aman.employeemanagementsystem.entity.AppUser;
import com.aman.employeemanagementsystem.repository.AppUserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminAccountInitializer implements ApplicationRunner {

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.username:}")
    private String adminUsername;

    @Value("${app.admin.password:}")
    private String adminPassword;

    public AdminAccountInitializer(
            AppUserRepository appUserRepository,
            PasswordEncoder passwordEncoder) {

        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {

        // Do not create another admin if one already exists
        if (!appUserRepository.findByRoleIgnoreCase("ADMIN").isEmpty()) {
            System.out.println("Admin account already exists.");
            return;
        }

        if (adminUsername == null || adminUsername.isBlank()
                || adminPassword == null || adminPassword.isBlank()) {

            System.out.println(
                "Admin account not created. Set EMS_ADMIN_USERNAME and EMS_ADMIN_PASSWORD."
            );
            return;
        }

        if (adminPassword.length() < 12) {
            throw new IllegalStateException(
                "Admin password must contain at least 12 characters."
            );
        }

        if (appUserRepository.existsByUsername(adminUsername)) {
            throw new IllegalStateException(
                "The configured admin username already exists with another role."
            );
        }

        AppUser admin = new AppUser(
                "System Administrator",
                adminUsername,
                passwordEncoder.encode(adminPassword),
                "ADMIN"
        );

        appUserRepository.save(admin);

        System.out.println("Initial admin account created successfully.");
    }
}

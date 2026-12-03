
package com.aman.employeemanagementsystem.service;

import com.aman.employeemanagementsystem.entity.LoginActivity;
import com.aman.employeemanagementsystem.repository.LoginActivityRepository;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LoginActivityService {

    private final LoginActivityRepository loginActivityRepository;

    public LoginActivityService(
            LoginActivityRepository loginActivityRepository) {

        this.loginActivityRepository = loginActivityRepository;
    }

    @Transactional
    public void recordActivity(
            String fullName,
            String username,
            String role,
            String activityType,
            String status,
            HttpServletRequest request) {

        LoginActivity activity = new LoginActivity();

        activity.setFullName(fullName);
        activity.setUsername(username);
        activity.setRole(role);
        activity.setActivityType(activityType);
        activity.setStatus(status);
        activity.setIpAddress(getClientIpAddress(request));

        loginActivityRepository.save(activity);
    }

    private String getClientIpAddress(HttpServletRequest request) {

        if (request == null) {
            return "Unknown";
        }

        String ipAddress = request.getRemoteAddr();

        if (ipAddress == null || ipAddress.isBlank()) {
            return "Unknown";
        }

        return ipAddress;
    }
}

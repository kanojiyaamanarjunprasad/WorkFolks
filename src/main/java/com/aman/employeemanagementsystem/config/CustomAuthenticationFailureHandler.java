
package com.aman.employeemanagementsystem.config;

import com.aman.employeemanagementsystem.repository.AppUserRepository;
import com.aman.employeemanagementsystem.service.LoginActivityService;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class CustomAuthenticationFailureHandler
        implements AuthenticationFailureHandler {

    private final LoginActivityService loginActivityService;
    private final AppUserRepository appUserRepository;

    public CustomAuthenticationFailureHandler(
            LoginActivityService loginActivityService,
            AppUserRepository appUserRepository) {

        this.loginActivityService = loginActivityService;
        this.appUserRepository = appUserRepository;
    }

    @Override
    public void onAuthenticationFailure(
            HttpServletRequest request,
            HttpServletResponse response,
            AuthenticationException exception)
            throws IOException, ServletException {

        String username = request.getParameter("username");

        if (username == null || username.isBlank()) {
            username = "Unknown";
        } else {
            username = username.trim();
        }

        String fullName = appUserRepository
                .findByUsername(username)
                .map(user -> user.getFullName())
                .orElse(username);

        String role = appUserRepository
                .findByUsername(username)
                .map(user -> user.getRole())
                .orElse("UNKNOWN");

        loginActivityService.recordActivity(
                fullName,
                username,
                role,
                "LOGIN",
                "FAILED",
                request
        );

        response.sendRedirect(
                request.getContextPath() + "/login?error"
        );
    }
}

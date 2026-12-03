
package com.aman.employeemanagementsystem.config;

import com.aman.employeemanagementsystem.entity.AppUser;
import com.aman.employeemanagementsystem.repository.AppUserRepository;
import com.aman.employeemanagementsystem.service.LoginActivityService;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class CustomAuthenticationSuccessHandler
        implements AuthenticationSuccessHandler {

    private final LoginActivityService loginActivityService;
    private final AppUserRepository appUserRepository;

    public CustomAuthenticationSuccessHandler(
            LoginActivityService loginActivityService,
            AppUserRepository appUserRepository) {

        this.loginActivityService = loginActivityService;
        this.appUserRepository = appUserRepository;
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication)
            throws IOException, ServletException {

        String username = authentication.getName();

        AppUser user = appUserRepository
                .findByUsername(username)
                .orElse(null);

        String fullName = user != null
                ? user.getFullName()
                : username;

        String role = authentication.getAuthorities().stream()
                .map(authority -> authority.getAuthority())
                .filter(authority -> authority.startsWith("ROLE_"))
                .map(authority -> authority.substring(5))
                .findFirst()
                .orElse("UNKNOWN");

        // Record successful login
        loginActivityService.recordActivity(
                fullName,
                username,
                role,
                "LOGIN",
                "SUCCESS",
                request
        );

        String redirectUrl;

        if (authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {

            redirectUrl = "/admin.html";

        } else if (authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_MANAGER"))) {

            redirectUrl = "/manager.html";

        } else if (authentication.getAuthorities().stream()
                .anyMatch(a ->
                        a.getAuthority().equals("ROLE_EMPLOYEE")
                        || a.getAuthority().equals("ROLE_DEVELOPER"))) {

            redirectUrl = "/developer.html";

        } else {

            response.sendError(
                    HttpServletResponse.SC_FORBIDDEN,
                    "You do not have an assigned dashboard role."
            );

            return;
        }

        response.sendRedirect(redirectUrl);
    }
}

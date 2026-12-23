package com.aman.employeemanagementsystem.config;

import com.aman.employeemanagementsystem.entity.AppUser;
import com.aman.employeemanagementsystem.repository.AppUserRepository;
import com.aman.employeemanagementsystem.service.CustomUserDetailsService;
import com.aman.employeemanagementsystem.service.LoginActivityService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfFilter;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;

import org.springframework.web.filter.OncePerRequestFilter;

@Configuration
public class SecurityConfig {

    private final CustomUserDetailsService userDetailsService;
    private final PasswordEncoder passwordEncoder;
    private final CustomAuthenticationSuccessHandler successHandler;
    private final CustomAuthenticationFailureHandler failureHandler;
    private final LoginActivityService loginActivityService;
    private final AppUserRepository appUserRepository;

    public SecurityConfig(
            CustomUserDetailsService userDetailsService,
            PasswordEncoder passwordEncoder,
            CustomAuthenticationSuccessHandler successHandler,
            CustomAuthenticationFailureHandler failureHandler,
            LoginActivityService loginActivityService,
            AppUserRepository appUserRepository) {

        this.userDetailsService = userDetailsService;
        this.passwordEncoder = passwordEncoder;
        this.successHandler = successHandler;
        this.failureHandler = failureHandler;
        this.loginActivityService = loginActivityService;
        this.appUserRepository = appUserRepository;
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(userDetailsService);

        provider.setPasswordEncoder(passwordEncoder);

        return provider;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        CookieCsrfTokenRepository csrfTokenRepository =
                CookieCsrfTokenRepository.withHttpOnlyFalse();

        http
            .authenticationProvider(authenticationProvider())

            // CSRF PROTECTION
            .csrf(csrf -> csrf
                .csrfTokenRepository(csrfTokenRepository)
                .csrfTokenRequestHandler(
                    new CsrfTokenRequestAttributeHandler()
                )
                .ignoringRequestMatchers("/api/visitors/track")
            )

            .addFilterAfter(new CsrfCookieFilter(), CsrfFilter.class)

            // AUTHORIZATION
            .authorizeHttpRequests(auth -> auth

                // PUBLIC PAGES AND STATIC RESOURCES
                .requestMatchers(
                    "/",
                    "/index.html",
                    "/login",
                    "/health",
                    "/health/**",
                    "/css/**",
                    "/js/**",
                    "/images/**",
                    "/favicon.ico",
                    "/error"
                ).permitAll()

                // PUBLIC EMPLOYEE STATISTICS
                .requestMatchers("/api/public/**").permitAll()

                // PUBLIC VISITOR ANALYTICS
                .requestMatchers(
                    "/api/visitors/track",
                    "/api/visitors/total",
                    "/api/visitors/today",
                    "/api/visitors/recent",
                    "/api/visitors/statistics"
                ).permitAll()

                // PUBLIC EMPLOYEE COUNT APIs
                .requestMatchers(
                    "/api/employees/count",
                    "/api/employees/count/developers",
                    "/api/employees/count/managers"
                ).permitAll()

                // ADMIN ACCOUNT APIs
                .requestMatchers("/api/admin/**")
                    .hasRole("ADMIN")

                // ADMIN DASHBOARD
                .requestMatchers(
                    "/admin/**",
                    "/admin.html"
                ).hasRole("ADMIN")

                // MANAGER DASHBOARD
                .requestMatchers(
                    "/manager/**",
                    "/manager.html"
                ).hasRole("MANAGER")

                // EMPLOYEE DASHBOARD
                .requestMatchers(
                    "/developer/**",
                    "/developer.html"
                ).hasAnyRole("EMPLOYEE", "DEVELOPER")

                // EMPLOYEE DASHBOARD APIs
                .requestMatchers("/api/developer/**")
                    .hasAnyRole("EMPLOYEE", "DEVELOPER")

                // ADD EMPLOYEE
                .requestMatchers(HttpMethod.POST, "/api/employees")
                    .hasAnyRole("ADMIN", "MANAGER")

                // UPDATE EMPLOYEE
                .requestMatchers(HttpMethod.PUT, "/api/employees/**")
                    .hasAnyRole("ADMIN", "MANAGER")

                // DELETE EMPLOYEE
                .requestMatchers(HttpMethod.DELETE, "/api/employees/**")
                    .hasAnyRole("ADMIN", "MANAGER")

                // GENERAL EMPLOYEE RECORDS
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/employees",
                    "/api/employees/**"
                ).hasAnyRole("ADMIN", "MANAGER")

                // ALL OTHER REQUESTS
                .anyRequest().authenticated()
            )

            // LOGIN
            .formLogin(form -> form
                .loginPage("/login")
                .loginProcessingUrl("/login")
                .usernameParameter("username")
                .passwordParameter("password")
                .successHandler(successHandler)
                .failureHandler(failureHandler)
                .permitAll()
            )

            // LOGOUT
            .logout(logout -> logout
                .logoutUrl("/logout")

                .addLogoutHandler((request, response, authentication) -> {

                    if (authentication != null) {

                        String username = authentication.getName();

                        AppUser user = appUserRepository
                                .findByUsername(username)
                                .orElse(null);

                        String fullName = user != null
                                ? user.getFullName()
                                : username;

                        String role = authentication.getAuthorities()
                                .stream()
                                .map(authority -> authority.getAuthority())
                                .filter(authority -> authority.startsWith("ROLE_"))
                                .map(authority -> authority.substring(5))
                                .findFirst()
                                .orElse("UNKNOWN");

                        loginActivityService.recordActivity(
                                fullName,
                                username,
                                role,
                                "LOGOUT",
                                "SUCCESS",
                                request
                        );
                    }
                })

                .logoutSuccessUrl("/")
                .invalidateHttpSession(true)
                .clearAuthentication(true)
                .deleteCookies("JSESSIONID")
                .permitAll()
            );

        return http.build();
    }

    // CSRF COOKIE FILTER
    private static final class CsrfCookieFilter
            extends OncePerRequestFilter {

        @Override
        protected void doFilterInternal(
                HttpServletRequest request,
                HttpServletResponse response,
                FilterChain filterChain)
                throws ServletException, IOException {

            CsrfToken csrfToken = (CsrfToken) request.getAttribute(
                    CsrfToken.class.getName()
            );

            if (csrfToken != null) {
                csrfToken.getToken();
            }

            filterChain.doFilter(request, response);
        }
    }
}

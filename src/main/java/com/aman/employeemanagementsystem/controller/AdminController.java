
package com.aman.employeemanagementsystem.controller;

import com.aman.employeemanagementsystem.entity.AppUser;
import com.aman.employeemanagementsystem.entity.Employee;
import com.aman.employeemanagementsystem.repository.AppUserRepository;
import com.aman.employeemanagementsystem.repository.EmployeeRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/admin")
@Transactional
public class AdminController {

    private final AppUserRepository appUserRepository;
    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminController(
            AppUserRepository appUserRepository,
            EmployeeRepository employeeRepository,
            PasswordEncoder passwordEncoder) {

        this.appUserRepository = appUserRepository;
        this.employeeRepository = employeeRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // --------------------------------------------------
    // ADMIN STATISTICS
    // --------------------------------------------------

    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Long>> getStatistics() {

        List<AppUser> users = appUserRepository.findAll();

        long totalUsers = users.size();
        long activeUsers = 0;
        long managers = 0;
        long developers = 0;
        long employeeUsers = 0;

        for (AppUser user : users) {

            if (user.isActive()) {
                activeUsers++;
            }

            if ("MANAGER".equalsIgnoreCase(user.getRole())) {
                managers++;
            }

            if ("DEVELOPER".equalsIgnoreCase(user.getRole())) {
                developers++;
            }

            if ("EMPLOYEE".equalsIgnoreCase(user.getRole())) {
                employeeUsers++;
            }
        }

        Map<String, Long> statistics = new LinkedHashMap<>();

        statistics.put("totalUsers", totalUsers);
        statistics.put("activeUsers", activeUsers);
        statistics.put("managerUsers", managers);
        statistics.put("developerUsers", developers);
        statistics.put("employeeUsers", employeeUsers);

        return ResponseEntity.ok(statistics);
    }

    // --------------------------------------------------
    // GET ALL LOGIN ACCOUNTS
    // --------------------------------------------------

    @GetMapping("/users")
    public ResponseEntity<List<Map<String, Object>>> getUsers() {

        List<Map<String, Object>> result = new ArrayList<>();

        for (AppUser user : appUserRepository.findAll()) {
            result.add(toSafeUserResponse(user));
        }

        return ResponseEntity.ok(result);
    }

    // --------------------------------------------------
    // GET ALL AVAILABLE EMPLOYEES
    // Any designation is allowed.
    // --------------------------------------------------

    @GetMapping("/available-employees")
    public ResponseEntity<List<Map<String, Object>>> getAvailableEmployees() {

        Set<Integer> linkedEmployeeIds = new HashSet<>();

        for (AppUser user : appUserRepository.findAll()) {

            if (user.getEmployee() != null) {
                linkedEmployeeIds.add(user.getEmployee().getId());
            }
        }

        List<Map<String, Object>> availableEmployees = new ArrayList<>();

        for (Employee employee : employeeRepository.findAll()) {

            boolean isAlreadyLinked =
                    linkedEmployeeIds.contains(employee.getId());

            if (!isAlreadyLinked) {

                Map<String, Object> employeeData = new LinkedHashMap<>();

                employeeData.put("id", employee.getId());
                employeeData.put("name", employee.getName());
                employeeData.put("role", employee.getRole());

                availableEmployees.add(employeeData);
            }
        }

        return ResponseEntity.ok(availableEmployees);
    }

    // Old endpoint retained for compatibility.
    // It now returns all available employees.

    @GetMapping("/available-developers")
    public ResponseEntity<List<Map<String, Object>>> getAvailableDevelopers() {
        return getAvailableEmployees();
    }

    // --------------------------------------------------
    // CREATE MANAGER OR EMPLOYEE LOGIN ACCOUNT
    // --------------------------------------------------

    @PostMapping("/users")
    public ResponseEntity<Map<String, Object>> createUser(
            @RequestBody CreateUserRequest request) {

        if (request == null
                || isBlank(request.fullName())
                || isBlank(request.username())
                || isBlank(request.password())
                || isBlank(request.role())) {

            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    "Please fill in all required fields.");
        }

        String fullName = request.fullName().trim();
        String username = request.username().trim();
        String role = request.role().trim().toUpperCase();

        if (fullName.length() > 100 || username.length() > 50) {
            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    "Name or username is too long.");
        }

        if (request.password().length() < 10) {
            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    "Password must contain at least 10 characters.");
        }

        if (!role.equals("MANAGER")
                && !role.equals("EMPLOYEE")
                && !role.equals("DEVELOPER")) {

            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    "Account type must be Manager or Employee.");
        }

        if (appUserRepository.existsByUsername(username)) {
            return errorResponse(
                    HttpStatus.CONFLICT,
                    "This username is already registered.");
        }

        Employee linkedEmployee = null;

        if (role.equals("EMPLOYEE") || role.equals("DEVELOPER")) {

            if (request.employeeId() == null) {
                return errorResponse(
                        HttpStatus.BAD_REQUEST,
                        "Please select an existing employee record.");
            }

            linkedEmployee = employeeRepository
                    .findById(request.employeeId())
                    .orElse(null);

            if (linkedEmployee == null) {
                return errorResponse(
                        HttpStatus.NOT_FOUND,
                        "Employee record not found.");
            }

            // Legacy Developer accounts must remain linked
            // to employees with Developer designation.
            if (role.equals("DEVELOPER")
                    && !"Developer".equalsIgnoreCase(linkedEmployee.getRole())) {

                return errorResponse(
                        HttpStatus.BAD_REQUEST,
                        "A legacy Developer account must be linked to a Developer employee.");
            }

            if (isEmployeeLinkedToAnotherAccount(
                    linkedEmployee.getId(), null)) {

                return errorResponse(
                        HttpStatus.CONFLICT,
                        "This employee already has a login account.");
            }
        }

        AppUser newUser = new AppUser(
                fullName,
                username,
                passwordEncoder.encode(request.password()),
                role
        );

        if (linkedEmployee != null) {
            newUser.setEmployee(linkedEmployee);
        }

        AppUser savedUser = appUserRepository.save(newUser);

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("message", "Account created successfully.");
        response.put("user", toSafeUserResponse(savedUser));

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // --------------------------------------------------
    // UPDATE LOGIN ACCOUNT DETAILS
    // --------------------------------------------------

    @PutMapping("/users/{id}")
    public ResponseEntity<Map<String, Object>> updateUser(
            @PathVariable Long id,
            @RequestBody UpdateUserRequest request) {

        if (request == null
                || isBlank(request.fullName())
                || isBlank(request.username())
                || isBlank(request.role())) {

            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    "Name, username and account type are required.");
        }

        AppUser user = appUserRepository.findById(id).orElse(null);

        if (user == null) {
            return errorResponse(
                    HttpStatus.NOT_FOUND,
                    "Login account not found.");
        }

        if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            return errorResponse(
                    HttpStatus.FORBIDDEN,
                    "Administrator accounts cannot be modified here.");
        }

        String fullName = request.fullName().trim();
        String username = request.username().trim();
        String role = request.role().trim().toUpperCase();

        if (fullName.length() > 100 || username.length() > 50) {
            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    "Name or username is too long.");
        }

        if (!role.equals("MANAGER")
                && !role.equals("EMPLOYEE")
                && !role.equals("DEVELOPER")) {

            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    "Account type must be Manager or Employee.");
        }

        AppUser existingUsernameUser =
                appUserRepository.findByUsername(username).orElse(null);

        if (existingUsernameUser != null
                && !existingUsernameUser.getId().equals(id)) {

            return errorResponse(
                    HttpStatus.CONFLICT,
                    "This username is already used by another account.");
        }

        if (role.equals("EMPLOYEE") || role.equals("DEVELOPER")) {

            Integer employeeId = request.employeeId();

            // Keep the current employee link if no new ID is supplied.
            if (employeeId == null && user.getEmployee() != null) {
                employeeId = user.getEmployee().getId();
            }

            if (employeeId == null) {
                return errorResponse(
                        HttpStatus.BAD_REQUEST,
                        "Select an existing employee record.");
            }

            Employee employee = employeeRepository
                    .findById(employeeId)
                    .orElse(null);

            if (employee == null) {
                return errorResponse(
                        HttpStatus.NOT_FOUND,
                        "Selected employee record not found.");
            }

            if (role.equals("DEVELOPER")
                    && !"Developer".equalsIgnoreCase(employee.getRole())) {

                return errorResponse(
                        HttpStatus.BAD_REQUEST,
                        "A legacy Developer account must be linked to a Developer employee.");
            }

            if (isEmployeeLinkedToAnotherAccount(employeeId, id)) {
                return errorResponse(
                        HttpStatus.CONFLICT,
                        "This employee is already linked to another login account.");
            }

            user.setEmployee(employee);

        } else {

            // Manager accounts do not have an employee link.
            user.setEmployee(null);
        }

        user.setFullName(fullName);
        user.setUsername(username);
        user.setRole(role);

        AppUser savedUser = appUserRepository.save(user);

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("message", "Login account updated successfully.");
        response.put("user", toSafeUserResponse(savedUser));

        return ResponseEntity.ok(response);
    }

    // --------------------------------------------------
    // CHANGE LOGIN PASSWORD
    // --------------------------------------------------

    @PutMapping("/users/{id}/password")
    public ResponseEntity<Map<String, Object>> changePassword(
            @PathVariable Long id,
            @RequestBody ChangePasswordRequest request) {

        if (request == null || isBlank(request.password())) {
            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    "Please enter a new password.");
        }

        if (request.password().length() < 10) {
            return errorResponse(
                    HttpStatus.BAD_REQUEST,
                    "Password must contain at least 10 characters.");
        }

        AppUser user = appUserRepository.findById(id).orElse(null);

        if (user == null) {
            return errorResponse(
                    HttpStatus.NOT_FOUND,
                    "Login account not found.");
        }

        if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            return errorResponse(
                    HttpStatus.FORBIDDEN,
                    "Administrator passwords cannot be changed through this feature.");
        }

        user.setPasswordHash(
                passwordEncoder.encode(request.password())
        );

        appUserRepository.save(user);

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("message", "Password changed successfully.");

        return ResponseEntity.ok(response);
    }

    // --------------------------------------------------
    // DELETE LOGIN ACCOUNT
    // Employee record is NOT deleted.
    // --------------------------------------------------

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Map<String, Object>> deleteUser(
            @PathVariable Long id,
            Authentication authentication) {

        AppUser user = appUserRepository.findById(id).orElse(null);

        if (user == null) {
            return errorResponse(
                    HttpStatus.NOT_FOUND,
                    "Login account not found.");
        }

        if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            return errorResponse(
                    HttpStatus.FORBIDDEN,
                    "Administrator accounts cannot be deleted.");
        }

        if (authentication != null
                && user.getUsername().equalsIgnoreCase(
                        authentication.getName())) {

            return errorResponse(
                    HttpStatus.FORBIDDEN,
                    "You cannot delete your own login account.");
        }

        if ("MANAGER".equalsIgnoreCase(user.getRole())
                && employeeRepository.countByManager_Id(user.getId()) > 0) {

            return errorResponse(
                    HttpStatus.CONFLICT,
                    "This Manager still has assigned employees. Reassign those employees before deleting the account.");
        }

        appUserRepository.delete(user);

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("message", "Login account deleted successfully.");

        return ResponseEntity.ok(response);
    }

    // --------------------------------------------------
    // CHECK WHETHER AN EMPLOYEE IS ALREADY LINKED
    // --------------------------------------------------

    private boolean isEmployeeLinkedToAnotherAccount(
            int employeeId,
            Long excludedUserId) {

        for (AppUser existingUser : appUserRepository.findAll()) {

            if (existingUser.getEmployee() == null) {
                continue;
            }

            if (excludedUserId != null
                    && existingUser.getId().equals(excludedUserId)) {
                continue;
            }

            if (existingUser.getEmployee().getId() == employeeId) {
                return true;
            }
        }

        return false;
    }

    // --------------------------------------------------
    // REQUEST RECORDS
    // --------------------------------------------------

    public record CreateUserRequest(
            String fullName,
            String username,
            String password,
            String role,
            Integer employeeId
    ) {}

    public record UpdateUserRequest(
            String fullName,
            String username,
            String role,
            Integer employeeId
    ) {}

    public record ChangePasswordRequest(
            String password
    ) {}

    // --------------------------------------------------
    // SAFE USER RESPONSE
    // Never return password or password hash.
    // --------------------------------------------------

    private Map<String, Object> toSafeUserResponse(AppUser user) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("id", user.getId());
        response.put("fullName", user.getFullName());
        response.put("username", user.getUsername());
        response.put("role", user.getRole());
        response.put("active", user.isActive());
        response.put("createdAt", user.getCreatedAt());

        if (user.getEmployee() != null) {

            response.put("employeeId", user.getEmployee().getId());
            response.put("employeeName", user.getEmployee().getName());

            // Actual designation, such as HR, Tester or Data Analyst.
            response.put("employeeRole", user.getEmployee().getRole());
        }

        return response;
    }

    // --------------------------------------------------
    // COMMON VALIDATION
    // --------------------------------------------------

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    // --------------------------------------------------
    // ERROR RESPONSE
    // --------------------------------------------------

    private ResponseEntity<Map<String, Object>> errorResponse(
            HttpStatus status,
            String message) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("message", message);

        return ResponseEntity
                .status(status)
                .body(response);
    }
}

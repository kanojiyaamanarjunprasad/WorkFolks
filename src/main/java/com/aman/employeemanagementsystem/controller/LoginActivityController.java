
package com.aman.employeemanagementsystem.controller;

import com.aman.employeemanagementsystem.entity.LoginActivity;
import com.aman.employeemanagementsystem.repository.LoginActivityRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/login-activity")
public class LoginActivityController {

    private final LoginActivityRepository loginActivityRepository;

    public LoginActivityController(
            LoginActivityRepository loginActivityRepository) {

        this.loginActivityRepository = loginActivityRepository;
    }

    // --------------------------------------------------
    // GET LATEST 100 LOGIN ACTIVITIES
    // --------------------------------------------------

    @GetMapping
    public ResponseEntity<List<LoginActivity>> getLoginActivities() {

        List<LoginActivity> activities =
                loginActivityRepository.findTop100ByOrderByActivityTimeDesc();

        return ResponseEntity.ok(activities);
    }
}

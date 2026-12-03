
package com.aman.employeemanagementsystem.controller;

import com.aman.employeemanagementsystem.repository.EmployeeRepository;
import com.aman.employeemanagementsystem.repository.AppUserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/public")
public class PublicStatisticsController {

    private final EmployeeRepository employeeRepository;
    private final AppUserRepository appUserRepository;

    public PublicStatisticsController(
            EmployeeRepository employeeRepository,
            AppUserRepository appUserRepository) {

        this.employeeRepository = employeeRepository;
        this.appUserRepository = appUserRepository;
    }

    // Get public organization statistics
    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Long>> getEmployeeStatistics() {

        // Count all employee records
        long totalEmployees = employeeRepository.count();

        // Count Developer employees
        long totalDevelopers =
                employeeRepository.countByRoleIgnoreCase("Developer");

        // Count Manager login accounts
        long totalManagers =
                appUserRepository.countByRoleIgnoreCase("MANAGER");

        Map<String, Long> statistics = Map.of(
                "totalEmployees", totalEmployees,
                "totalDevelopers", totalDevelopers,
                "totalManagers", totalManagers
        );

        return ResponseEntity.ok(statistics);
    }
}

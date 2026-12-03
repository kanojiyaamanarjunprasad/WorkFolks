
package com.aman.employeemanagementsystem.controller;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.aman.employeemanagementsystem.entity.AppUser;
import com.aman.employeemanagementsystem.entity.Employee;
import com.aman.employeemanagementsystem.repository.AppUserRepository;
import com.aman.employeemanagementsystem.repository.EmployeeRepository;

@RestController
@RequestMapping("/api/developer")
public class DeveloperTeamController {

    private final EmployeeRepository employeeRepository;
    private final AppUserRepository appUserRepository;

    public DeveloperTeamController(
            EmployeeRepository employeeRepository,
            AppUserRepository appUserRepository) {

        this.employeeRepository = employeeRepository;
        this.appUserRepository = appUserRepository;
    }

    @GetMapping("/team")
    @Transactional(readOnly = true)
    public Map<String, Object> getDeveloperTeam() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in."
            );
        }

        String username = authentication.getName();

        AppUser employeeUser = appUserRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Employee account not found."
                ));

        // Accept new EMPLOYEE accounts and older DEVELOPER accounts.
        String accountRole = employeeUser.getRole();

        if (!"EMPLOYEE".equalsIgnoreCase(accountRole)
                && !"DEVELOPER".equalsIgnoreCase(accountRole)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only Employee accounts can access this team."
            );
        }

        Employee currentEmployee = employeeUser.getEmployee();

        if (currentEmployee == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Your employee record is not linked to your account."
            );
        }

        if (currentEmployee.getManager() == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Your employee record is not linked to a manager."
            );
        }

        String designation = currentEmployee.getRole();

        if (designation == null || designation.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Your employee designation is not available."
            );
        }

        Long managerId = currentEmployee.getManager().getId();

        List<Employee> employees =
                employeeRepository.findAllByManager_Id(managerId);

        List<Map<String, Object>> teamMembers = new ArrayList<>();

        double totalSalary = 0;
        int employeeCount = 0;

        // Show employees having the same designation
        // and the same manager as the logged-in employee.
        for (Employee employee : employees) {

            if (employee.getRole() != null
                    && designation.equalsIgnoreCase(employee.getRole())) {

                Map<String, Object> member = new LinkedHashMap<>();

                member.put("id", employee.getId());
                member.put("name", employee.getName());
                member.put("role", employee.getRole());

                // Individual salary is not exposed.
                teamMembers.add(member);

                totalSalary += employee.getSalary();
                employeeCount++;
            }
        }

        double teamAverageSalary = employeeCount > 0
                ? totalSalary / employeeCount
                : 0;

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("teamMembers", teamMembers);
        response.put("teamAverageSalary", teamAverageSalary);

        return response;
    }
}

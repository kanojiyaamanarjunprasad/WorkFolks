
package com.aman.employeemanagementsystem.controller;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.aman.employeemanagementsystem.dto.EmployeeRequest;
import com.aman.employeemanagementsystem.entity.AppUser;
import com.aman.employeemanagementsystem.entity.Employee;
import com.aman.employeemanagementsystem.repository.AppUserRepository;
import com.aman.employeemanagementsystem.service.EmployeeService;

@RestController
public class EmployeeController {

    private final EmployeeService employeeService;
    private final AppUserRepository appUserRepository;

    public EmployeeController(
            EmployeeService employeeService,
            AppUserRepository appUserRepository) {

        this.employeeService = employeeService;
        this.appUserRepository = appUserRepository;
    }

    // ==================================================
    // AUTHENTICATION AND ROLE CHECKS
    // ==================================================

    private AppUser getCurrentUser(UserDetails userDetails) {

        if (userDetails == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in first."
            );
        }

        return appUserRepository
                .findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User account not found."
                ));
    }

    private AppUser getCurrentManager(UserDetails userDetails) {

        AppUser user = getCurrentUser(userDetails);

        if (!"MANAGER".equalsIgnoreCase(user.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only Managers can perform this operation."
            );
        }

        return user;
    }

    private AppUser getCurrentAdmin(UserDetails userDetails) {

        AppUser user = getCurrentUser(userDetails);

        if (!"ADMIN".equalsIgnoreCase(user.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only Admin can perform this operation."
            );
        }

        return user;
    }

    private AppUser getManagerById(Long managerId) {

        AppUser manager = appUserRepository.findById(managerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Manager account not found."
                ));

        if (!"MANAGER".equalsIgnoreCase(manager.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected account is not a Manager."
            );
        }

        return manager;
    }

    // ==================================================
    // ADMIN EMPLOYEE RESPONSE
    // ==================================================

    private Map<String, Object> toAdminEmployeeResponse(Employee employee) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("id", employee.getId());
        response.put("name", employee.getName());
        response.put("salary", employee.getSalary());
        response.put("role", employee.getRole());
        response.put("extraInfo", employee.getExtraInfo());

        if (employee.getManager() != null) {
            response.put("managerId", employee.getManager().getId());
            response.put("managerName", employee.getManager().getFullName());
        } else {
            response.put("managerId", null);
            response.put("managerName", "Unassigned");
        }

        return response;
    }

    // ==================================================
    // MANAGER APIs
    // ==================================================

    @PostMapping("/api/employees")
    public Employee addEmployee(
            @RequestBody EmployeeRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        AppUser manager = getCurrentManager(userDetails);

        return employeeService.addEmployee(
                request.toEmployee(),
                manager
        );
    }

    @GetMapping("/api/employees")
    public List<Employee> viewAllEmployees(
            @AuthenticationPrincipal UserDetails userDetails) {

        AppUser manager = getCurrentManager(userDetails);

        return employeeService.viewAllEmployees(manager.getId());
    }

    @GetMapping("/api/employees/{id}")
    public Employee viewEmployeeById(
            @PathVariable int id,
            @AuthenticationPrincipal UserDetails userDetails) {

        AppUser manager = getCurrentManager(userDetails);

        return employeeService.viewEmployeeById(
                id,
                manager.getId()
        );
    }

    @PutMapping("/api/employees/{id}")
    public Employee updateEmployee(
            @PathVariable int id,
            @RequestBody EmployeeRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        AppUser manager = getCurrentManager(userDetails);

        return employeeService.updateEmployee(
                id,
                request.toEmployee(),
                manager.getId()
        );
    }

    @DeleteMapping("/api/employees/{id}")
    public Map<String, String> deleteEmployee(
            @PathVariable int id,
            @AuthenticationPrincipal UserDetails userDetails) {

        AppUser manager = getCurrentManager(userDetails);

        employeeService.deleteEmployee(id, manager.getId());

        Map<String, String> response = new LinkedHashMap<>();

        response.put(
                "message",
                "Employee with ID " + id + " deleted successfully."
        );

        return response;
    }

    @GetMapping("/api/employees/sort-by-salary")
    public List<Employee> sortEmployeesBySalary(
            @AuthenticationPrincipal UserDetails userDetails) {

        AppUser manager = getCurrentManager(userDetails);

        return employeeService.sortEmployeesBySalary(manager.getId());
    }

    @GetMapping("/api/employees/count")
    public long countEmployees(
            @AuthenticationPrincipal UserDetails userDetails) {

        AppUser manager = getCurrentManager(userDetails);

        return employeeService.countEmployees(manager.getId());
    }

    @GetMapping("/api/employees/count/developers")
    public long countDevelopers(
            @AuthenticationPrincipal UserDetails userDetails) {

        AppUser manager = getCurrentManager(userDetails);

        return employeeService.countDevelopers(manager.getId());
    }

    @GetMapping("/api/employees/count/managers")
    public long countManagers(
            @AuthenticationPrincipal UserDetails userDetails) {

        AppUser manager = getCurrentManager(userDetails);

        return employeeService.countManagers(manager.getId());
    }

    @GetMapping("/api/employees/highest-paid")
    public Employee highestPaidEmployee(
            @AuthenticationPrincipal UserDetails userDetails) {

        AppUser manager = getCurrentManager(userDetails);

        return employeeService.highestPaidEmployee(manager.getId());
    }

    @GetMapping("/api/employees/lowest-paid")
    public Employee lowestPaidEmployee(
            @AuthenticationPrincipal UserDetails userDetails) {

        AppUser manager = getCurrentManager(userDetails);

        return employeeService.lowestPaidEmployee(manager.getId());
    }

    // ==================================================
    // EMPLOYEE / LEGACY DEVELOPER API
    // ==================================================

    @GetMapping("/api/developer/me")
    @Transactional(readOnly = true)
    public Employee getMyDeveloperProfile(
            @AuthenticationPrincipal UserDetails userDetails) {

        AppUser employeeUser = getCurrentUser(userDetails);

        String accountRole = employeeUser.getRole();

        // Allow both new EMPLOYEE accounts and old DEVELOPER accounts.
        if (!"EMPLOYEE".equalsIgnoreCase(accountRole)
                && !"DEVELOPER".equalsIgnoreCase(accountRole)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only Employee accounts can access this profile."
            );
        }

        Employee employee = employeeUser.getEmployee();

        if (employee == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "No employee record is linked to this account."
            );
        }

        return employee;
    }

    // ==================================================
    // ADMIN APIs
    // ==================================================

    @GetMapping("/api/admin/employees")
    @Transactional(readOnly = true)
    public List<Map<String, Object>> adminViewAllEmployees(
            @AuthenticationPrincipal UserDetails userDetails) {

        getCurrentAdmin(userDetails);

        List<Employee> employees =
                employeeService.viewAllEmployeesForAdmin();

        List<Map<String, Object>> result = new ArrayList<>();

        for (Employee employee : employees) {
            result.add(toAdminEmployeeResponse(employee));
        }

        return result;
    }

    @GetMapping("/api/admin/employees/{id}")
    @Transactional(readOnly = true)
    public Map<String, Object> adminViewEmployee(
            @PathVariable int id,
            @AuthenticationPrincipal UserDetails userDetails) {

        getCurrentAdmin(userDetails);

        Employee employee =
                employeeService.viewEmployeeByIdForAdmin(id);

        return toAdminEmployeeResponse(employee);
    }

    @GetMapping("/api/admin/managers")
    public List<Map<String, Object>> adminGetManagers(
            @AuthenticationPrincipal UserDetails userDetails) {

        getCurrentAdmin(userDetails);

        List<Map<String, Object>> result = new ArrayList<>();

        List<AppUser> managers =
                appUserRepository.findByRoleIgnoreCase("MANAGER");

        for (AppUser manager : managers) {

            Map<String, Object> managerData = new LinkedHashMap<>();

            managerData.put("id", manager.getId());
            managerData.put("fullName", manager.getFullName());
            managerData.put("username", manager.getUsername());

            result.add(managerData);
        }

        return result;
    }

    @PostMapping("/api/admin/employees")
    public Employee adminAddEmployee(
            @RequestBody EmployeeRequest request,
            @RequestParam Long managerId,
            @AuthenticationPrincipal UserDetails userDetails) {

        getCurrentAdmin(userDetails);

        AppUser manager = getManagerById(managerId);

        return employeeService.addEmployeeForAdmin(
                request.toEmployee(),
                manager
        );
    }

    @PutMapping("/api/admin/employees/{id}/assign")
    public Employee adminAssignEmployee(
            @PathVariable int id,
            @RequestParam Long managerId,
            @AuthenticationPrincipal UserDetails userDetails) {

        getCurrentAdmin(userDetails);

        AppUser manager = getManagerById(managerId);

        return employeeService.assignEmployeeToManager(
                id,
                manager
        );
    }

    @PutMapping("/api/admin/employees/{id}")
    public Employee adminUpdateEmployee(
            @PathVariable int id,
            @RequestBody EmployeeRequest request,
            @RequestParam Long managerId,
            @AuthenticationPrincipal UserDetails userDetails) {

        getCurrentAdmin(userDetails);

        AppUser manager = getManagerById(managerId);

        return employeeService.updateEmployeeForAdmin(
                id,
                request.toEmployee(),
                manager
        );
    }

    @DeleteMapping("/api/admin/employees/{id}")
    public Map<String, String> adminDeleteEmployee(
            @PathVariable int id,
            @AuthenticationPrincipal UserDetails userDetails) {

        getCurrentAdmin(userDetails);

        employeeService.deleteEmployeeForAdmin(id);

        Map<String, String> response = new LinkedHashMap<>();

        response.put(
                "message",
                "Employee with ID " + id + " deleted successfully."
        );

        return response;
    }
}

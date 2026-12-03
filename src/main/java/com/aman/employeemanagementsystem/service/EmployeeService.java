
package com.aman.employeemanagementsystem.service;

import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.aman.employeemanagementsystem.entity.AppUser;
import com.aman.employeemanagementsystem.entity.Employee;
import com.aman.employeemanagementsystem.repository.EmployeeRepository;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    // Constructor Injection
    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    // ==================================================
    // MANAGER OPERATIONS
    // ==================================================

    // 1. Add Employee
    // Automatically assign employee to logged-in manager.
    // Any designation is allowed: Developer, HR, Tester, etc.
    public Employee addEmployee(Employee employee, AppUser manager) {

        if (employee == null || manager == null) {
            throw new IllegalArgumentException(
                    "Employee and manager information are required."
            );
        }

        if (employeeRepository.existsById(employee.getId())) {
            throw new IllegalArgumentException(
                    "Employee with ID " + employee.getId()
                            + " already exists."
            );
        }

        employee.setManager(manager);

        return employeeRepository.save(employee);
    }

    // 2. View All Employees of a Manager
    public List<Employee> viewAllEmployees(Long managerId) {

        return employeeRepository.findAllByManager_Id(managerId);
    }

    // 3. View Employee By ID
    // Only return employee if it belongs to this manager.
    public Employee viewEmployeeById(int id, Long managerId) {

        return employeeRepository
                .findByIdAndManager_Id(id, managerId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Employee with ID " + id + " not found."
                ));
    }

    // 4. Update Employee
    @Transactional
    public Employee updateEmployee(
            int id,
            Employee updatedEmployee,
            Long managerId) {

        Employee existingEmployee = viewEmployeeById(id, managerId);

        existingEmployee.setName(updatedEmployee.getName());
        existingEmployee.setSalary(updatedEmployee.getSalary());
        existingEmployee.setRole(updatedEmployee.getRole());
        existingEmployee.setExtraInfo(updatedEmployee.getExtraInfo());

        // Manager ownership remains unchanged.
        return employeeRepository.save(existingEmployee);
    }

    // 5. Delete Employee
    public void deleteEmployee(int id, Long managerId) {

        Employee employee = viewEmployeeById(id, managerId);

        employeeRepository.delete(employee);
    }

    // 6. Sort Employees By Salary
    public List<Employee> sortEmployeesBySalary(Long managerId) {

        List<Employee> employees =
                employeeRepository.findAllByManager_Id(managerId);

        employees.sort(
                Comparator.comparingDouble(Employee::getSalary)
        );

        return employees;
    }

    // 7. Count Total Employees
    public long countEmployees(Long managerId) {

        return employeeRepository.countByManager_Id(managerId);
    }

    // 8. Count Developers
    public long countDevelopers(Long managerId) {

        return employeeRepository
                .countByManager_IdAndRoleIgnoreCase(
                        managerId, "Developer"
                );
    }

    // 9. Count Employees with Manager Designation
    public long countManagers(Long managerId) {

        return employeeRepository
                .countByManager_IdAndRoleIgnoreCase(
                        managerId, "Manager"
                );
    }

    // 10. Find Highest Paid Employee
    public Employee highestPaidEmployee(Long managerId) {

        List<Employee> employees =
                employeeRepository.findAllByManager_Id(managerId);

        return employees.stream()
                .max(Comparator.comparingDouble(Employee::getSalary))
                .orElseThrow(() -> new IllegalStateException(
                        "No employees found."
                ));
    }

    // 11. Find Lowest Paid Employee
    public Employee lowestPaidEmployee(Long managerId) {

        List<Employee> employees =
                employeeRepository.findAllByManager_Id(managerId);

        return employees.stream()
                .min(Comparator.comparingDouble(Employee::getSalary))
                .orElseThrow(() -> new IllegalStateException(
                        "No employees found."
                ));
    }

    // ==================================================
    // ADMIN OPERATIONS
    // ==================================================

    // 12. Admin: View All Employees
    // Admin can see employees belonging to every manager.
    public List<Employee> viewAllEmployeesForAdmin() {

        return employeeRepository.findAll();
    }

    // 13. Admin: View Any Employee By ID
    public Employee viewEmployeeByIdForAdmin(int id) {

        return employeeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Employee with ID " + id + " not found."
                ));
    }

    // 14. Admin: Create Employee and Assign Manager
    public Employee addEmployeeForAdmin(
            Employee employee,
            AppUser manager) {

        if (employee == null || manager == null) {
            throw new IllegalArgumentException(
                    "Employee and manager information are required."
            );
        }

        if (employeeRepository.existsById(employee.getId())) {
            throw new IllegalArgumentException(
                    "Employee with ID " + employee.getId()
                            + " already exists."
            );
        }

        if (!"MANAGER".equalsIgnoreCase(manager.getRole())) {
            throw new IllegalArgumentException(
                    "Selected account is not a Manager."
            );
        }

        employee.setManager(manager);

        return employeeRepository.save(employee);
    }

    // 15. Admin: Assign Existing Employee to Another Manager
    @Transactional
    public Employee assignEmployeeToManager(
            int employeeId,
            AppUser manager) {

        if (manager == null
                || !"MANAGER".equalsIgnoreCase(manager.getRole())) {

            throw new IllegalArgumentException(
                    "A valid Manager account must be selected."
            );
        }

        Employee employee = viewEmployeeByIdForAdmin(employeeId);

        employee.setManager(manager);

        return employeeRepository.save(employee);
    }

    // 16. Admin: Update Any Employee
    // Admin can update employee details and manager assignment.
    @Transactional
    public Employee updateEmployeeForAdmin(
            int id,
            Employee updatedEmployee,
            AppUser manager) {

        if (updatedEmployee == null || manager == null) {
            throw new IllegalArgumentException(
                    "Employee and manager information are required."
            );
        }

        if (!"MANAGER".equalsIgnoreCase(manager.getRole())) {
            throw new IllegalArgumentException(
                    "Selected account is not a Manager."
            );
        }

        Employee existingEmployee = viewEmployeeByIdForAdmin(id);

        existingEmployee.setName(updatedEmployee.getName());
        existingEmployee.setSalary(updatedEmployee.getSalary());
        existingEmployee.setRole(updatedEmployee.getRole());
        existingEmployee.setExtraInfo(updatedEmployee.getExtraInfo());

        existingEmployee.setManager(manager);

        return employeeRepository.save(existingEmployee);
    }

    // 17. Admin: Delete Any Employee
    public void deleteEmployeeForAdmin(int id) {

        Employee employee = viewEmployeeByIdForAdmin(id);

        employeeRepository.delete(employee);
    }
}


package com.aman.employeemanagementsystem.repository;

import com.aman.employeemanagementsystem.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmployeeRepository extends JpaRepository<Employee, Integer> {

    // Existing method: required by public employee statistics
    long countByRoleIgnoreCase(String role);

    // Find all employees belonging to a particular manager
    List<Employee> findAllByManager_Id(Long managerId);

    // Find an employee only if it belongs to the specified manager
    Optional<Employee> findByIdAndManager_Id(int id, Long managerId);

    // Count employees belonging to a particular manager
    long countByManager_Id(Long managerId);

    // Count employees of a particular designation for a manager
    long countByManager_IdAndRoleIgnoreCase(Long managerId, String role);
}

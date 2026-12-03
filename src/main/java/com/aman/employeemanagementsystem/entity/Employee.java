
package com.aman.employeemanagementsystem.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Id;
import jakarta.persistence.Column;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.FetchType;

@Entity
@Table(name = "employees")
public class Employee {

    @Id
    private int id;

    @Column(name = "name")
    private String name;

    @Column(name = "salary")
    private double salary;

    @Column(name = "role")
    private String role;

    @Column(name = "extra_info")
    private String extraInfo;

    // Manager who owns this employee
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "manager_id", nullable = false)
    private AppUser manager;

    // Default constructor required by JPA
    public Employee() {
    }

    // Getters
    public int getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public double getSalary() {
        return salary;
    }

    public String getRole() {
        return role;
    }

    public String getExtraInfo() {
        return extraInfo;
    }

    public AppUser getManager() {
        return manager;
    }

    // Setters with validation
    public void setId(int id) {
        if (id <= 0) {
            throw new IllegalArgumentException(
                "ID must be greater than 0."
            );
        }
        this.id = id;
    }

    public void setName(String name) {
        if (name == null || name.trim().isEmpty()
                || name.matches("\\d+")) {
            throw new IllegalArgumentException(
                "Name cannot be empty or contain only numbers."
            );
        }
        this.name = name.trim();
    }

    public void setSalary(double salary) {
        if (!Double.isFinite(salary) || salary < 0) {
            throw new IllegalArgumentException(
                "Salary must be a finite, non-negative number."
            );
        }
        this.salary = salary;
    }

    // Accept any employee designation, such as HR, Developer, Tester
    public void setRole(String role) {
        if (role == null || role.trim().isEmpty()) {
            throw new IllegalArgumentException(
                "Employee designation cannot be empty."
            );
        }
        this.role = role.trim();
    }

    // Accept general additional information
    public void setExtraInfo(String extraInfo) {
        if (extraInfo == null || extraInfo.trim().isEmpty()) {
            throw new IllegalArgumentException(
                "Additional information cannot be empty."
            );
        }
        this.extraInfo = extraInfo.trim();
    }

    // Assign the employee to a manager
    public void setManager(AppUser manager) {
        if (manager == null) {
            throw new IllegalArgumentException(
                "Employee must belong to a manager."
            );
        }
        this.manager = manager;
    }
}


package com.aman.employeemanagementsystem.dto;

import com.aman.employeemanagementsystem.entity.Employee;

public class EmployeeRequest {

    private int id;
    private String name;
    private double salary;
    private String role;
    private String extraInfo;

    // Getters and Setters

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public double getSalary() {
        return salary;
    }

    public void setSalary(double salary) {
        this.salary = salary;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getExtraInfo() {
        return extraInfo;
    }

    public void setExtraInfo(String extraInfo) {
        this.extraInfo = extraInfo;
    }


public Employee toEmployee() {

    Employee employee = new Employee();

    employee.setId(id);
    employee.setName(name);
    employee.setSalary(salary);
    employee.setRole(role);
    employee.setExtraInfo(extraInfo);

    return employee;
}

}

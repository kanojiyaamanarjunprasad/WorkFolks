
package com.aman.employeemanagementsystem.repository;

import com.aman.employeemanagementsystem.entity.AppUser;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {

    // Find user by username during login
    Optional<AppUser> findByUsername(String username);

    // Check whether username already exists
    boolean existsByUsername(String username);

    // Find accounts by role
    List<AppUser> findByRoleIgnoreCase(String role);

    // Count accounts by role
    long countByRoleIgnoreCase(String role);
}

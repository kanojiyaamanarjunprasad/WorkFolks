
package com.aman.employeemanagementsystem.repository;

import com.aman.employeemanagementsystem.entity.LoginActivity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LoginActivityRepository
        extends JpaRepository<LoginActivity, Long> {

    List<LoginActivity> findTop100ByOrderByActivityTimeDesc();
}

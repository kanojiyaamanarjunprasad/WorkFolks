
package com.aman.employeemanagementsystem.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "website_visits")
public class WebsiteVisit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @CreationTimestamp
    @Column(name = "visited_at", nullable = false, updatable = false)
    private LocalDateTime visitedAt;

    public WebsiteVisit() {
    }

    public Long getId() {
        return id;
    }

    public LocalDateTime getVisitedAt() {
        return visitedAt;
    }
}

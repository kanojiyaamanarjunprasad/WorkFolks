
package com.aman.employeemanagementsystem.repository;

import com.aman.employeemanagementsystem.entity.WebsiteVisit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WebsiteVisitRepository
        extends JpaRepository<WebsiteVisit, Long> {

    // Get visitor counts grouped by minute for the graph
    @Query(value = """
            SELECT DATE_FORMAT(visited_at, '%Y-%m-%d %H:%i') AS visitTime,
                   COUNT(*) AS visitsInMinute
            FROM website_visits
            GROUP BY DATE_FORMAT(visited_at, '%Y-%m-%d %H:%i')
            ORDER BY visitTime
            """, nativeQuery = true)
    List<Object[]> getVisitCountsByMinute();

    // Get total visits for today
    @Query(value = """
            SELECT COUNT(*)
            FROM website_visits
            WHERE DATE(visited_at) = CURRENT_DATE()
            """, nativeQuery = true)
    long getTodayVisitCount();

    // Get the 10 most recent website visits
    @Query(value = """
            SELECT *
            FROM website_visits
            ORDER BY visited_at DESC
            LIMIT 10
            """, nativeQuery = true)
    List<WebsiteVisit> getRecentVisits();
}

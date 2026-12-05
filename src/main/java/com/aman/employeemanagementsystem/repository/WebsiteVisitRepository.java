
package com.aman.employeemanagementsystem.repository;

import com.aman.employeemanagementsystem.entity.WebsiteVisit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WebsiteVisitRepository extends JpaRepository<WebsiteVisit, Long> {

    // ==================================================
    // GET VISITOR COUNTS BY MINUTE (IST)
    // ==================================================

    @Query(value = """
            SELECT DATE_FORMAT(
                       visited_at + INTERVAL 330 MINUTE,
                       '%Y-%m-%d %H:%i'
                   ) AS visitTime,
                   COUNT(*) AS visitsInMinute
            FROM website_visits
            GROUP BY DATE_FORMAT(
                         visited_at + INTERVAL 330 MINUTE,
                         '%Y-%m-%d %H:%i'
                     )
            ORDER BY visitTime
            """, nativeQuery = true)
    List<Object[]> getVisitCountsByMinute();


    // ==================================================
    // GET TODAY'S VISITS (INDIAN STANDARD TIME)
    // ==================================================

    @Query(value = """
            SELECT COUNT(*)
            FROM website_visits
            WHERE visited_at >=
                  TIMESTAMP(DATE(UTC_TIMESTAMP() + INTERVAL 330 MINUTE))
                  - INTERVAL 330 MINUTE
              AND visited_at <
                  TIMESTAMP(DATE(UTC_TIMESTAMP() + INTERVAL 330 MINUTE))
                  + INTERVAL 1 DAY
                  - INTERVAL 330 MINUTE
            """, nativeQuery = true)
    long getTodayVisitCount();


    // ==================================================
    // GET 10 MOST RECENT WEBSITE VISITS
    // ==================================================

    @Query(value = """
            SELECT *
            FROM website_visits
            ORDER BY visited_at DESC
            LIMIT 10
            """, nativeQuery = true)
    List<WebsiteVisit> getRecentVisits();

}

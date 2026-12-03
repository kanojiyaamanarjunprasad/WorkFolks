
package com.aman.employeemanagementsystem.controller;

import com.aman.employeemanagementsystem.dto.VisitorStatisticsDTO;
import com.aman.employeemanagementsystem.entity.WebsiteVisit;
import com.aman.employeemanagementsystem.service.WebsiteVisitService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/visitors")
public class WebsiteVisitController {

    private final WebsiteVisitService websiteVisitService;

    public WebsiteVisitController(WebsiteVisitService websiteVisitService) {
        this.websiteVisitService = websiteVisitService;
    }

    // Record a website visit
    @PostMapping("/track")
    public ResponseEntity<Map<String, Object>> recordVisit() {

        websiteVisitService.recordVisit();

        return ResponseEntity.ok(
                Map.of("message", "Visit recorded successfully")
        );
    }

    // Get total website visits
    @GetMapping("/total")
    public ResponseEntity<Map<String, Long>> getTotalVisits() {

        long total = websiteVisitService.getTotalVisits();

        return ResponseEntity.ok(
                Map.of("totalVisits", total)
        );
    }

    // Get today's website visits
    @GetMapping("/today")
    public ResponseEntity<Map<String, Long>> getTodayVisits() {

        long today = websiteVisitService.getTodayVisits();

        return ResponseEntity.ok(
                Map.of("todayVisits", today)
        );
    }

    // Get the 10 most recent visits
    @GetMapping("/recent")
    public ResponseEntity<List<WebsiteVisit>> getRecentVisits() {

        List<WebsiteVisit> visits =
                websiteVisitService.getRecentVisits();

        return ResponseEntity.ok(visits);
    }

    // Get visitor statistics for the graph
    @GetMapping("/statistics")
    public ResponseEntity<List<VisitorStatisticsDTO>> getStatistics() {

        List<VisitorStatisticsDTO> statistics =
                websiteVisitService.getStatistics();

        return ResponseEntity.ok(statistics);
    }
}

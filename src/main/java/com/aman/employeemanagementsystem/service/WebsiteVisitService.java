
package com.aman.employeemanagementsystem.service;

import com.aman.employeemanagementsystem.dto.VisitorStatisticsDTO;
import com.aman.employeemanagementsystem.entity.WebsiteVisit;
import com.aman.employeemanagementsystem.repository.WebsiteVisitRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class WebsiteVisitService {

    private final WebsiteVisitRepository websiteVisitRepository;

    private static final DateTimeFormatter VISIT_TIME_FORMATTER =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    public WebsiteVisitService(
            WebsiteVisitRepository websiteVisitRepository) {
        this.websiteVisitRepository = websiteVisitRepository;
    }

    // Record a new website visit
    @Transactional
    public WebsiteVisit recordVisit() {
        WebsiteVisit visit = new WebsiteVisit();
        return websiteVisitRepository.save(visit);
    }

    // Get total website visits
    public long getTotalVisits() {
        return websiteVisitRepository.count();
    }

    // Get today's website visits
    public long getTodayVisits() {
        return websiteVisitRepository.getTodayVisitCount();
    }

    // Get the 10 most recent website visits
    public List<WebsiteVisit> getRecentVisits() {
        return websiteVisitRepository.getRecentVisits();
    }

    // Prepare visitor data for the graph
    public List<VisitorStatisticsDTO> getStatistics() {

        List<Object[]> results =
                websiteVisitRepository.getVisitCountsByMinute();

        List<VisitorStatisticsDTO> statistics = new ArrayList<>();

        long cumulativeVisits = 0;

        for (Object[] row : results) {

            LocalDateTime visitTime = LocalDateTime.parse(
                    row[0].toString(),
                    VISIT_TIME_FORMATTER
            );

            long visitsInInterval =
                    ((Number) row[1]).longValue();

            cumulativeVisits += visitsInInterval;

            statistics.add(
                    new VisitorStatisticsDTO(
                            visitTime,
                            visitsInInterval,
                            cumulativeVisits
                    )
            );
        }

        return statistics;
    }
}

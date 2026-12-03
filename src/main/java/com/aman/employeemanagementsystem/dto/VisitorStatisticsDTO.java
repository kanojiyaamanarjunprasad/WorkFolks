
package com.aman.employeemanagementsystem.dto;

import java.time.LocalDateTime;

public class VisitorStatisticsDTO {

    private LocalDateTime time;
    private long visitsInInterval;
    private long cumulativeVisits;

    public VisitorStatisticsDTO(
            LocalDateTime time,
            long visitsInInterval,
            long cumulativeVisits) {

        this.time = time;
        this.visitsInInterval = visitsInInterval;
        this.cumulativeVisits = cumulativeVisits;
    }

    public LocalDateTime getTime() {
        return time;
    }

    public long getVisitsInInterval() {
        return visitsInInterval;
    }

    public long getCumulativeVisits() {
        return cumulativeVisits;
    }
}

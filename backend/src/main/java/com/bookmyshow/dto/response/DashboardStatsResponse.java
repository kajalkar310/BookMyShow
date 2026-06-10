package com.bookmyshow.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class DashboardStatsResponse {
    private Long totalBookings;
    private BigDecimal totalRevenue;
    private Long activeMovies;
    private Long totalUsers;
    private List<BookingResponse> recentBookings;
    private List<MovieResponse> topMovies;
}

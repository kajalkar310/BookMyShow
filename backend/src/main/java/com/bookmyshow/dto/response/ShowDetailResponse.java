package com.bookmyshow.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ShowDetailResponse {
    private Long id;
    private MovieResponse movie;
    private ScreenInfo screen;
    private TheatreShowsResponse.TheatreInfo theatre;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String language;
    private String format;
    private BigDecimal regularPrice;
    private BigDecimal premiumPrice;
    private BigDecimal vipPrice;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ScreenInfo {
        private Long id;
        private String name;
        private Integer totalSeats;
    }
}

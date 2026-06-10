package com.bookmyshow.dto.response;

import com.bookmyshow.entity.Show;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TheatreShowsResponse {
    private TheatreInfo theatre;
    private List<ShowInfo> shows;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class TheatreInfo {
        private Long id;
        private String name;
        private String address;
        private CityInfo city;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class CityInfo {
        private Long id;
        private String name;
        private String state;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ShowInfo {
        private Long id;
        private LocalDateTime startTime;
        private LocalDateTime endTime;
        private String language;
        private String format;
        private BigDecimal regularPrice;
        private BigDecimal premiumPrice;
        private BigDecimal vipPrice;
        private Integer availableSeats;
    }
}

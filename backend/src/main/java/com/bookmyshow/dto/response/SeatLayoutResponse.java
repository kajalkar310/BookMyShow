package com.bookmyshow.dto.response;

import com.bookmyshow.entity.Seat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SeatLayoutResponse {
    private Long showId;
    private List<SeatInfo> seats;
    private List<SeatCategoryInfo> seatCategories;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class SeatInfo {
        private Long id;
        private String row;
        private Integer number;
        private Seat.SeatType type;
        private Boolean isBooked;
        private Boolean isLocked;
        private BigDecimal price;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class SeatCategoryInfo {
        private Seat.SeatType type;
        private BigDecimal price;
        private Integer available;
        private Integer total;
    }
}

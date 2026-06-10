package com.bookmyshow.dto.response;

import com.bookmyshow.entity.Booking;
import com.bookmyshow.entity.Seat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class BookingResponse {
    private Long id;
    private ShowDetailResponse show;
    private List<BookedSeatInfo> seats;
    private Booking.Status status;
    private BigDecimal totalAmount;
    private String razorpayOrderId;
    private LocalDateTime createdAt;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class BookedSeatInfo {
        private Long id;
        private String row;
        private Integer number;
        private Seat.SeatType type;
        private BigDecimal price;
    }
}

package com.bookmyshow.kafka.event;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class BookingEvent {
    private String eventType;
    private Long bookingId;
    private Long userId;
    private Long showId;
    private BigDecimal totalAmount;
    @Builder.Default
    private LocalDateTime timestamp = LocalDateTime.now();
}

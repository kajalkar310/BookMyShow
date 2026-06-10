package com.bookmyshow.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "booked_seats",
    indexes = {
        @Index(name = "idx_booked_seat_show", columnList = "show_id"),
        @Index(name = "idx_booked_seat_seat", columnList = "seat_id")
    }
)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BookedSeat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "seat_id", nullable = false)
    private Seat seat;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "show_id", nullable = false)
    private Show show;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "is_locked")
    @Builder.Default
    private Boolean isLocked = false;
}

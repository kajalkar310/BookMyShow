package com.bookmyshow.service;

import com.bookmyshow.dto.request.CreateBookingRequest;
import com.bookmyshow.dto.response.BookingResponse;
import com.bookmyshow.entity.*;
import com.bookmyshow.exception.BookingException;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.kafka.BookingEventProducer;
import com.bookmyshow.kafka.event.BookingEvent;
import com.bookmyshow.repository.*;
import com.bookmyshow.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class BookingService {

    private final BookingRepository bookingRepository;
    private final BookedSeatRepository bookedSeatRepository;
    private final ShowRepository showRepository;
    private final SeatRepository seatRepository;
    private final UserRepository userRepository;
    private final ShowService showService;
    private final BookingEventProducer bookingEventProducer;

    @Value("${app.booking.lock-timeout-minutes:10}")
    private int lockTimeoutMinutes;

    @Value("${app.booking.max-seats-per-booking:10}")
    private int maxSeatsPerBooking;

    /**
     * Creates a booking with PESSIMISTIC locking to prevent double-booking.
     * Uses database-level row locking via SELECT ... FOR UPDATE.
     */
    @Transactional
    @CacheEvict(value = "seatLayouts", key = "#request.showId")
    public BookingResponse createBooking(CreateBookingRequest request) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext()
            .getAuthentication().getPrincipal();
        User user = userRepository.findByEmail(principal.getEmail()).orElseThrow();

        if (request.getSeatIds().size() > maxSeatsPerBooking) {
            throw new BookingException("Maximum " + maxSeatsPerBooking + " seats allowed per booking");
        }

        Show show = showRepository.findById(request.getShowId())
            .orElseThrow(() -> new ResourceNotFoundException("Show", request.getShowId()));

        if (show.getStartTime().isBefore(LocalDateTime.now())) {
            throw new BookingException("Show has already started");
        }

        // PESSIMISTIC LOCKING: Acquire row-level locks on conflicting seats
        List<BookedSeat> conflicting = bookedSeatRepository.findAndLockConflictingSeats(
            show.getId(), request.getSeatIds()
        );

        if (!conflicting.isEmpty()) {
            throw new BookingException("One or more selected seats are already booked or being reserved");
        }

        List<Seat> seats = seatRepository.findAllById(request.getSeatIds());
        if (seats.size() != request.getSeatIds().size()) {
            throw new BookingException("One or more seats not found");
        }

        // Verify seats belong to the show's screen
        seats.forEach(seat -> {
            if (!seat.getScreen().getId().equals(show.getScreen().getId())) {
                throw new BookingException("Seat " + seat.getId() + " does not belong to this show's screen");
            }
        });

        BigDecimal totalAmount = seats.stream()
            .map(seat -> getPriceForSeat(show, seat))
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        Booking booking = Booking.builder()
            .user(user)
            .show(show)
            .status(Booking.Status.PENDING)
            .totalAmount(totalAmount)
            .lockExpiresAt(LocalDateTime.now().plusMinutes(lockTimeoutMinutes))
            .bookedSeats(new ArrayList<>())
            .build();

        bookingRepository.save(booking);

        List<BookedSeat> bookedSeats = seats.stream()
            .map(seat -> BookedSeat.builder()
                .booking(booking)
                .seat(seat)
                .show(show)
                .price(getPriceForSeat(show, seat))
                .isLocked(true)
                .build())
            .toList();

        bookedSeatRepository.saveAll(bookedSeats);
        booking.setBookedSeats(new ArrayList<>(bookedSeats));

        // Publish booking-created event to Kafka
        bookingEventProducer.sendBookingEvent(BookingEvent.builder()
            .eventType("BOOKING_CREATED")
            .bookingId(booking.getId())
            .userId(user.getId())
            .showId(show.getId())
            .totalAmount(totalAmount)
            .build());

        return toResponse(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getUserBookings() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext()
            .getAuthentication().getPrincipal();
        User user = userRepository.findByEmail(principal.getEmail()).orElseThrow();
        return bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
            .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public BookingResponse getBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking", bookingId));
        return toResponse(booking);
    }

    @Transactional
    @CacheEvict(value = "seatLayouts", allEntries = true)
    public BookingResponse cancelBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking", bookingId));

        if (booking.getStatus() == Booking.Status.CANCELLED) {
            throw new BookingException("Booking is already cancelled");
        }
        if (booking.getStatus() == Booking.Status.CONFIRMED) {
            if (booking.getShow().getStartTime().isBefore(LocalDateTime.now().plusHours(2))) {
                throw new BookingException("Cannot cancel within 2 hours of show");
            }
        }

        booking.setStatus(Booking.Status.CANCELLED);
        bookingRepository.save(booking);

        bookingEventProducer.sendBookingEvent(BookingEvent.builder()
            .eventType("BOOKING_CANCELLED")
            .bookingId(booking.getId())
            .userId(booking.getUser().getId())
            .build());

        return toResponse(booking);
    }

    @Scheduled(fixedDelay = 60000)
    @Transactional
    @CacheEvict(value = "seatLayouts", allEntries = true)
    public void expireOldBookings() {
        int expired = bookingRepository.expireOldBookings(LocalDateTime.now());
        if (expired > 0) {
            log.info("Expired {} stale pending bookings", expired);
        }
    }

    private BigDecimal getPriceForSeat(Show show, Seat seat) {
        return switch (seat.getType()) {
            case PREMIUM -> show.getPremiumPrice();
            case VIP -> show.getVipPrice();
            default -> show.getRegularPrice();
        };
    }

    public BookingResponse toResponse(Booking booking) {
        return BookingResponse.builder()
            .id(booking.getId())
            .show(showService.toShowDetail(booking.getShow()))
            .seats(booking.getBookedSeats().stream().map(bs -> BookingResponse.BookedSeatInfo.builder()
                .id(bs.getSeat().getId())
                .row(bs.getSeat().getRow())
                .number(bs.getSeat().getNumber())
                .type(bs.getSeat().getType())
                .price(bs.getPrice())
                .build()).toList())
            .status(booking.getStatus())
            .totalAmount(booking.getTotalAmount())
            .razorpayOrderId(booking.getRazorpayOrderId())
            .createdAt(booking.getCreatedAt())
            .build();
    }
}

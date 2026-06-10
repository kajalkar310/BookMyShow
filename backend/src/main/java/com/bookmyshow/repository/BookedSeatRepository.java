package com.bookmyshow.repository;

import com.bookmyshow.entity.BookedSeat;
import com.bookmyshow.entity.Booking;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Set;

@Repository
public interface BookedSeatRepository extends JpaRepository<BookedSeat, Long> {

    @Query("SELECT bs FROM BookedSeat bs WHERE bs.show.id = :showId AND bs.booking.status IN ('PENDING', 'CONFIRMED')")
    List<BookedSeat> findActiveBookedSeatsByShowId(@Param("showId") Long showId);

    @Query("SELECT bs.seat.id FROM BookedSeat bs WHERE bs.show.id = :showId AND bs.booking.status IN ('PENDING', 'CONFIRMED')")
    Set<Long> findBookedSeatIdsByShowId(@Param("showId") Long showId);

    /**
     * Pessimistic lock: acquire row-level lock on booked seats for a show.
     * Prevents double-booking of the same seat.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT bs FROM BookedSeat bs WHERE bs.show.id = :showId AND bs.seat.id IN :seatIds AND bs.booking.status IN ('PENDING', 'CONFIRMED')")
    List<BookedSeat> findAndLockConflictingSeats(
        @Param("showId") Long showId,
        @Param("seatIds") List<Long> seatIds
    );

    List<BookedSeat> findByBooking(Booking booking);
}

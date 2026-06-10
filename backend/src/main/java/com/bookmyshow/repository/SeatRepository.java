package com.bookmyshow.repository;

import com.bookmyshow.entity.Seat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SeatRepository extends JpaRepository<Seat, Long> {

    List<Seat> findByScreenIdOrderByRowAscNumberAsc(Long screenId);

    @Query("SELECT s FROM Seat s WHERE s.screen.id = :screenId AND s.id IN :seatIds")
    List<Seat> findByScreenIdAndIds(@Param("screenId") Long screenId, @Param("seatIds") List<Long> seatIds);
}

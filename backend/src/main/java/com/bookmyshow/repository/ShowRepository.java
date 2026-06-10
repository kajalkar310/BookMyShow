package com.bookmyshow.repository;

import com.bookmyshow.entity.Show;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ShowRepository extends JpaRepository<Show, Long> {

    List<Show> findByMovieIdAndStartTimeAfterOrderByStartTimeAsc(Long movieId, LocalDateTime after);

    @Query("""
        SELECT s FROM Show s
        WHERE s.movie.id = :movieId
        AND s.screen.theatre.city.id = :cityId
        AND s.startTime >= :from
        AND s.startTime < :to
        ORDER BY s.startTime ASC
        """)
    List<Show> findByMovieAndCityAndDate(
        @Param("movieId") Long movieId,
        @Param("cityId") Long cityId,
        @Param("from") LocalDateTime from,
        @Param("to") LocalDateTime to
    );

    @Query("""
        SELECT s FROM Show s
        WHERE s.movie.id = :movieId
        AND s.startTime >= :from
        AND s.startTime < :to
        ORDER BY s.startTime ASC
        """)
    List<Show> findByMovieAndDate(
        @Param("movieId") Long movieId,
        @Param("from") LocalDateTime from,
        @Param("to") LocalDateTime to
    );
}

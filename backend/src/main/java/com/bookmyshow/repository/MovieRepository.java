package com.bookmyshow.repository;

import com.bookmyshow.entity.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MovieRepository extends JpaRepository<Movie, Long> {

    List<Movie> findByStatus(Movie.Status status);

    List<Movie> findByLanguage(String language);

    List<Movie> findByGenre(String genre);

    List<Movie> findByStatusAndLanguage(Movie.Status status, String language);

    List<Movie> findByStatusAndGenre(Movie.Status status, String genre);

    List<Movie> findByStatusAndLanguageAndGenre(Movie.Status status, String language, String genre);

    @Query("SELECT DISTINCT m FROM Movie m JOIN m.shows s WHERE s.screen.theatre.city.id = :cityId AND m.status = 'NOW_SHOWING'")
    List<Movie> findNowShowingByCityId(@Param("cityId") Long cityId);

    @Query("SELECT m FROM Movie m WHERE LOWER(m.title) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Movie> searchByTitle(@Param("query") String query);

    long countByStatus(Movie.Status status);

    @Query("SELECT m FROM Movie m ORDER BY m.rating DESC")
    List<Movie> findFeaturedMovies(org.springframework.data.domain.Pageable pageable);
}

package com.bookmyshow.repository;

import com.bookmyshow.entity.Theatre;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TheatreRepository extends JpaRepository<Theatre, Long> {

    List<Theatre> findByCityId(Long cityId);

    @Query("SELECT t FROM Theatre t WHERE LOWER(t.name) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Theatre> searchByName(@Param("query") String query);
}

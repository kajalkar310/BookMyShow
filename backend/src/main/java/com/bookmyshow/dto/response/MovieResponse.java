package com.bookmyshow.dto.response;

import com.bookmyshow.entity.Movie;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class MovieResponse {
    private Long id;
    private String title;
    private String description;
    private String genre;
    private String language;
    private Integer duration;
    private LocalDate releaseDate;
    private BigDecimal rating;
    private String posterUrl;
    private String trailerUrl;
    private Movie.Status status;
    private List<ActorResponse> actors;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ActorResponse {
        private Long id;
        private String name;
        private String bio;
        private String imageUrl;
    }
}

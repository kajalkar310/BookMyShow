package com.bookmyshow.dto.request;

import com.bookmyshow.entity.Movie;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class MovieRequest {
    @NotBlank private String title;
    private String description;
    @NotBlank private String genre;
    @NotBlank private String language;
    @NotNull  private Integer duration;
    @NotNull  private LocalDate releaseDate;
    private BigDecimal rating;
    private String posterUrl;
    private String trailerUrl;
    private Movie.Status status;
    private List<Long> actorIds;
}

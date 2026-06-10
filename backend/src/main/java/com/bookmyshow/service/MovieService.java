package com.bookmyshow.service;

import com.bookmyshow.dto.request.MovieRequest;
import com.bookmyshow.dto.response.MovieResponse;
import com.bookmyshow.entity.Actor;
import com.bookmyshow.entity.Movie;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.ActorRepository;
import com.bookmyshow.repository.MovieRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MovieService {

    private final MovieRepository movieRepository;
    private final ActorRepository actorRepository;

    @Cacheable(value = "movies", key = "'all:' + #language + ':' + #genre + ':' + #cityId")
    public List<MovieResponse> listMovies(String language, String genre, Long cityId) {
        List<Movie> movies;
        if (cityId != null) {
            movies = movieRepository.findNowShowingByCityId(cityId);
        } else if (language != null && genre != null) {
            movies = movieRepository.findByStatusAndLanguageAndGenre(Movie.Status.NOW_SHOWING, language, genre);
        } else if (language != null) {
            movies = movieRepository.findByStatusAndLanguage(Movie.Status.NOW_SHOWING, language);
        } else if (genre != null) {
            movies = movieRepository.findByStatusAndGenre(Movie.Status.NOW_SHOWING, genre);
        } else {
            movies = movieRepository.findByStatus(Movie.Status.NOW_SHOWING);
        }
        return movies.stream().map(this::toResponse).toList();
    }

    @Cacheable(value = "movies", key = "'featured'")
    public List<MovieResponse> getFeaturedMovies() {
        return movieRepository.findFeaturedMovies(PageRequest.of(0, 10))
            .stream().map(this::toResponse).toList();
    }

    @Cacheable(value = "movies", key = "#id")
    public MovieResponse getMovie(Long id) {
        return toResponse(movieRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Movie", id)));
    }

    @CacheEvict(value = "movies", allEntries = true)
    @Transactional
    public MovieResponse createMovie(MovieRequest request) {
        Movie movie = Movie.builder()
            .title(request.getTitle())
            .description(request.getDescription())
            .genre(request.getGenre())
            .language(request.getLanguage())
            .duration(request.getDuration())
            .releaseDate(request.getReleaseDate())
            .rating(request.getRating())
            .posterUrl(request.getPosterUrl())
            .trailerUrl(request.getTrailerUrl())
            .status(request.getStatus() != null ? request.getStatus() : Movie.Status.UPCOMING)
            .actors(new ArrayList<>())
            .build();

        if (request.getActorIds() != null) {
            List<Actor> actors = actorRepository.findAllById(request.getActorIds());
            movie.setActors(actors);
        }

        return toResponse(movieRepository.save(movie));
    }

    @CacheEvict(value = "movies", allEntries = true)
    @Transactional
    public MovieResponse updateMovie(Long id, MovieRequest request) {
        Movie movie = movieRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Movie", id));

        movie.setTitle(request.getTitle());
        movie.setDescription(request.getDescription());
        movie.setGenre(request.getGenre());
        movie.setLanguage(request.getLanguage());
        movie.setDuration(request.getDuration());
        movie.setReleaseDate(request.getReleaseDate());
        if (request.getRating() != null) movie.setRating(request.getRating());
        if (request.getPosterUrl() != null) movie.setPosterUrl(request.getPosterUrl());
        if (request.getTrailerUrl() != null) movie.setTrailerUrl(request.getTrailerUrl());
        if (request.getStatus() != null) movie.setStatus(request.getStatus());
        if (request.getActorIds() != null) {
            movie.setActors(actorRepository.findAllById(request.getActorIds()));
        }

        return toResponse(movieRepository.save(movie));
    }

    public MovieResponse toResponse(Movie movie) {
        return MovieResponse.builder()
            .id(movie.getId())
            .title(movie.getTitle())
            .description(movie.getDescription())
            .genre(movie.getGenre())
            .language(movie.getLanguage())
            .duration(movie.getDuration())
            .releaseDate(movie.getReleaseDate())
            .rating(movie.getRating())
            .posterUrl(movie.getPosterUrl())
            .trailerUrl(movie.getTrailerUrl())
            .status(movie.getStatus())
            .actors(movie.getActors() == null ? List.of() :
                movie.getActors().stream().map(a -> MovieResponse.ActorResponse.builder()
                    .id(a.getId())
                    .name(a.getName())
                    .bio(a.getBio())
                    .imageUrl(a.getImageUrl())
                    .build()).toList())
            .build();
    }
}

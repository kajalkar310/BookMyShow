package com.bookmyshow.service;

import com.bookmyshow.dto.response.SearchResponse;
import com.bookmyshow.entity.*;
import com.bookmyshow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SearchService {

    private final MovieRepository movieRepository;
    private final CityRepository cityRepository;
    private final TheatreRepository theatreRepository;
    private final ActorRepository actorRepository;

    public SearchResponse search(String query, String type) {
        List<SearchResponse.SearchResultItem> results = new ArrayList<>();

        boolean searchAll = type == null || "all".equalsIgnoreCase(type);

        if (searchAll || "movie".equalsIgnoreCase(type)) {
            movieRepository.searchByTitle(query).stream()
                .map(m -> SearchResponse.SearchResultItem.builder()
                    .type("movie")
                    .id(m.getId())
                    .title(m.getTitle())
                    .subtitle(m.getGenre() + " | " + m.getLanguage())
                    .imageUrl(m.getPosterUrl())
                    .build())
                .forEach(results::add);
        }

        if (searchAll || "city".equalsIgnoreCase(type)) {
            cityRepository.searchByName(query).stream()
                .map(c -> SearchResponse.SearchResultItem.builder()
                    .type("city")
                    .id(c.getId())
                    .title(c.getName())
                    .subtitle(c.getState())
                    .imageUrl(null)
                    .build())
                .forEach(results::add);
        }

        if (searchAll || "theatre".equalsIgnoreCase(type)) {
            theatreRepository.searchByName(query).stream()
                .map(t -> SearchResponse.SearchResultItem.builder()
                    .type("theatre")
                    .id(t.getId())
                    .title(t.getName())
                    .subtitle(t.getCity().getName() + ", " + t.getCity().getState())
                    .imageUrl(null)
                    .build())
                .forEach(results::add);
        }

        if (searchAll || "actor".equalsIgnoreCase(type)) {
            actorRepository.searchByName(query).stream()
                .map(a -> SearchResponse.SearchResultItem.builder()
                    .type("actor")
                    .id(a.getId())
                    .title(a.getName())
                    .subtitle(a.getBio())
                    .imageUrl(a.getImageUrl())
                    .build())
                .forEach(results::add);
        }

        return SearchResponse.builder()
            .results(results)
            .total(results.size())
            .build();
    }
}

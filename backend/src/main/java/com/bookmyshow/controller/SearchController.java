package com.bookmyshow.controller;

import com.bookmyshow.dto.response.SearchResponse;
import com.bookmyshow.service.SearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/search")
@RequiredArgsConstructor
public class SearchController {

    private final SearchService searchService;

    @GetMapping
    public ResponseEntity<SearchResponse> search(
            @RequestParam String q,
            @RequestParam(required = false) String type) {
        return ResponseEntity.ok(searchService.search(q, type));
    }
}

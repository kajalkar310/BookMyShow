package com.bookmyshow.controller;

import com.bookmyshow.dto.response.SeatLayoutResponse;
import com.bookmyshow.dto.response.ShowDetailResponse;
import com.bookmyshow.dto.response.TheatreShowsResponse;
import com.bookmyshow.service.ShowService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/shows")
@RequiredArgsConstructor
public class ShowController {

    private final ShowService showService;

    @GetMapping("/movie")
    public ResponseEntity<List<TheatreShowsResponse>> getShowsByMovie(
            @RequestParam Long movieId,
            @RequestParam(required = false) Long cityId,
            @RequestParam(required = false) String date) {
        return ResponseEntity.ok(showService.getShowsByMovie(movieId, cityId, date));
    }

    @GetMapping("/{showId}")
    public ResponseEntity<ShowDetailResponse> getShow(@PathVariable Long showId) {
        return ResponseEntity.ok(showService.getShow(showId));
    }

    @GetMapping("/{showId}/seats")
    public ResponseEntity<SeatLayoutResponse> getShowSeats(@PathVariable Long showId) {
        return ResponseEntity.ok(showService.getShowSeats(showId));
    }
}

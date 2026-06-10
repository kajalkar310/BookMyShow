package com.bookmyshow.controller;

import com.bookmyshow.dto.response.TheatreShowsResponse;
import com.bookmyshow.entity.Theatre;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.TheatreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/theatres")
@RequiredArgsConstructor
public class TheatreController {

    private final TheatreRepository theatreRepository;

    @GetMapping
    @Cacheable(value = "theatres", key = "'all:' + #cityId")
    public ResponseEntity<List<Theatre>> listTheatres(@RequestParam(required = false) Long cityId) {
        List<Theatre> theatres = (cityId != null)
            ? theatreRepository.findByCityId(cityId)
            : theatreRepository.findAll();
        return ResponseEntity.ok(theatres);
    }

    @GetMapping("/{theatreId}")
    @Cacheable(value = "theatres", key = "#theatreId")
    public ResponseEntity<Theatre> getTheatre(@PathVariable Long theatreId) {
        return ResponseEntity.ok(theatreRepository.findById(theatreId)
            .orElseThrow(() -> new ResourceNotFoundException("Theatre", theatreId)));
    }
}

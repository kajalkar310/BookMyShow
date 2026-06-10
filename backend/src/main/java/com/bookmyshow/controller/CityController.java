package com.bookmyshow.controller;

import com.bookmyshow.entity.City;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.CityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/cities")
@RequiredArgsConstructor
public class CityController {

    private final CityRepository cityRepository;

    @GetMapping
    @Cacheable("cities")
    public ResponseEntity<List<City>> listCities() {
        return ResponseEntity.ok(cityRepository.findAll());
    }

    @GetMapping("/{cityId}")
    @Cacheable(value = "cities", key = "#cityId")
    public ResponseEntity<City> getCity(@PathVariable Long cityId) {
        return ResponseEntity.ok(cityRepository.findById(cityId)
            .orElseThrow(() -> new ResourceNotFoundException("City", cityId)));
    }
}

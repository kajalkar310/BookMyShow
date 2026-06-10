package com.bookmyshow.service;

import com.bookmyshow.dto.response.DashboardStatsResponse;
import com.bookmyshow.entity.Booking;
import com.bookmyshow.entity.Movie;
import com.bookmyshow.repository.BookingRepository;
import com.bookmyshow.repository.MovieRepository;
import com.bookmyshow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final BookingRepository bookingRepository;
    private final MovieRepository movieRepository;
    private final UserRepository userRepository;
    private final MovieService movieService;
    private final BookingService bookingService;

    public DashboardStatsResponse getDashboardStats() {
        long totalBookings = bookingRepository.count();
        BigDecimal revenue = bookingRepository.sumConfirmedRevenue();
        long activeMovies = movieRepository.countByStatus(Movie.Status.NOW_SHOWING);
        long totalUsers = userRepository.count();

        var recentBookings = bookingRepository.findRecentBookings(PageRequest.of(0, 10))
            .stream().map(bookingService::toResponse).toList();
        var topMovies = movieRepository.findFeaturedMovies(PageRequest.of(0, 5))
            .stream().map(movieService::toResponse).toList();

        return DashboardStatsResponse.builder()
            .totalBookings(totalBookings)
            .totalRevenue(revenue != null ? revenue : BigDecimal.ZERO)
            .activeMovies(activeMovies)
            .totalUsers(totalUsers)
            .recentBookings(recentBookings)
            .topMovies(topMovies)
            .build();
    }
}

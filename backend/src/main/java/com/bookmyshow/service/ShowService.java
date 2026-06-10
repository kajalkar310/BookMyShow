package com.bookmyshow.service;

import com.bookmyshow.dto.response.*;
import com.bookmyshow.entity.*;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ShowService {

    private final ShowRepository showRepository;
    private final SeatRepository seatRepository;
    private final BookedSeatRepository bookedSeatRepository;
    private final MovieService movieService;

    @Cacheable(value = "shows", key = "'movie:' + #movieId + ':city:' + #cityId + ':date:' + #date")
    public List<TheatreShowsResponse> getShowsByMovie(Long movieId, Long cityId, String date) {
        LocalDate targetDate = (date != null) ? LocalDate.parse(date) : LocalDate.now();
        LocalDateTime from = targetDate.atStartOfDay();
        LocalDateTime to = targetDate.plusDays(1).atStartOfDay();

        List<Show> shows;
        if (cityId != null) {
            shows = showRepository.findByMovieAndCityAndDate(movieId, cityId, from, to);
        } else {
            shows = showRepository.findByMovieAndDate(movieId, from, to);
        }

        Map<Theatre, List<Show>> byTheatre = shows.stream()
            .collect(Collectors.groupingBy(s -> s.getScreen().getTheatre()));

        return byTheatre.entrySet().stream()
            .sorted(Comparator.comparing(e -> e.getKey().getId()))
            .map(entry -> {
                Theatre theatre = entry.getKey();
                List<Show> theatreShows = entry.getValue();

                Set<Long> bookedSeatIds = theatreShows.stream()
                    .flatMap(s -> bookedSeatRepository.findBookedSeatIdsByShowId(s.getId()).stream())
                    .collect(Collectors.toSet());

                return TheatreShowsResponse.builder()
                    .theatre(toTheatreInfo(theatre))
                    .shows(theatreShows.stream().map(s -> toShowInfo(s, bookedSeatIds)).toList())
                    .build();
            })
            .toList();
    }

    @Cacheable(value = "shows", key = "#showId")
    public ShowDetailResponse getShow(Long showId) {
        Show show = showRepository.findById(showId)
            .orElseThrow(() -> new ResourceNotFoundException("Show", showId));
        return toShowDetail(show);
    }

    @Cacheable(value = "seatLayouts", key = "#showId")
    public SeatLayoutResponse getShowSeats(Long showId) {
        Show show = showRepository.findById(showId)
            .orElseThrow(() -> new ResourceNotFoundException("Show", showId));

        List<Seat> allSeats = seatRepository.findByScreenIdOrderByRowAscNumberAsc(show.getScreen().getId());
        Set<Long> bookedSeatIds = bookedSeatRepository.findBookedSeatIdsByShowId(showId);

        Map<Seat.SeatType, Long> totalByType = allSeats.stream()
            .collect(Collectors.groupingBy(Seat::getType, Collectors.counting()));
        Map<Seat.SeatType, Long> bookedByType = allSeats.stream()
            .filter(s -> bookedSeatIds.contains(s.getId()))
            .collect(Collectors.groupingBy(Seat::getType, Collectors.counting()));

        List<SeatLayoutResponse.SeatCategoryInfo> categories = List.of(Seat.SeatType.values()).stream()
            .filter(t -> totalByType.containsKey(t))
            .map(type -> {
                BigDecimal price = getPriceForType(show, type);
                long total = totalByType.getOrDefault(type, 0L);
                long booked = bookedByType.getOrDefault(type, 0L);
                return SeatLayoutResponse.SeatCategoryInfo.builder()
                    .type(type)
                    .price(price)
                    .total((int) total)
                    .available((int) (total - booked))
                    .build();
            })
            .toList();

        List<SeatLayoutResponse.SeatInfo> seatInfos = allSeats.stream()
            .map(seat -> SeatLayoutResponse.SeatInfo.builder()
                .id(seat.getId())
                .row(seat.getRow())
                .number(seat.getNumber())
                .type(seat.getType())
                .isBooked(bookedSeatIds.contains(seat.getId()))
                .isLocked(false)
                .price(getPriceForType(show, seat.getType()))
                .build())
            .toList();

        return SeatLayoutResponse.builder()
            .showId(showId)
            .seats(seatInfos)
            .seatCategories(categories)
            .build();
    }

    private BigDecimal getPriceForType(Show show, Seat.SeatType type) {
        return switch (type) {
            case PREMIUM -> show.getPremiumPrice();
            case VIP -> show.getVipPrice();
            default -> show.getRegularPrice();
        };
    }

    public ShowDetailResponse toShowDetail(Show show) {
        Theatre theatre = show.getScreen().getTheatre();
        return ShowDetailResponse.builder()
            .id(show.getId())
            .movie(movieService.toResponse(show.getMovie()))
            .screen(ShowDetailResponse.ScreenInfo.builder()
                .id(show.getScreen().getId())
                .name(show.getScreen().getName())
                .totalSeats(show.getScreen().getTotalSeats())
                .build())
            .theatre(toTheatreInfo(theatre))
            .startTime(show.getStartTime())
            .endTime(show.getEndTime())
            .language(show.getLanguage())
            .format(show.getFormat().getDisplay())
            .regularPrice(show.getRegularPrice())
            .premiumPrice(show.getPremiumPrice())
            .vipPrice(show.getVipPrice())
            .build();
    }

    private TheatreShowsResponse.TheatreInfo toTheatreInfo(Theatre theatre) {
        return TheatreShowsResponse.TheatreInfo.builder()
            .id(theatre.getId())
            .name(theatre.getName())
            .address(theatre.getAddress())
            .city(TheatreShowsResponse.CityInfo.builder()
                .id(theatre.getCity().getId())
                .name(theatre.getCity().getName())
                .state(theatre.getCity().getState())
                .build())
            .build();
    }

    private TheatreShowsResponse.ShowInfo toShowInfo(Show show, Set<Long> bookedSeatIds) {
        List<Seat> allSeats = seatRepository.findByScreenIdOrderByRowAscNumberAsc(show.getScreen().getId());
        long available = allSeats.stream().filter(s -> !bookedSeatIds.contains(s.getId())).count();
        return TheatreShowsResponse.ShowInfo.builder()
            .id(show.getId())
            .startTime(show.getStartTime())
            .endTime(show.getEndTime())
            .language(show.getLanguage())
            .format(show.getFormat().getDisplay())
            .regularPrice(show.getRegularPrice())
            .premiumPrice(show.getPremiumPrice())
            .vipPrice(show.getVipPrice())
            .availableSeats((int) available)
            .build();
    }
}

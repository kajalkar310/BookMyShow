package com.bookmyshow.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class CreateBookingRequest {
    @NotNull
    private Long showId;

    @NotEmpty @Size(min = 1, max = 10, message = "You can book between 1 and 10 seats")
    private List<Long> seatIds;
}

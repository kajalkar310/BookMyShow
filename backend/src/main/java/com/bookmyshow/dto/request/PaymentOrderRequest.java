package com.bookmyshow.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PaymentOrderRequest {
    @NotNull
    private Long bookingId;
}

package com.bookmyshow.service;

import com.bookmyshow.dto.request.PaymentOrderRequest;
import com.bookmyshow.dto.request.PaymentVerifyRequest;
import com.bookmyshow.dto.response.BookingResponse;
import com.bookmyshow.dto.response.PaymentOrderResponse;
import com.bookmyshow.entity.Booking;
import com.bookmyshow.exception.BookingException;
import com.bookmyshow.exception.PaymentException;
import com.bookmyshow.exception.ResourceNotFoundException;
import com.bookmyshow.kafka.BookingEventProducer;
import com.bookmyshow.kafka.event.BookingEvent;
import com.bookmyshow.repository.BookingRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final BookingRepository bookingRepository;
    private final BookingService bookingService;
    private final BookingEventProducer bookingEventProducer;

    @Value("${app.razorpay.key-id}")
    private String razorpayKeyId;

    @Value("${app.razorpay.key-secret}")
    private String razorpayKeySecret;

    @Value("${app.razorpay.currency}")
    private String currency;

    @Transactional
    public PaymentOrderResponse createOrder(PaymentOrderRequest request) {
        Booking booking = bookingRepository.findById(request.getBookingId())
            .orElseThrow(() -> new ResourceNotFoundException("Booking", request.getBookingId()));

        if (booking.getStatus() != Booking.Status.PENDING) {
            throw new BookingException("Booking is not in PENDING state");
        }

        try {
            RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

            JSONObject orderRequest = new JSONObject();
            // Razorpay expects amount in paise (smallest unit)
            long amountInPaise = booking.getTotalAmount().multiply(new BigDecimal("100")).longValue();
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", currency);
            orderRequest.put("receipt", "booking_" + booking.getId());
            orderRequest.put("payment_capture", 1);

            Order order = client.orders.create(orderRequest);
            String orderId = order.get("id");

            booking.setRazorpayOrderId(orderId);
            bookingRepository.save(booking);

            return PaymentOrderResponse.builder()
                .orderId(orderId)
                .amount(amountInPaise)
                .currency(currency)
                .key(razorpayKeyId)
                .bookingId(booking.getId())
                .build();

        } catch (RazorpayException e) {
            log.error("Razorpay order creation failed: {}", e.getMessage());
            throw new PaymentException("Failed to create payment order: " + e.getMessage());
        }
    }

    @Transactional
    public BookingResponse verifyPayment(PaymentVerifyRequest request) {
        Booking booking = bookingRepository.findById(request.getBookingId())
            .orElseThrow(() -> new ResourceNotFoundException("Booking", request.getBookingId()));

        if (!request.getRazorpayOrderId().equals(booking.getRazorpayOrderId())) {
            throw new PaymentException("Order ID mismatch");
        }

        // Verify Razorpay signature
        if (!verifySignature(request.getRazorpayOrderId(), request.getRazorpayPaymentId(),
            request.getRazorpaySignature())) {
            throw new PaymentException("Payment signature verification failed");
        }

        booking.setStatus(Booking.Status.CONFIRMED);
        booking.setRazorpayPaymentId(request.getRazorpayPaymentId());
        booking.getBookedSeats().forEach(seat -> seat.setIsLocked(false));
        bookingRepository.save(booking);

        bookingEventProducer.sendBookingEvent(BookingEvent.builder()
            .eventType("PAYMENT_CONFIRMED")
            .bookingId(booking.getId())
            .userId(booking.getUser().getId())
            .totalAmount(booking.getTotalAmount())
            .build());

        return bookingService.toResponse(booking);
    }

    private boolean verifySignature(String orderId, String paymentId, String signature) {
        try {
            String payload = orderId + "|" + paymentId;
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec keySpec = new SecretKeySpec(
                razorpayKeySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(keySpec);
            byte[] hash = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexHash = new StringBuilder();
            for (byte b : hash) {
                hexHash.append(String.format("%02x", b));
            }
            return hexHash.toString().equals(signature);
        } catch (Exception e) {
            log.error("Signature verification error: {}", e.getMessage());
            return false;
        }
    }
}

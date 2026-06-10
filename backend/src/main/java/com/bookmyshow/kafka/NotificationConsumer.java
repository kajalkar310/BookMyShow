package com.bookmyshow.kafka;

import com.bookmyshow.config.KafkaConfig;
import com.bookmyshow.kafka.event.BookingEvent;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * Notification consumer that listens to booking events and triggers
 * email/SMS notifications. In production, integrate with an email
 * service (SendGrid, SES) or SMS gateway (Twilio).
 */
@Component
@Slf4j
public class NotificationConsumer {

    @KafkaListener(topics = KafkaConfig.BOOKING_EVENTS_TOPIC, groupId = "notification-group")
    public void handleBookingEvent(BookingEvent event) {
        log.info("Received booking event: type={}, bookingId={}", event.getEventType(), event.getBookingId());

        switch (event.getEventType()) {
            case "BOOKING_CREATED" -> sendBookingConfirmation(event);
            case "PAYMENT_CONFIRMED" -> sendPaymentConfirmation(event);
            case "BOOKING_CANCELLED" -> sendCancellationNotification(event);
            default -> log.warn("Unknown event type: {}", event.getEventType());
        }
    }

    private void sendBookingConfirmation(BookingEvent event) {
        log.info("[EMAIL/SMS] Booking confirmation for userId={}, bookingId={}",
            event.getUserId(), event.getBookingId());
        // TODO: Integrate with email/SMS provider
        // emailService.send(user.getEmail(), "Booking Created", buildBookingEmail(event));
    }

    private void sendPaymentConfirmation(BookingEvent event) {
        log.info("[EMAIL/SMS] Payment confirmation for userId={}, bookingId={}, amount={}",
            event.getUserId(), event.getBookingId(), event.getTotalAmount());
        // TODO: Integrate with email/SMS provider
    }

    private void sendCancellationNotification(BookingEvent event) {
        log.info("[EMAIL/SMS] Cancellation notification for userId={}, bookingId={}",
            event.getUserId(), event.getBookingId());
        // TODO: Integrate with email/SMS provider
    }
}

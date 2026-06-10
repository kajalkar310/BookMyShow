package com.bookmyshow.kafka;

import com.bookmyshow.config.KafkaConfig;
import com.bookmyshow.kafka.event.BookingEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class BookingEventProducer {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public void sendBookingEvent(BookingEvent event) {
        try {
            kafkaTemplate.send(KafkaConfig.BOOKING_EVENTS_TOPIC,
                event.getBookingId().toString(), event);
            log.info("Published booking event: {} for bookingId: {}", event.getEventType(), event.getBookingId());
        } catch (Exception e) {
            log.error("Failed to publish booking event: {}", e.getMessage());
            // Non-critical: don't fail the booking if Kafka is unavailable
        }
    }
}

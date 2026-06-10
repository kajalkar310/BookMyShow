package com.bookmyshow;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;

@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1;MODE=MySQL",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "spring.kafka.bootstrap-servers=localhost:9092",
    "spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.kafka.KafkaAutoConfiguration",
    "spring.data.redis.host=localhost",
    "spring.cache.type=simple",
    "app.jwt.secret=TestSecretKeyThatIsLongEnoughForHS256Algorithm",
    "app.razorpay.key-id=rzp_test_placeholder",
    "app.razorpay.key-secret=placeholder"
})
class BookMyShowApplicationTests {

    @Test
    void contextLoads() {
    }
}

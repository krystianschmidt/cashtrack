package de.krystianschmidt.cashtrack;

import java.time.Clock;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration;
import org.springframework.context.annotation.Bean;

/** The package account checks passwords itself, so it needs no default user of Spring Boot. */
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class CashtrackApplication {

    public static void main(String[] args) {
        SpringApplication.run(CashtrackApplication.class, args);
    }

    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }
}

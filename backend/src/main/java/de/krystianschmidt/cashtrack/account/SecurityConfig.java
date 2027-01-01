package de.krystianschmidt.cashtrack.account;

import static org.springframework.security.authorization.AuthorityAuthorizationManager.hasAuthority;
import static org.springframework.security.core.authority.FactorGrantedAuthority.PASSWORD_AUTHORITY;

import jakarta.servlet.DispatcherType;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.authorization.AuthorizationManagerFactories;
import org.springframework.security.authorization.AuthorizationManagerFactory;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.HeadersConfigurer.HstsConfig;
import org.springframework.security.config.annotation.web.configurers.RequestCacheConfigurer;
import org.springframework.security.crypto.encrypt.BytesEncryptor;
import org.springframework.security.crypto.encrypt.Encryptors;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.util.Assert;

@Configuration
class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, CsrfTokenRepository csrfTokens) {
        AuthenticationEntryPoint unauthorized = new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED);
        return http
                .authorizeHttpRequests(requests -> requests
                        .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                        .requestMatchers("/actuator/health").permitAll()
                        .requestMatchers("/auth/session", "/auth/register", "/auth/login").permitAll()
                        .requestMatchers("/auth/totp", "/auth/recovery").access(hasAuthority(PASSWORD_AUTHORITY))
                        .requestMatchers("/invitations").hasRole("ADMIN")
                        .anyRequest().authenticated())
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint(unauthorized)
                        .defaultDeniedHandlerForMissingAuthority(unauthorized, SignIn.TOTP_AUTHORITY))
                .csrf(csrf -> csrf.spa().csrfTokenRepository(csrfTokens))
                // The reverse proxy sends this header, because only it knows whether the whole domain uses HTTPS
                .headers(headers -> headers.httpStrictTransportSecurity(HstsConfig::disable))
                .requestCache(RequestCacheConfigurer::disable)
                .logout(logout -> logout
                        .logoutUrl("/auth/logout")
                        .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)))
                .build();
    }

    /** Applies to every rule above except permitAll() and access(). */
    @Bean
    AuthorizationManagerFactory<Object> bothFactors() {
        return AuthorizationManagerFactories.multiFactor()
                .requireFactor(factor -> factor.passwordAuthority())
                .requireFactor(factor -> factor.authority(SignIn.TOTP_AUTHORITY).validDuration(SignIn.VALIDITY))
                .build();
    }

    /** The app reads this cookie and sends its value back in a header. */
    @Bean
    CsrfTokenRepository csrfTokenRepository() {
        CookieCsrfTokenRepository repository = CookieCsrfTokenRepository.withHttpOnlyFalse();
        repository.setCookiePath("/");
        repository.setCookieCustomizer(cookie -> cookie.sameSite("Strict"));
        return repository;
    }

    /** For the keys of the authenticator apps, so that a copy of the database is not enough to create their codes. */
    @Bean
    BytesEncryptor encryptor(@Value("${cashtrack.encryption-key}") String encryptionKey) {
        Assert.isTrue(encryptionKey.length() >= 32, "ENCRYPTION_KEY must have at least 32 characters");
        String salt = "63617368747261636b"; // no secret: a long random key needs no protection against guessing
        return Encryptors.stronger(encryptionKey, salt);
    }
}

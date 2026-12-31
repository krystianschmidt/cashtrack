package de.krystianschmidt.cashtrack.account;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.convert.ConversionService;
import org.springframework.core.convert.support.GenericConversionService;
import org.springframework.core.io.ResourceLoader;
import org.springframework.core.serializer.support.DeserializingConverter;
import org.springframework.core.serializer.support.SerializationFailedException;
import org.springframework.core.serializer.support.SerializingConverter;

@Configuration
class SessionConfig {

    private static final Logger log = LoggerFactory.getLogger(SessionConfig.class);

    /**
     * Differs from the default in one point: after an update, the application may be unable to read a session
     * of the old version. The user is signed out then, instead of getting an error for every request.
     */
    @Bean
    ConversionService springSessionConversionService(ResourceLoader resourceLoader) {
        DeserializingConverter deserializer = new DeserializingConverter(resourceLoader.getClassLoader());
        GenericConversionService conversionService = new GenericConversionService();
        conversionService.addConverter(Object.class, byte[].class, new SerializingConverter());
        conversionService.addConverter(byte[].class, Object.class, bytes -> {
            try {
                return deserializer.convert(bytes);
            } catch (SerializationFailedException e) {
                log.warn("Ignoring a session that cannot be read: {}", e.getMessage());
                return null;
            }
        });
        return conversionService;
    }
}

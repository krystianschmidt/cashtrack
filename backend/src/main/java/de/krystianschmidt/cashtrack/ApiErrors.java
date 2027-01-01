package de.krystianschmidt.cashtrack;

import jakarta.validation.constraints.AssertTrue;
import java.util.stream.Collectors;
import org.springframework.context.MessageSource;
import org.springframework.context.support.MessageSourceAccessor;
import org.springframework.core.convert.ConversionFailedException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * Answers with problem details (RFC 9457). The app shows their "detail" to the user. It comes from messages.properties,
 * also for every ResponseStatusException.
 */
@RestControllerAdvice
class ApiErrors extends ResponseEntityExceptionHandler {

    private final MessageSourceAccessor messages;

    ApiErrors(MessageSource messages) {
        this.messages = new MessageSourceAccessor(messages);
    }

    @ExceptionHandler
    ProblemDetail handle(BadCredentialsException exception) {
        return problem(HttpStatus.UNAUTHORIZED, exception.getMessage());
    }

    @ExceptionHandler
    ProblemDetail handle(DuplicateKeyException exception) {
        return problem(HttpStatus.CONFLICT, "name.taken");
    }

    /** Such as control characters or the year 999999999. */
    @ExceptionHandler({DataIntegrityViolationException.class, ConversionFailedException.class})
    ProblemDetail handleImpossibleValues(RuntimeException exception) {
        // Without the stack trace, because this is no fault of the application
        logger.warn("The database does not accept a value: " + exception.getMessage());
        return problem(HttpStatus.BAD_REQUEST, "value.impossible");
    }

    private ProblemDetail problem(HttpStatus status, String message) {
        return ProblemDetail.forStatusAndDetail(status, messages.getMessage(message));
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException exception, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        exception.getBody().setDetail(exception.getFieldErrors().stream()
                .map(ApiErrors::explain)
                .sorted()
                .collect(Collectors.joining(", ")));
        return super.handleMethodArgumentNotValid(exception, headers, status, request);
    }

    /** The checks with their own method have a whole sentence, the others only something like "must not be blank". */
    private static String explain(FieldError error) {
        return AssertTrue.class.getSimpleName().equals(error.getCode())
                ? error.getDefaultMessage()
                : error.getField() + " " + error.getDefaultMessage();
    }
}

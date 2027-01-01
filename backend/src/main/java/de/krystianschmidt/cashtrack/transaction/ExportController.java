package de.krystianschmidt.cashtrack.transaction;

import de.krystianschmidt.cashtrack.account.CurrentUser;
import java.math.BigDecimal;
import java.text.DecimalFormatSymbols;
import java.time.LocalDate;
import java.util.Locale;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.springframework.context.MessageSource;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** All transactions of a user as a table that Excel and similar programs can open. */
@RestController
class ExportController {

    private static final String ALL_TRANSACTIONS = """
            select t.date, c.name as category, t.amount, t.description
            from transactions t
            join categories c on c.id = t.category_id
            where t.user_id = :userId
            order by t.date, t.id
            """;
    /** Tells Excel that the text is UTF-8. */
    private static final String BYTE_ORDER_MARK = "\uFEFF";
    private static final Pattern START_OF_FORMULA = Pattern.compile("[=+\\-@\t\r]");

    private final JdbcClient jdbc;
    private final MessageSource messages;

    ExportController(JdbcClient jdbc, MessageSource messages) {
        this.jdbc = jdbc;
        this.messages = messages;
    }

    private record Row(LocalDate date, String category, BigDecimal amount, String description) {
    }

    /** Where amounts have a decimal comma, Excel expects semicolons between the columns. */
    @GetMapping(path = "/transactions/export", produces = "text/csv;charset=UTF-8")
    String export(@AuthenticationPrincipal CurrentUser user, Locale locale) {
        char decimalPoint = DecimalFormatSymbols.getInstance(locale).getDecimalSeparator();
        String separator = decimalPoint == ',' ? ";" : ",";
        String header = messages.getMessage("export.columns", null, locale).replace(",", separator);
        Stream<String> rows = jdbc.sql(ALL_TRANSACTIONS).param("userId", user.id()).query(Row.class).list().stream()
                .map(row -> String.join(separator,
                        row.date().toString(),
                        text(row.category()),
                        row.amount().toPlainString().replace('.', decimalPoint),
                        text(row.description())));
        return Stream.concat(Stream.of(header), rows)
                .collect(Collectors.joining("\r\n", BYTE_ORDER_MARK, "\r\n"));
    }

    /** The apostrophe keeps a spreadsheet from running a text as a formula. */
    private static String text(String value) {
        String harmless = START_OF_FORMULA.matcher(value).lookingAt() ? "'" + value : value;
        return '"' + harmless.replace("\"", "\"\"") + '"';
    }
}

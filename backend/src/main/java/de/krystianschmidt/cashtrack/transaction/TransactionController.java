package de.krystianschmidt.cashtrack.transaction;

import de.krystianschmidt.cashtrack.account.CurrentUser;
import de.krystianschmidt.cashtrack.category.Category;
import de.krystianschmidt.cashtrack.category.CategoryRepository;
import de.krystianschmidt.cashtrack.category.CategoryResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/transactions")
class TransactionController {

    private final TransactionRepository transactions;
    private final CategoryRepository categories;

    TransactionController(TransactionRepository transactions, CategoryRepository categories) {
        this.transactions = transactions;
        this.categories = categories;
    }

    record TransactionRequest(
            @NotNull UUID categoryId,
            @NotNull LocalDate date,
            @NotNull @Digits(integer = 10, fraction = 2) BigDecimal amount,
            @NotNull @Size(max = 200) String description) {

        @AssertTrue(message = "must not be zero")
        boolean isAmountSet() {
            return amount == null || amount.signum() != 0;
        }
    }

    record TransactionResponse(
            UUID id, CategoryResponse category, LocalDate date, BigDecimal amount, String description) {

        static TransactionResponse of(Transaction transaction, Category category) {
            return new TransactionResponse(transaction.id(), CategoryResponse.of(category), transaction.date(),
                    transaction.amount(), transaction.description());
        }
    }

    @GetMapping
    List<TransactionResponse> list(@AuthenticationPrincipal CurrentUser user, @RequestParam YearMonth month) {
        List<Transaction> found = transactions.findByUserIdAndDateBetweenOrderByDateDescIdDesc(
                user.id(), month.atDay(1), month.atEndOfMonth());
        Map<UUID, Category> categoriesById = categories.findByUserId(user.id()).stream()
                .collect(Collectors.toMap(Category::id, Function.identity()));
        return found.stream()
                .map(transaction -> TransactionResponse.of(
                        transaction, categoriesById.get(transaction.categoryId())))
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    TransactionResponse create(@AuthenticationPrincipal CurrentUser user,
            @Valid @RequestBody TransactionRequest body) {
        return save(null, user, body);
    }

    @PutMapping("/{id}")
    TransactionResponse update(@AuthenticationPrincipal CurrentUser user, @PathVariable UUID id,
            @Valid @RequestBody TransactionRequest body) {
        if (!transactions.existsByIdAndUserId(id, user.id())) {
            throw notFound();
        }
        return save(id, user, body);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        if (transactions.deleteByIdAndUserId(id, user.id()) == 0) {
            throw notFound();
        }
    }

    private TransactionResponse save(UUID id, CurrentUser user, TransactionRequest body) {
        Category category = categories.findByIdAndUserId(body.categoryId(), user.id())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "This category does not exist."));
        Transaction transaction = transactions.save(new Transaction(
                id, user.id(), category.id(), body.date(), body.amount(), body.description().strip()));
        return TransactionResponse.of(transaction, category);
    }

    private static ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "This transaction does not exist any more.");
    }
}

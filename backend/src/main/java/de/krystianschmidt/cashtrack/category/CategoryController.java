package de.krystianschmidt.cashtrack.category;

import de.krystianschmidt.cashtrack.account.CurrentUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/categories")
class CategoryController {

    private final CategoryRepository categories;

    CategoryController(CategoryRepository categories) {
        this.categories = categories;
    }

    record CategoryRequest(
            @NotBlank @Size(max = 50) String name,
            @NotNull @Size(max = 50) @Pattern(regexp = "[a-z0-9-]+") String icon,
            @NotNull @Pattern(regexp = "#[0-9a-fA-F]{6}") String color,
            @Positive @Digits(integer = 10, fraction = 2) BigDecimal budget) {

        Category toCategory(UUID id, UUID userId) {
            return new Category(id, userId, name.strip(), icon, color, budget);
        }
    }

    @GetMapping
    List<CategoryResponse> list(@AuthenticationPrincipal CurrentUser user) {
        return categories.findByUserId(user.id()).stream()
                .map(CategoryResponse::of)
                .sorted(CategoryResponse.BY_NAME)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    CategoryResponse create(@AuthenticationPrincipal CurrentUser user, @Valid @RequestBody CategoryRequest body) {
        return CategoryResponse.of(categories.save(body.toCategory(null, user.id())));
    }

    @PutMapping("/{id}")
    CategoryResponse update(@AuthenticationPrincipal CurrentUser user, @PathVariable UUID id,
            @Valid @RequestBody CategoryRequest body) {
        if (categories.findByIdAndUserId(id, user.id()).isEmpty()) {
            throw notFound();
        }
        return CategoryResponse.of(categories.save(body.toCategory(id, user.id())));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@AuthenticationPrincipal CurrentUser user, @PathVariable UUID id) {
        try {
            if (categories.deleteByIdAndUserId(id, user.id()) == 0) {
                throw notFound();
            }
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This category still has transactions.", e);
        }
    }

    private static ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "This category does not exist any more.");
    }
}

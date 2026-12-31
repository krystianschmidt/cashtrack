package de.krystianschmidt.cashtrack.category;

import java.math.BigDecimal;
import java.text.Collator;
import java.util.Comparator;
import java.util.Locale;
import java.util.UUID;

public record CategoryResponse(UUID id, String name, String icon, String color, BigDecimal budget) {

    /** As in a dictionary. The database would put "eBay" and "Ärzte" behind "Zoo". */
    public static final Comparator<CategoryResponse> BY_NAME =
            Comparator.comparing(CategoryResponse::name, Collator.getInstance(Locale.ROOT));

    public static CategoryResponse of(Category category) {
        return new CategoryResponse(
                category.id(), category.name(), category.icon(), category.color(), category.budget());
    }
}

package de.krystianschmidt.cashtrack.category;

import java.math.BigDecimal;
import java.util.UUID;

public record CategoryResponse(UUID id, String name, String icon, String color, BigDecimal budget) {

    public static CategoryResponse of(Category category) {
        return new CategoryResponse(
                category.id(), category.name(), category.icon(), category.color(), category.budget());
    }
}

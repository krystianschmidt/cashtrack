package de.krystianschmidt.cashtrack.category;

import java.math.BigDecimal;
import java.util.UUID;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

/**
 * @param icon   name of an Ionicon
 * @param color  such as #1a2b3c
 * @param budget planned expenses per month, or null
 */
@Table("categories")
public record Category(@Id UUID id, UUID userId, String name, String icon, String color, BigDecimal budget) {
}

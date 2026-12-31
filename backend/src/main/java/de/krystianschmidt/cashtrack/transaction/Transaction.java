package de.krystianschmidt.cashtrack.transaction;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

/** @param amount negative for expenses, positive for income */
@Table("transactions")
record Transaction(
        @Id UUID id, UUID userId, UUID categoryId, LocalDate date, BigDecimal amount, String description) {
}

package de.krystianschmidt.cashtrack.transaction;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.repository.Repository;

/** Has no method without the ID of the user, so that nobody can reach the data of someone else. */
interface TransactionRepository extends Repository<Transaction, UUID> {

    /** The newest first. Within a day, the IDs are in the order of creation. */
    List<Transaction> findByUserIdAndDateBetweenOrderByDateDescIdDesc(
            UUID userId, LocalDate firstDay, LocalDate lastDay);

    boolean existsByIdAndUserId(UUID id, UUID userId);

    Transaction save(Transaction transaction);

    int deleteByIdAndUserId(UUID id, UUID userId);
}

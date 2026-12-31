package de.krystianschmidt.cashtrack.category;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.repository.Repository;

/** Has no method without the ID of the user, so that nobody can reach the data of someone else. */
public interface CategoryRepository extends Repository<Category, UUID> {

    List<Category> findByUserIdOrderByName(UUID userId);

    Optional<Category> findByIdAndUserId(UUID id, UUID userId);

    Category save(Category category);

    int deleteByIdAndUserId(UUID id, UUID userId);
}

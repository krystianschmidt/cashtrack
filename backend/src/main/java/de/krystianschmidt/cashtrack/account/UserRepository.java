package de.krystianschmidt.cashtrack.account;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.relational.core.sql.LockMode;
import org.springframework.data.relational.repository.Lock;
import org.springframework.data.repository.Repository;

interface UserRepository extends Repository<User, UUID> {

    User save(User user);

    long count();

    Optional<User> findById(UUID id);

    /** Makes parallel requests for the same user wait until the transaction is over. */
    @Lock(LockMode.PESSIMISTIC_WRITE)
    Optional<User> findWithLockById(UUID id);

    Optional<User> findByUsername(String username);
}

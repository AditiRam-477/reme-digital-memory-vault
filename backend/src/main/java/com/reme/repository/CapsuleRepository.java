package com.reme.repository;

import com.reme.entity.Capsule;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/**
 * Capsule Repository — provides CRUD + custom queries.
 */
public interface CapsuleRepository extends JpaRepository<Capsule, Long> {
    List<Capsule> findByUserIdOrderByCreatedAtDesc(Long userId);
}

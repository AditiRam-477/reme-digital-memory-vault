package com.reme.repository;

import com.reme.entity.Reflection;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

/**
 * Reflection Repository.
 */
public interface ReflectionRepository extends JpaRepository<Reflection, Long> {
    Optional<Reflection> findByCapsuleId(Long capsuleId);
}

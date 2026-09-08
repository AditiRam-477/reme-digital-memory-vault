package com.reme.repository;

import com.reme.entity.CapsuleResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

/**
 * Capsule Response Repository.
 */
public interface CapsuleResponseRepository extends JpaRepository<CapsuleResponse, Long> {
    List<CapsuleResponse> findByCapsuleIdOrderByCreatedAtAsc(Long capsuleId);
    List<CapsuleResponse> findByCapsuleIdAndResponseType(Long capsuleId, String responseType);
}

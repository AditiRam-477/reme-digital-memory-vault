package com.reme.service;

import com.reme.dto.CreateReflectionRequest;
import com.reme.entity.Capsule;
import com.reme.entity.Reflection;
import com.reme.repository.CapsuleRepository;
import com.reme.repository.ReflectionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Reflection Service — handles saving and retrieving user reflections.
 */
@Service
public class ReflectionService {

    private final ReflectionRepository reflectionRepo;
    private final CapsuleRepository capsuleRepo;

    public ReflectionService(ReflectionRepository reflectionRepo, CapsuleRepository capsuleRepo) {
        this.reflectionRepo = reflectionRepo;
        this.capsuleRepo = capsuleRepo;
    }

    /**
     * Create or update a reflection for a capsule (upsert).
     */
    @Transactional
    public Reflection saveReflection(Long capsuleId, CreateReflectionRequest request, Long userId) {
        Capsule capsule = capsuleRepo.findById(capsuleId)
                .orElseThrow(() -> new IllegalArgumentException("Capsule not found"));

        if (!capsule.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Access denied");
        }

        Reflection reflection = reflectionRepo.findByCapsuleId(capsuleId)
                .orElseGet(() -> {
                    Reflection r = new Reflection();
                    r.setCapsule(capsule);
                    return r;
                });

        reflection.setContent(request.getContent());
        reflection.setGrowthScore(request.getGrowthScore());
        return reflectionRepo.save(reflection);
    }

    /**
     * Get all reflections for a user.
     */
    @Transactional
    public List<Reflection> getReflections(Long userId) {
        return reflectionRepo.findAll().stream()
                .filter(r -> r.getCapsule().getUser().getId().equals(userId))
                .toList();
    }
}

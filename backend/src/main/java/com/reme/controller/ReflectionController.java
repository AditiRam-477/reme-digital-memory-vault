package com.reme.controller;

import com.reme.dto.CreateReflectionRequest;
import com.reme.entity.Reflection;
import com.reme.service.ReflectionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Reflection Controller.
 *
 * Endpoints:
 *   GET  /api/reflections           — list user's reflections
 *   POST /api/reflections/{capsuleId} — create or update a reflection
 */
@RestController
@RequestMapping("/api/reflections")
public class ReflectionController {

    private final ReflectionService reflectionService;

    public ReflectionController(ReflectionService reflectionService) {
        this.reflectionService = reflectionService;
    }

    @GetMapping
    public ResponseEntity<List<Reflection>> getReflections(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        List<Reflection> reflections = reflectionService.getReflections(userId);
        return ResponseEntity.ok(reflections);
    }

    @PostMapping("/{capsuleId}")
    public ResponseEntity<?> saveReflection(@PathVariable Long capsuleId,
                                            @Valid @RequestBody CreateReflectionRequest request,
                                            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        try {
            Reflection reflection = reflectionService.saveReflection(capsuleId, request, userId);
            return ResponseEntity.ok(reflection);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}

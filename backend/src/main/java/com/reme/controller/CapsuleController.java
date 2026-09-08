package com.reme.controller;

import com.reme.dto.CreateCapsuleRequest;
import com.reme.dto.PresentResponsesRequest;
import com.reme.entity.Capsule;
import com.reme.service.CapsuleService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Capsule Controller — the core REST API for memory capsules.
 *
 * Endpoints:
 *   GET    /api/capsules              — list user's capsules
 *   POST   /api/capsules              — create a new capsule
 *   GET    /api/capsules/{id}         — get a single capsule with details
 *   PUT    /api/capsules/{id}         — update a capsule
 *   DELETE /api/capsules/{id}         — delete a capsule
 *   POST   /api/capsules/{id}/responses — save present-time responses
 *   PUT    /api/capsules/{id}/open    — mark capsule as opened
 */
@RestController
@RequestMapping("/api/capsules")
public class CapsuleController {

    private final CapsuleService capsuleService;

    public CapsuleController(CapsuleService capsuleService) {
        this.capsuleService = capsuleService;
    }

    @GetMapping
    public ResponseEntity<List<Capsule>> getCapsules(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        List<Capsule> capsules = capsuleService.getCapsules(userId);
        return ResponseEntity.ok(capsules);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCapsule(@PathVariable Long id, Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        try {
            Capsule capsule = capsuleService.getCapsule(id, userId);
            return ResponseEntity.ok(capsule);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> createCapsule(@Valid @RequestBody CreateCapsuleRequest request,
                                           Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        try {
            Capsule capsule = capsuleService.createCapsule(request, userId);
            return ResponseEntity.ok(capsule);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCapsule(@PathVariable Long id, Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        try {
            capsuleService.deleteCapsule(id, userId);
            return ResponseEntity.ok(Map.of("message", "Capsule deleted"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/{id}/responses")
    public ResponseEntity<?> savePresentResponses(@PathVariable Long id,
                                                  @RequestBody PresentResponsesRequest request,
                                                  Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        try {
            capsuleService.savePresentResponses(id, request, userId);
            return ResponseEntity.ok(Map.of("message", "Responses saved"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}/open")
    public ResponseEntity<?> markOpened(@PathVariable Long id, Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        try {
            capsuleService.markOpened(id, userId);
            return ResponseEntity.ok(Map.of("message", "Capsule opened"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}

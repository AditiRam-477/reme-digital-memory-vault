package com.reme.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Reflection — a user's reflection after opening a capsule.
 * Includes a growth score (1-10) and free-text content.
 */
@Entity
@Table(name = "reflections")
public class Reflection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "capsule_id", unique = true)
    private Capsule capsule;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "growth_score", nullable = false)
    private int growthScore = 5;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    // ---- Constructors ----

    public Reflection() {}

    // ---- Getters & Setters ----

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Capsule getCapsule() { return capsule; }
    public void setCapsule(Capsule capsule) { this.capsule = capsule; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public int getGrowthScore() { return growthScore; }
    public void setGrowthScore(int growthScore) { this.growthScore = growthScore; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

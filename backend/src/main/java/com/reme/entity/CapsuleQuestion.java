package com.reme.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * CapsuleQuestion — a question the user answers when creating a capsule
 * and again when opening it. Used for the "Past Me vs Present Me" feature.
 */
@Entity
@Table(name = "capsule_questions")
public class CapsuleQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "capsule_id", nullable = false)
    private Capsule capsule;

    @Column(name = "question_text", nullable = false, columnDefinition = "TEXT")
    private String questionText;

    @Column(name = "is_custom", nullable = false)
    private boolean custom;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    // ---- Constructors ----

    public CapsuleQuestion() {}

    public CapsuleQuestion(String questionText, boolean isCustom) {
        this.questionText = questionText;
        this.custom = isCustom;
    }

    // ---- Getters & Setters ----

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Capsule getCapsule() { return capsule; }
    public void setCapsule(Capsule capsule) { this.capsule = capsule; }

    public String getQuestionText() { return questionText; }
    public void setQuestionText(String questionText) { this.questionText = questionText; }

    public boolean isCustom() { return custom; }
    public void setCustom(boolean custom) { this.custom = custom; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

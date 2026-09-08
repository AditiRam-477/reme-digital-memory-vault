package com.reme.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * CapsuleResponse — a user's answer to a capsule question.
 *
 * responseType:
 *   "past"    — original answer given at capsule creation time
 *   "present" — answer given when opening the capsule (unlock experience)
 */
@Entity
@Table(name = "capsule_responses")
public class CapsuleResponse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "capsule_id", nullable = false)
    private Capsule capsule;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id", nullable = false)
    private CapsuleQuestion question;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String answer;

    @Column(name = "response_type", nullable = false)
    private String responseType = "past"; // "past" or "present"

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    // ---- Constructors ----

    public CapsuleResponse() {}

    // ---- Getters & Setters ----

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Capsule getCapsule() { return capsule; }
    public void setCapsule(Capsule capsule) { this.capsule = capsule; }

    public CapsuleQuestion getQuestion() { return question; }
    public void setQuestion(CapsuleQuestion question) { this.question = question; }

    public String getAnswer() { return answer; }
    public void setAnswer(String answer) { this.answer = answer; }

    public String getResponseType() { return responseType; }
    public void setResponseType(String responseType) { this.responseType = responseType; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

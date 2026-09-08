package com.reme.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Capsule entity — the core memory capsule.
 *
 * A capsule is created by a user, locked until the unlock date,
 * and contains the memory message plus metadata (mood, category, tags, etc.).
 *
 * Status values:
 *   "locked" — before the unlock date
 *   "opened" — after the user has gone through the unlock experience
 */
@Entity
@Table(name = "capsules")
public class Capsule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    private String mood;
    private String category;

    @Column(columnDefinition = "VARCHAR(500)")
    private String tags; // comma-separated tags

    private String location;

    @Column(name = "photo_url")
    private String photoUrl;

    private String song;

    @Column(columnDefinition = "TEXT")
    private String quote;

    @Column(name = "unlock_date", nullable = false)
    private LocalDate unlockDate;

    @Column(nullable = false)
    private String status = "locked";

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "capsule", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("createdAt ASC")
    private List<CapsuleQuestion> questions;

    // ---- Constructors ----

    public Capsule() {}

    // ---- Getters & Setters ----

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getMood() { return mood; }
    public void setMood(String mood) { this.mood = mood; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getTags() { return tags; }
    public void setTags(String tags) { this.tags = tags; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public String getSong() { return song; }
    public void setSong(String song) { this.song = song; }

    public String getQuote() { return quote; }
    public void setQuote(String quote) { this.quote = quote; }

    public LocalDate getUnlockDate() { return unlockDate; }
    public void setUnlockDate(LocalDate unlockDate) { this.unlockDate = unlockDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public List<CapsuleQuestion> getQuestions() { return questions; }
    public void setQuestions(List<CapsuleQuestion> questions) { this.questions = questions; }
}

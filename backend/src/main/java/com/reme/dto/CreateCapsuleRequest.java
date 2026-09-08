package com.reme.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;

/**
 * Create Capsule request DTO.
 *
 * Contains all capsule fields plus the questions and the user's
 * original ("past") answers to those questions.
 */
public class CreateCapsuleRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Message is required")
    private String message;

    private String mood;
    private String category;
    private List<String> tags;
    private String location;
    private String photoUrl;
    private String song;
    private String quote;

    @NotNull(message = "Unlock date is required")
    private LocalDate unlockDate;

    private List<QuestionDTO> questions;
    private List<ResponseDTO> pastResponses;

    // ---- Nested DTOs ----

    public static class QuestionDTO {
        private String questionText;
        private boolean isCustom;

        public String getQuestionText() { return questionText; }
        public void setQuestionText(String questionText) { this.questionText = questionText; }

        public boolean isCustom() { return isCustom; }
        public void setCustom(boolean custom) { this.custom = custom; }
    }

    public static class ResponseDTO {
        private String questionText;
        private String answer;

        public String getQuestionText() { return questionText; }
        public void setQuestionText(String questionText) { this.questionText = questionText; }

        public String getAnswer() { return answer; }
        public void setAnswer(String answer) { this.answer = answer; }
    }

    // ---- Getters & Setters ----

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getMood() { return mood; }
    public void setMood(String mood) { this.mood = mood; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public List<String> getTags() { return tags; }
    public void setTags(List<String> tags) { this.tags = tags; }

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

    public List<QuestionDTO> getQuestions() { return questions; }
    public void setQuestions(List<QuestionDTO> questions) { this.questions = questions; }

    public List<ResponseDTO> getPastResponses() { return pastResponses; }
    public void setPastResponses(List<ResponseDTO> pastResponses) { this.pastResponses = pastResponses; }
}

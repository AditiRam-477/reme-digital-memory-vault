package com.reme.dto;

import java.util.List;

/**
 * Save Present Responses DTO.
 *
 * Used when a user opens a capsule and answers the same questions again.
 * Each response contains the question ID and the new answer.
 */
public class PresentResponsesRequest {

    private List<PresentResponseDTO> responses;

    public static class PresentResponseDTO {
        private Long questionId;
        private String answer;

        public Long getQuestionId() { return questionId; }
        public void setQuestionId(Long questionId) { this.questionId = questionId; }

        public String getAnswer() { return answer; }
        public void setAnswer(String answer) { this.answer = answer; }
    }

    public List<PresentResponseDTO> getResponses() { return responses; }
    public void setResponses(List<PresentResponseDTO> responses) { this.responses = responses; }
}

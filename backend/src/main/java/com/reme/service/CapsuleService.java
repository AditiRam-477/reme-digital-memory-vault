package com.reme.service;

import com.reme.dto.CreateCapsuleRequest;
import com.reme.dto.CreateCapsuleRequest.QuestionDTO;
import com.reme.dto.CreateCapsuleRequest.ResponseDTO;
import com.reme.dto.PresentResponsesRequest;
import com.reme.entity.*;
import com.reme.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Capsule Service — core business logic for memory capsules.
 *
 * Responsibilities:
 *   - Create capsules with questions and past responses
 *   - Retrieve capsules (with questions, responses, reflections)
 *   - Save present-time responses (unlock experience)
 *   - Mark capsules as opened
 *   - Delete capsules
 */
@Service
public class CapsuleService {

    private final CapsuleRepository capsuleRepo;
    private final CapsuleQuestionRepository questionRepo;
    private final CapsuleResponseRepository responseRepo;
    private final UserRepository userRepo;

    public CapsuleService(CapsuleRepository capsuleRepo,
                          CapsuleQuestionRepository questionRepo,
                          CapsuleResponseRepository responseRepo,
                          UserRepository userRepo) {
        this.capsuleRepo = capsuleRepo;
        this.questionRepo = questionRepo;
        this.responseRepo = responseRepo;
        this.userRepo = userRepo;
    }

    /**
     * Get all capsules for a user (without message content if locked).
     */
    @Transactional
    public List<Capsule> getCapsules(Long userId) {
        return capsuleRepo.findByUserIdOrderByCreatedAtDesc(userId);
    }

    /**
     * Get a single capsule with all related data.
     */
    @Transactional
    public Capsule getCapsule(Long capsuleId, Long userId) {
        Capsule capsule = capsuleRepo.findById(capsuleId)
                .orElseThrow(() -> new IllegalArgumentException("Capsule not found"));
        if (!capsule.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Access denied");
        }
        return capsule;
    }

    /**
     * Compute the effective status: "locked", "ready", or "opened".
     *   - "opened" if the DB status is "opened"
     *   - "ready" if today >= unlockDate but not yet opened
     *   - "locked" if today < unlockDate
     */
    public String getEffectiveStatus(Capsule capsule) {
        if ("opened".equals(capsule.getStatus())) {
            return "opened";
        }
        if (!LocalDate.now().isBefore(capsule.getUnlockDate())) {
            return "ready";
        }
        return "locked";
    }

    /**
     * Create a new capsule with questions and past responses.
     */
    @Transactional
    public Capsule createCapsule(CreateCapsuleRequest request, Long userId) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Capsule capsule = new Capsule();
        capsule.setUser(user);
        capsule.setTitle(request.getTitle());
        capsule.setMessage(request.getMessage());
        capsule.setMood(request.getMood());
        capsule.setCategory(request.getCategory());
        capsule.setLocation(request.getLocation());
        capsule.setPhotoUrl(request.getPhotoUrl());
        capsule.setSong(request.getSong());
        capsule.setQuote(request.getQuote());
        capsule.setUnlockDate(request.getUnlockDate());
        capsule.setStatus("locked");

        // Tags: store as comma-separated string
        if (request.getTags() != null && !request.getTags().isEmpty()) {
            capsule.setTags(String.join(",", request.getTags()));
        }

        capsule = capsuleRepo.save(capsule);

        // Create questions
        if (request.getQuestions() != null) {
            for (QuestionDTO qDto : request.getQuestions()) {
                CapsuleQuestion question = new CapsuleQuestion(qDto.getQuestionText(), qDto.isCustom());
                question.setCapsule(capsule);
                questionRepo.save(question);
            }
        }

        // Create past responses — match by question text
        if (request.getPastResponses() != null && request.getQuestions() != null) {
            // Build a map of questionText -> questionId
            java.util.Map<String, Long> qMap = new java.util.HashMap<>();
            for (CapsuleQuestion q : questionRepo.findAll()) {
                if (q.getCapsule().getId().equals(capsule.getId())) {
                    qMap.put(q.getQuestionText(), q.getId());
                }
            }
            for (ResponseDTO rDto : request.getPastResponses()) {
                Long qId = qMap.get(rDto.getQuestionText());
                if (qId != null) {
                    CapsuleResponse response = new CapsuleResponse();
                    response.setCapsule(capsule);
                    response.setQuestion(questionRepo.findById(qId).orElse(null));
                    response.setAnswer(rDto.getAnswer());
                    response.setResponseType("past");
                    responseRepo.save(response);
                }
            }
        }

        return capsule;
    }

    /**
     * Save present-time responses (given during the unlock experience).
     */
    @Transactional
    public void savePresentResponses(Long capsuleId, PresentResponsesRequest request, Long userId) {
        Capsule capsule = getCapsule(capsuleId, userId);

        if (request.getResponses() == null) return;

        for (PresentResponsesRequest.PresentResponseDTO r : request.getResponses()) {
            CapsuleQuestion question = questionRepo.findById(r.getQuestionId())
                    .orElseThrow(() -> new IllegalArgumentException("Question not found: " + r.getQuestionId()));

            CapsuleResponse response = new CapsuleResponse();
            response.setCapsule(capsule);
            response.setQuestion(question);
            response.setAnswer(r.getAnswer());
            response.setResponseType("present");
            responseRepo.save(response);
        }
    }

    /**
     * Mark a capsule as opened (after the unlock experience is complete).
     */
    @Transactional
    public void markOpened(Long capsuleId, Long userId) {
        Capsule capsule = getCapsule(capsuleId, userId);
        capsule.setStatus("opened");
        capsuleRepo.save(capsule);
    }

    /**
     * Delete a capsule and all related data.
     */
    @Transactional
    public void deleteCapsule(Long capsuleId, Long userId) {
        Capsule capsule = getCapsule(capsuleId, userId);
        capsuleRepo.delete(capsule);
    }
}

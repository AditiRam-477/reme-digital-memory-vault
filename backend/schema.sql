-- ============================================
-- RE:ME — Digital Memory Vault
-- MySQL Database Schema
-- ============================================
--
-- Create the database first, then run this script:
--   mysql -u root -p < schema.sql
--
-- Or paste into MySQL Workbench / phpMyAdmin.

CREATE DATABASE IF NOT EXISTS reme_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE reme_db;

-- ---- USERS ----
CREATE TABLE IF NOT EXISTS users (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    email           VARCHAR(255) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    display_name    VARCHAR(255) NOT NULL,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---- CAPSULES ----
CREATE TABLE IF NOT EXISTS capsules (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT NOT NULL,
    title           VARCHAR(500) NOT NULL,
    message         TEXT NOT NULL,
    mood            VARCHAR(50),
    category        VARCHAR(50),
    tags            VARCHAR(500),
    location        VARCHAR(255),
    photo_url       VARCHAR(1000),
    song            VARCHAR(255),
    quote           TEXT,
    unlock_date     DATE NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'locked',
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---- CAPSULE_QUESTIONS ----
CREATE TABLE IF NOT EXISTS capsule_questions (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    capsule_id      BIGINT NOT NULL,
    question_text   TEXT NOT NULL,
    is_custom       BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (capsule_id) REFERENCES capsules(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---- CAPSULE_RESPONSES ----
CREATE TABLE IF NOT EXISTS capsule_responses (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    capsule_id      BIGINT NOT NULL,
    question_id     BIGINT NOT NULL,
    answer          TEXT NOT NULL,
    response_type   VARCHAR(20) NOT NULL DEFAULT 'past',
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (capsule_id) REFERENCES capsules(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES capsule_questions(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---- REFLECTIONS ----
CREATE TABLE IF NOT EXISTS reflections (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    capsule_id      BIGINT UNIQUE,
    content         TEXT NOT NULL,
    growth_score    INT NOT NULL DEFAULT 5,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (capsule_id) REFERENCES capsules(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---- INDEXES ----
CREATE INDEX idx_capsules_user_id ON capsules(user_id);
CREATE INDEX idx_capsules_unlock_date ON capsules(unlock_date);
CREATE INDEX idx_questions_capsule_id ON capsule_questions(capsule_id);
CREATE INDEX idx_responses_capsule_id ON capsule_responses(capsule_id);
CREATE INDEX idx_responses_question_id ON capsule_responses(question_id);
CREATE INDEX idx_reflections_capsule_id ON reflections(capsule_id);

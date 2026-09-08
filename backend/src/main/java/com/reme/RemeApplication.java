package com.reme;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * RE:ME — Digital Memory Vault
 * Spring Boot Application Entry Point.
 *
 * Tagline: "Lock a moment. Meet your future self."
 *
 * Architecture:
 *   Frontend (HTML/CSS/JS)
 *       ↓ REST API
 *   Controllers (this project)
 *       ↓
 *   Service Layer
 *       ↓
 *   Repository Layer (Spring Data JPA)
 *       ↓
 *   JPA / Hibernate
 *       ↓
 *   MySQL Database
 */
@SpringBootApplication
public class RemeApplication {

    public static void main(String[] args) {
        SpringApplication.run(RemeApplication.class, args);
    }
}

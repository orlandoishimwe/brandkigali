package com.brandkigali.backend.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "enquiry")
public class Enquiry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String email;
    private String message;
    private String status = "NEW";
    private Instant createdAt = Instant.now();
    private Instant emailSentAt;

    protected Enquiry() { }

    public Enquiry(String name, String email, String message) {
        this.name = name;
        this.email = email;
        this.message = message;
    }

    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getMessage() { return message; }
    public String getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getEmailSentAt() { return emailSentAt; }
    public void setStatus(String status) { this.status = status; }
    public void markEmailSent() { this.emailSentAt = Instant.now(); }

    public Long getId() { return id; }
}

package com.brandkigali.backend.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "admin_user")
public class AdminUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String email;
    private String passwordHash;
    private Instant createdAt = Instant.now();

    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }

    public Long getId() { return id; }
}

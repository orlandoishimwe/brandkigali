package com.brandkigali.backend.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "client")
public class Client {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String logoUrl;
    private int sortOrder;
    private boolean published = true;

    public String getName() { return name; }
    public String getLogoUrl() { return logoUrl; }

    public Long getId() { return id; }
}

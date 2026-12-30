package com.brandkigali.backend.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "service")
public class ServiceItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String category;
    private int sortOrder;
    private boolean published = true;

    public String getName() { return name; }
    public String getCategory() { return category; }

    public Long getId() { return id; }
}

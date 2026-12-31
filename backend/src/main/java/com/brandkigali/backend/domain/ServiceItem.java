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

    public void update(String name, String category, int sortOrder, boolean published) {
        this.name = name;
        this.category = category;
        this.sortOrder = sortOrder;
        this.published = published;
    }

    public String getName() { return name; }
    public String getCategory() { return category; }
    public int getSortOrder() { return sortOrder; }
    public boolean isPublished() { return published; }

    public Long getId() { return id; }
}

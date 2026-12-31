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

    public void update(String name, String logoUrl, int sortOrder, boolean published) {
        this.name = name;
        this.logoUrl = logoUrl;
        this.sortOrder = sortOrder;
        this.published = published;
    }

    public String getName() { return name; }
    public String getLogoUrl() { return logoUrl; }
    public int getSortOrder() { return sortOrder; }
    public boolean isPublished() { return published; }

    public Long getId() { return id; }
}

package com.brandkigali.backend.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "project")
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String slug;
    private String title;
    private String summary;
    private String imageUrl;
    private String videoUrl;
    private int sortOrder;
    private boolean published = true;

    public String getSlug() { return slug; }
    public String getTitle() { return title; }
    public String getSummary() { return summary; }
    public String getImageUrl() { return imageUrl; }
    public String getVideoUrl() { return videoUrl; }

    public Long getId() { return id; }
}

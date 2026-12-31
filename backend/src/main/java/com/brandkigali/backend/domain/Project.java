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

    public void update(String slug, String title, String summary, String imageUrl, String videoUrl,
                       int sortOrder, boolean published) {
        this.slug = slug;
        this.title = title;
        this.summary = summary;
        this.imageUrl = imageUrl;
        this.videoUrl = videoUrl;
        this.sortOrder = sortOrder;
        this.published = published;
    }

    public String getSlug() { return slug; }
    public String getTitle() { return title; }
    public String getSummary() { return summary; }
    public String getImageUrl() { return imageUrl; }
    public String getVideoUrl() { return videoUrl; }
    public int getSortOrder() { return sortOrder; }
    public boolean isPublished() { return published; }

    public Long getId() { return id; }
}

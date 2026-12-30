package com.brandkigali.backend.repository;

import com.brandkigali.backend.domain.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByPublishedTrueOrderBySortOrderAsc();
}

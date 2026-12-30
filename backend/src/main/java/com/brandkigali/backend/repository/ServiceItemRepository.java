package com.brandkigali.backend.repository;

import com.brandkigali.backend.domain.ServiceItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ServiceItemRepository extends JpaRepository<ServiceItem, Long> {
    List<ServiceItem> findByPublishedTrueOrderBySortOrderAsc();
}

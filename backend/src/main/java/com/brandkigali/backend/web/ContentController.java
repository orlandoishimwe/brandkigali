package com.brandkigali.backend.web;

import com.brandkigali.backend.repository.ClientRepository;
import com.brandkigali.backend.repository.ProjectRepository;
import com.brandkigali.backend.repository.ServiceItemRepository;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Public, read-only content. Only published rows are returned. */
@RestController
@RequestMapping("/api")
public class ContentController {

    record ProjectView(String id, String title, String summary, String image, String video) { }
    record ServiceView(String name, String category) { }
    record ClientView(String name, String logo) { }

    private final ProjectRepository projects;
    private final ServiceItemRepository services;
    private final ClientRepository clients;

    public ContentController(ProjectRepository projects, ServiceItemRepository services, ClientRepository clients) {
        this.projects = projects;
        this.services = services;
        this.clients = clients;
    }

    @GetMapping("/projects")
    public List<ProjectView> projects() {
        return projects.findByPublishedTrueOrderBySortOrderAsc().stream()
                .map(p -> new ProjectView(p.getSlug(), p.getTitle(), p.getSummary(), p.getImageUrl(), p.getVideoUrl()))
                .toList();
    }

    @GetMapping("/services")
    public List<ServiceView> services() {
        return services.findByPublishedTrueOrderBySortOrderAsc().stream()
                .map(s -> new ServiceView(s.getName(), s.getCategory()))
                .toList();
    }

    @GetMapping("/clients")
    public List<ClientView> clients() {
        return clients.findByPublishedTrueOrderBySortOrderAsc().stream()
                .map(c -> new ClientView(c.getName(), c.getLogoUrl()))
                .toList();
    }
}

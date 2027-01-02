package com.brandkigali.backend.web;

import com.brandkigali.backend.domain.AuditEntry;
import com.brandkigali.backend.domain.Client;
import com.brandkigali.backend.domain.Enquiry;
import com.brandkigali.backend.domain.Project;
import com.brandkigali.backend.domain.ServiceItem;
import com.brandkigali.backend.repository.AuditEntryRepository;
import com.brandkigali.backend.repository.ClientRepository;
import com.brandkigali.backend.repository.EnquiryRepository;
import com.brandkigali.backend.repository.ProjectRepository;
import com.brandkigali.backend.repository.ServiceItemRepository;
import com.brandkigali.backend.service.AuditService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.security.Principal;
import java.util.List;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** Everything here needs an admin login (see SecurityConfig). */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    record ProjectForm(
            @NotBlank @Size(max = 80) @Pattern(regexp = "[a-z0-9-]+") String slug,
            @NotBlank @Size(max = 120) String title,
            @NotBlank @Size(max = 500) String summary,
            @Size(max = 500) @Pattern(regexp = Input.MEDIA) String imageUrl,
            @Size(max = 500) @Pattern(regexp = Input.MEDIA) String videoUrl,
            @Min(0) @Max(10000) int sortOrder, boolean published) {

        ProjectForm {
            title = Input.line(title);
            summary = Input.line(summary);
            imageUrl = Input.line(imageUrl);
            videoUrl = Input.line(videoUrl);
        }
    }

    record ServiceForm(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Pattern(regexp = "Strategy|Design|Growth") String category,
            @Min(0) @Max(10000) int sortOrder, boolean published) {

        ServiceForm {
            name = Input.line(name);
        }
    }

    record ClientForm(
            @NotBlank @Size(max = 160) String name,
            @Size(max = 500) @Pattern(regexp = Input.MEDIA) String logoUrl,
            @Min(0) @Max(10000) int sortOrder, boolean published) {

        ClientForm {
            name = Input.line(name);
            logoUrl = Input.line(logoUrl);
        }
    }

    record StatusForm(@NotBlank @Pattern(regexp = "NEW|READ|ANSWERED") String status) { }

    private final ProjectRepository projects;
    private final ServiceItemRepository services;
    private final ClientRepository clients;
    private final EnquiryRepository enquiries;

    private final AuditEntryRepository auditEntries;
    private final AuditService audit;

    public AdminController(ProjectRepository projects, ServiceItemRepository services,
            ClientRepository clients, EnquiryRepository enquiries,
            AuditEntryRepository auditEntries, AuditService audit) {
        this.auditEntries = auditEntries;
        this.audit = audit;
        this.projects = projects;
        this.services = services;
        this.clients = clients;
        this.enquiries = enquiries;
    }

    @GetMapping("/me")
    public Map<String, String> me(Principal principal) {
        return Map.of("email", principal.getName());
    }

    /** Newest first, 50 per page. There are deliberately no routes to change entries. */
    @GetMapping("/audit")
    public List<AuditEntry> audit(@RequestParam(defaultValue = "0") int page) {
        return auditEntries.findAll(PageRequest.of(Math.clamp(page, 0, 10_000), 50,
                Sort.by(Sort.Direction.DESC, "id"))).getContent();
    }

    @GetMapping("/enquiries")
    public List<Enquiry> enquiries() {
        return enquiries.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    @Transactional
    @PutMapping("/enquiries/{id}")
    public Enquiry setStatus(@PathVariable Long id, @Valid @RequestBody StatusForm form) {
        Enquiry enquiry = find(enquiries, id);
        enquiry.setStatus(form.status());
        audit.record("UPDATE", "enquiry", id, "status " + form.status());
        return enquiries.save(enquiry);
    }

    @Transactional
    @DeleteMapping("/enquiries/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteEnquiry(@PathVariable Long id) {
        enquiries.delete(find(enquiries, id));
        audit.record("DELETE", "enquiry", id, null);
    }

    @GetMapping("/projects")
    public List<Project> projects() {
        return projects.findAll(Sort.by("sortOrder"));
    }

    @Transactional
    @PostMapping("/projects")
    @ResponseStatus(HttpStatus.CREATED)
    public Project addProject(@Valid @RequestBody ProjectForm form) {
        Project saved = save(new Project(), form);
        audit.record("CREATE", "project", saved.getId(), saved.getTitle());
        return saved;
    }

    @Transactional
    @PutMapping("/projects/{id}")
    public Project editProject(@PathVariable Long id, @Valid @RequestBody ProjectForm form) {
        Project saved = save(find(projects, id), form);
        audit.record("UPDATE", "project", id, saved.getTitle());
        return saved;
    }

    @Transactional
    @DeleteMapping("/projects/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProject(@PathVariable Long id) {
        Project item = find(projects, id);
        projects.delete(item);
        audit.record("DELETE", "project", id, item.getTitle());
    }

    @GetMapping("/services")
    public List<ServiceItem> services() {
        return services.findAll(Sort.by("sortOrder"));
    }

    @Transactional
    @PostMapping("/services")
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceItem addService(@Valid @RequestBody ServiceForm form) {
        ServiceItem saved = save(new ServiceItem(), form);
        audit.record("CREATE", "service", saved.getId(), saved.getName());
        return saved;
    }

    @Transactional
    @PutMapping("/services/{id}")
    public ServiceItem editService(@PathVariable Long id, @Valid @RequestBody ServiceForm form) {
        ServiceItem saved = save(find(services, id), form);
        audit.record("UPDATE", "service", id, saved.getName());
        return saved;
    }

    @Transactional
    @DeleteMapping("/services/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteService(@PathVariable Long id) {
        ServiceItem item = find(services, id);
        services.delete(item);
        audit.record("DELETE", "service", id, item.getName());
    }

    @GetMapping("/clients")
    public List<Client> clients() {
        return clients.findAll(Sort.by("sortOrder"));
    }

    @Transactional
    @PostMapping("/clients")
    @ResponseStatus(HttpStatus.CREATED)
    public Client addClient(@Valid @RequestBody ClientForm form) {
        Client saved = save(new Client(), form);
        audit.record("CREATE", "client", saved.getId(), saved.getName());
        return saved;
    }

    @Transactional
    @PutMapping("/clients/{id}")
    public Client editClient(@PathVariable Long id, @Valid @RequestBody ClientForm form) {
        Client saved = save(find(clients, id), form);
        audit.record("UPDATE", "client", id, saved.getName());
        return saved;
    }

    @Transactional
    @DeleteMapping("/clients/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteClient(@PathVariable Long id) {
        Client item = find(clients, id);
        clients.delete(item);
        audit.record("DELETE", "client", id, item.getName());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public void duplicate() { }

    private Project save(Project p, ProjectForm f) {
        p.update(f.slug(), f.title(), f.summary(), blankToNull(f.imageUrl()),
                blankToNull(f.videoUrl()), f.sortOrder(), f.published());
        return projects.saveAndFlush(p);
    }

    private ServiceItem save(ServiceItem s, ServiceForm f) {
        s.update(f.name(), f.category(), f.sortOrder(), f.published());
        return services.saveAndFlush(s);
    }

    private Client save(Client c, ClientForm f) {
        c.update(f.name(), blankToNull(f.logoUrl()), f.sortOrder(), f.published());
        return clients.saveAndFlush(c);
    }

    private static <T> T find(JpaRepository<T, Long> repository, Long id) {
        return repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value;
    }
}

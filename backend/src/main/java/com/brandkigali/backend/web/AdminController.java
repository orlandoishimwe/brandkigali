package com.brandkigali.backend.web;

import com.brandkigali.backend.domain.Client;
import com.brandkigali.backend.domain.Enquiry;
import com.brandkigali.backend.domain.Project;
import com.brandkigali.backend.domain.ServiceItem;
import com.brandkigali.backend.repository.ClientRepository;
import com.brandkigali.backend.repository.EnquiryRepository;
import com.brandkigali.backend.repository.ProjectRepository;
import com.brandkigali.backend.repository.ServiceItemRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.security.Principal;
import java.util.List;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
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
            @Size(max = 500) String imageUrl,
            @Size(max = 500) String videoUrl,
            int sortOrder, boolean published) { }

    record ServiceForm(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Pattern(regexp = "Strategy|Design|Growth") String category,
            int sortOrder, boolean published) { }

    record ClientForm(
            @NotBlank @Size(max = 160) String name,
            @Size(max = 500) String logoUrl,
            int sortOrder, boolean published) { }

    record StatusForm(@NotBlank @Pattern(regexp = "NEW|READ|ANSWERED") String status) { }

    private final ProjectRepository projects;
    private final ServiceItemRepository services;
    private final ClientRepository clients;
    private final EnquiryRepository enquiries;

    public AdminController(ProjectRepository projects, ServiceItemRepository services,
            ClientRepository clients, EnquiryRepository enquiries) {
        this.projects = projects;
        this.services = services;
        this.clients = clients;
        this.enquiries = enquiries;
    }

    @GetMapping("/me")
    public Map<String, String> me(Principal principal) {
        return Map.of("email", principal.getName());
    }

    @GetMapping("/enquiries")
    public List<Enquiry> enquiries() {
        return enquiries.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    @PutMapping("/enquiries/{id}")
    public Enquiry setStatus(@PathVariable Long id, @Valid @RequestBody StatusForm form) {
        Enquiry enquiry = find(enquiries, id);
        enquiry.setStatus(form.status());
        return enquiries.save(enquiry);
    }

    @DeleteMapping("/enquiries/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteEnquiry(@PathVariable Long id) {
        enquiries.delete(find(enquiries, id));
    }

    @GetMapping("/projects")
    public List<Project> projects() {
        return projects.findAll(Sort.by("sortOrder"));
    }

    @PostMapping("/projects")
    @ResponseStatus(HttpStatus.CREATED)
    public Project addProject(@Valid @RequestBody ProjectForm form) {
        return save(new Project(), form);
    }

    @PutMapping("/projects/{id}")
    public Project editProject(@PathVariable Long id, @Valid @RequestBody ProjectForm form) {
        return save(find(projects, id), form);
    }

    @DeleteMapping("/projects/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProject(@PathVariable Long id) {
        projects.delete(find(projects, id));
    }

    @GetMapping("/services")
    public List<ServiceItem> services() {
        return services.findAll(Sort.by("sortOrder"));
    }

    @PostMapping("/services")
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceItem addService(@Valid @RequestBody ServiceForm form) {
        return save(new ServiceItem(), form);
    }

    @PutMapping("/services/{id}")
    public ServiceItem editService(@PathVariable Long id, @Valid @RequestBody ServiceForm form) {
        return save(find(services, id), form);
    }

    @DeleteMapping("/services/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteService(@PathVariable Long id) {
        services.delete(find(services, id));
    }

    @GetMapping("/clients")
    public List<Client> clients() {
        return clients.findAll(Sort.by("sortOrder"));
    }

    @PostMapping("/clients")
    @ResponseStatus(HttpStatus.CREATED)
    public Client addClient(@Valid @RequestBody ClientForm form) {
        return save(new Client(), form);
    }

    @PutMapping("/clients/{id}")
    public Client editClient(@PathVariable Long id, @Valid @RequestBody ClientForm form) {
        return save(find(clients, id), form);
    }

    @DeleteMapping("/clients/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteClient(@PathVariable Long id) {
        clients.delete(find(clients, id));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public void duplicate() { }

    private Project save(Project p, ProjectForm f) {
        p.update(f.slug(), f.title().strip(), f.summary().strip(), blankToNull(f.imageUrl()),
                blankToNull(f.videoUrl()), f.sortOrder(), f.published());
        return projects.save(p);
    }

    private ServiceItem save(ServiceItem s, ServiceForm f) {
        s.update(f.name().strip(), f.category(), f.sortOrder(), f.published());
        return services.save(s);
    }

    private Client save(Client c, ClientForm f) {
        c.update(f.name().strip(), blankToNull(f.logoUrl()), f.sortOrder(), f.published());
        return clients.save(c);
    }

    private static <T> T find(JpaRepository<T, Long> repository, Long id) {
        return repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }
}

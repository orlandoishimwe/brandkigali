package com.brandkigali.backend.web;

import com.brandkigali.backend.domain.Enquiry;
import com.brandkigali.backend.repository.EnquiryRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** Saves what visitors send through the contact form. Email alerts come later. */
@RestController
public class EnquiryController {

    record NewEnquiry(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(max = 4000) String message) { }

    private final EnquiryRepository enquiries;
    private final RateLimiter limiter = new RateLimiter(5, 10 * 60 * 1000L);

    public EnquiryController(EnquiryRepository enquiries) {
        this.enquiries = enquiries;
    }

    @PostMapping("/api/enquiries")
    @ResponseStatus(HttpStatus.CREATED)
    public void create(@Valid @RequestBody NewEnquiry body, HttpServletRequest request) {
        if (!limiter.allow(request.getRemoteAddr(), System.currentTimeMillis())) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
        }
        enquiries.save(new Enquiry(body.name().strip(), body.email().strip(), body.message().strip()));
    }
}

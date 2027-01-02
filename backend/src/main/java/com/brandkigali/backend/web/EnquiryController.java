package com.brandkigali.backend.web;

import com.brandkigali.backend.domain.Enquiry;
import com.brandkigali.backend.repository.EnquiryRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Saves what visitors send through the contact form. Email alerts come later. */
@RestController
public class EnquiryController {

    record NewEnquiry(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Email @Size(max = 254) @Pattern(regexp = Input.EMAIL) String email,
            @NotBlank @Size(max = 4000) String message) {

        NewEnquiry {
            name = Input.line(name);
            email = Input.line(email);
            message = Input.text(message);
        }
    }

    private final EnquiryRepository enquiries;

    public EnquiryController(EnquiryRepository enquiries) {
        this.enquiries = enquiries;
    }

    @PostMapping("/api/enquiries")
    @ResponseStatus(HttpStatus.CREATED)
    public void create(@Valid @RequestBody NewEnquiry body) {
        enquiries.save(new Enquiry(body.name(), body.email(), body.message()));
    }
}

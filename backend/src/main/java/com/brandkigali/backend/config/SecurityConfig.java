package com.brandkigali.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    // Public: reading content and sending an enquiry. Everything else stays locked until B4.
    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        // The enquiry form has no login session, so there is no CSRF token to check.
        http.csrf(csrf -> csrf.ignoringRequestMatchers("/api/enquiries"));
        http.authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health", "/error").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/projects", "/api/services", "/api/clients").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/enquiries").permitAll()
                .anyRequest().authenticated());
        return http.build();
    }
}

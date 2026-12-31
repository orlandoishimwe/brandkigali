package com.brandkigali.backend.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.web.filter.OncePerRequestFilter;

/** Slows password guessing: 10 login attempts per address every 15 minutes. */
public class LoginRateLimitFilter extends OncePerRequestFilter {

    private final RateLimiter limiter = new RateLimiter(10, 15 * 60 * 1000L);

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        boolean login = "POST".equals(request.getMethod()) && request.getRequestURI().endsWith("/api/admin/login");
        if (login && !limiter.allow(request.getRemoteAddr(), System.currentTimeMillis())) {
            response.setStatus(429);
            return;
        }
        chain.doFilter(request, response);
    }
}

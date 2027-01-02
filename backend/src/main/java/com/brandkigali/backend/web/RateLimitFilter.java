package com.brandkigali.backend.web;

import com.brandkigali.backend.service.AuditService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.web.filter.OncePerRequestFilter;

/** One place for every rate limit, applied per client IP address. */
public class RateLimitFilter extends OncePerRequestFilter {

    private static final long MINUTE = 60_000L;

    private final RateLimiter login = new RateLimiter(10, 15 * MINUTE);
    private final RateLimiter enquiry = new RateLimiter(5, 10 * MINUTE);
    private final RateLimiter publicRead = new RateLimiter(120, MINUTE);
    private final RateLimiter admin = new RateLimiter(300, MINUTE);
    private final RateLimiter other = new RateLimiter(60, MINUTE);

    private final AuditService audit;

    public RateLimitFilter(AuditService audit) {
        this.audit = audit;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        // The decoded path, so that encoded characters cannot slip past a rule
        String path = request.getServletPath() + (request.getPathInfo() == null ? "" : request.getPathInfo());
        String method = request.getMethod();
        boolean isLogin = "POST".equals(method) && path.equals("/api/admin/login");

        RateLimiter limiter;
        if (isLogin) {
            limiter = login;
        } else if ("POST".equals(method) && path.equals("/api/enquiries")) {
            limiter = enquiry;
        } else if (path.equals("/api/projects") || path.equals("/api/services") || path.equals("/api/clients")) {
            limiter = publicRead;
        } else if (path.startsWith("/api/admin/")) {
            limiter = admin;
        } else {
            limiter = other;
        }

        RateLimiter.Result result = limiter.check(request.getRemoteAddr(), System.currentTimeMillis());
        if (result.allowed()) {
            chain.doFilter(request, response);
            return;
        }
        // Logged once per window, so that an attack cannot fill the audit table
        if (isLogin && result.firstBlock()) {
            audit.loginBlocked();
        }
        response.setStatus(429);
        response.setHeader("Retry-After", Long.toString(result.retryAfterSeconds()));
        response.setContentType("application/json");
        response.getWriter().write("{\"error\":\"Too many requests\"}");
    }
}

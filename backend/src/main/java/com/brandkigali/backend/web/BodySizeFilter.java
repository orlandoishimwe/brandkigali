package com.brandkigali.backend.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/** No request to this API needs more than 64 KB. */
@Component
public class BodySizeFilter extends OncePerRequestFilter {

    private static final long MAX_BYTES = 64 * 1024;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        // A body of unknown length cannot be checked in advance, so it is refused
        if (request.getHeader("Transfer-Encoding") != null) {
            response.setStatus(411);
        } else if (request.getContentLengthLong() > MAX_BYTES) {
            response.setStatus(413);
        } else {
            chain.doFilter(request, response);
        }
    }
}

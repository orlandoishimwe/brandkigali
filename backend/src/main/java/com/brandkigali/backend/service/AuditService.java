package com.brandkigali.backend.service;

import com.brandkigali.backend.domain.AuditEntry;
import com.brandkigali.backend.repository.AuditEntryRepository;
import org.springframework.context.event.EventListener;
import org.springframework.security.authentication.event.AbstractAuthenticationFailureEvent;
import org.springframework.security.authentication.event.AuthenticationSuccessEvent;
import org.springframework.security.authentication.event.LogoutSuccessEvent;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/** Writes who did what. Never pass passwords or message text as the detail. */
@Service
public class AuditService {

    private final AuditEntryRepository entries;

    public AuditService(AuditEntryRepository entries) {
        this.entries = entries;
    }

    /** An action by the logged-in admin. */
    public void record(String action, String targetType, Long targetId, String detail) {
        String actor = SecurityContextHolder.getContext().getAuthentication().getName();
        save(actor, action, targetType, targetId, detail);
    }

    /** Too many login attempts from one address. */
    public void loginBlocked() {
        save("unknown", "LOGIN_BLOCKED", null, null, null);
    }

    @EventListener
    public void loggedIn(AuthenticationSuccessEvent event) {
        save(event.getAuthentication().getName(), "LOGIN", null, null, null);
    }

    @EventListener
    public void loginFailed(AbstractAuthenticationFailureEvent event) {
        save(event.getAuthentication().getName(), "LOGIN_FAILED", null, null, null);
    }

    @EventListener
    public void loggedOut(LogoutSuccessEvent event) {
        save(event.getAuthentication().getName(), "LOGOUT", null, null, null);
    }

    private void save(String actor, String action, String targetType, Long targetId, String detail) {
        String ip = RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes
                ? attributes.getRequest().getRemoteAddr() : null;
        entries.save(new AuditEntry(clip(actor, 254), action, targetType, targetId, clip(detail, 200), ip));
    }

    private static String clip(String value, int max) {
        return value == null || value.length() <= max ? value : value.substring(0, max);
    }
}

#!/usr/bin/env bash
# Security step 5: protected routes and debug endpoints. Run from the main project folder.
set -euo pipefail

P=backend/src/main/resources/application.properties
[ -f backend/src/main/java/com/brandkigali/backend/web/BodySizeFilter.java ] || { echo "Run steps a1 to s4 first, from the main folder."; exit 1; }
mkdir -p scripts

cat > backend/src/main/java/com/brandkigali/backend/config/SecurityConfig.java <<'S5_EOF'
package com.brandkigali.backend.config;

import com.brandkigali.backend.service.AuditService;
import com.brandkigali.backend.web.RateLimitFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.csrf.CsrfFilter;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, AuditService audit) throws Exception {
        // CSRF protection for the logged-in admin. The public enquiry form has no session.
        http.csrf(csrf -> csrf.spa().ignoringRequestMatchers("/api/enquiries"));
        http.authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health", "/error").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/projects", "/api/services", "/api/clients").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/enquiries").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .anyRequest().denyAll());
        http.formLogin(form -> form
                .loginProcessingUrl("/api/admin/login")
                .successHandler((request, response, authentication) -> response.setStatus(204))
                .failureHandler((request, response, exception) -> response.setStatus(401))
                .permitAll());
        http.logout(logout -> logout
                .logoutUrl("/api/admin/logout")
                .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)));
        http.exceptionHandling(errors -> errors
                .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)));
        http.addFilterBefore(new RateLimitFilter(audit), CsrfFilter.class);
        // This server only returns data, so browsers are told to load and frame nothing from it
        http.headers(headers -> headers
                .contentSecurityPolicy(csp -> csp.policyDirectives("default-src 'none'; frame-ancestors 'none'"))
                .referrerPolicy(referrer -> referrer.policy(ReferrerPolicyHeaderWriter.ReferrerPolicy.NO_REFERRER)));
        // Do not open a session just to remember what an anonymous visitor asked for
        http.requestCache(cache -> cache.disable());
        return http.build();
    }
}
S5_EOF

cat > scripts/check-routes.sh <<'S5_EOF'
#!/usr/bin/env bash
# Confirms that protected and debug routes refuse anonymous visitors. Usage: bash scripts/check-routes.sh [base-url]
BASE=${1:-http://localhost:8080}
fail=0

# expect <method> <path> <allowed status codes>
expect() {
  code=$(curl -s -o /dev/null -w '%{http_code}' -X "$1" "$BASE$2")
  if [[ " $3 " == *" $code "* ]]; then echo "PASS $code $1 $2"; else echo "FAIL $code $1 $2 (expected $3)"; fail=1; fi
}

expect GET    /api/services            "200"
expect GET    /actuator/health         "200"
expect GET    /api/admin/me            "401"
expect GET    /api/admin/enquiries     "401"
expect GET    /api/admin/audit         "401"
expect GET    /api/admin/projects      "401"
expect POST   /api/admin/projects      "401 403"
expect PUT    /api/admin/services/1    "401 403"
expect DELETE /api/admin/enquiries/1   "401 403"
expect DELETE /api/services            "401 403"
for path in /actuator /actuator/env /actuator/heapdump /actuator/beans /actuator/loggers /h2-console /swagger-ui/index.html /v3/api-docs; do
  expect GET "$path" "401 403 404"
done

if curl -s "$BASE/actuator/health" | grep -qE '"(components|details)"'; then
  echo "FAIL health shows internal details"; fail=1
else
  echo "PASS health shows status only"
fi
[ $fail -eq 0 ] && echo "All route checks passed." || echo "Some checks FAILED."
exit $fail
S5_EOF

if ! grep -q '^management.endpoints.web.exposure.include' $P; then
  sed -i.bak '/^management\.endpoint\.health\.show-/d' $P && rm $P.bak
  cat >> $P <<'PROPS'

# Only the health check exists, and it reveals nothing but UP or DOWN
management.endpoints.access.default=none
management.endpoint.health.access=read-only
management.endpoints.web.exposure.include=health
management.endpoint.health.show-components=never
management.endpoint.health.show-details=never

# Admin session: cookie only, hidden from scripts, ends after 30 idle minutes
server.servlet.session.timeout=30m
server.servlet.session.tracking-modes=cookie
server.servlet.session.cookie.http-only=true
server.servlet.session.cookie.same-site=strict
# Set COOKIE_SECURE=true on the live site (HTTPS)
server.servlet.session.cookie.secure=${COOKIE_SECURE:false}
PROPS
fi

E=backend/.env.example
grep -q COOKIE_SECURE $E 2>/dev/null || printf '# COOKIE_SECURE=true\n' >> $E

echo "Done. Restart the backend, then run: bash scripts/check-routes.sh"

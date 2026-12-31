package com.brandkigali.backend.config;

import com.brandkigali.backend.domain.AdminUser;
import com.brandkigali.backend.repository.AdminUserRepository;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminAccount {

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    UserDetailsService userDetailsService(AdminUserRepository users) {
        return email -> users.findByEmail(email.strip().toLowerCase(Locale.ROOT))
                .map(u -> User.withUsername(u.getEmail()).password(u.getPasswordHash()).roles("ADMIN").build())
                .orElseThrow(() -> new UsernameNotFoundException("Unknown admin"));
    }

    @Bean
    ApplicationRunner firstAdmin(AdminUserRepository users, PasswordEncoder encoder,
            @Value("${ADMIN_EMAIL:}") String email, @Value("${ADMIN_PASSWORD:}") String password) {
        return args -> {
            if (users.count() > 0 || email.isBlank() || password.isBlank()) {
                return;
            }
            if (password.length() < 12) {
                throw new IllegalStateException("ADMIN_PASSWORD needs at least 12 characters");
            }
            users.save(new AdminUser(email.strip().toLowerCase(Locale.ROOT), encoder.encode(password)));
        };
    }
}
